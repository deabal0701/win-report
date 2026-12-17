<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { useEditor } from '@tiptap/vue-3'
import { NodeSelection } from '@tiptap/pm/state'

import DocEditorTopbar from './DocEditorTopbar.vue'
import ElementPalette from './ElementPalette.vue'
import CanvasToolbar from './CanvasToolbar.vue'
import EditorCanvas from './EditorCanvas.vue'
import FileUploadEditor from './FileUploadEditor.vue'
import PropertiesPanel from './PropertiesPanel.vue'
import FieldListPanel from './FieldListPanel.vue'
import PreviewModal from './PreviewModal.vue'
import ConfirmLeaveDialog from './ConfirmLeaveDialog.vue'
import EditorToolbar from '../../components/EditorToolbar.vue'

import { createEditorExtensions } from '../../editor/createEditorExtensions'
import { buildPalette } from '../../data/elementCatalog'
import { BLANK_DOC_HTML, buildPreset, buildSampleDoc } from '../../data/docElements'
import { ALL_FIELD_NODE_NAMES, defaultFieldValue, fieldMeta } from '../../data/docFieldMeta'
import { canSelectOwner, getDocKind } from '../../data/docKinds'
import { INSAIT_SAMPLE_DATA, usedDataKeys } from '../../data/insaitDataItems'
import { createDraft, getDoc, isNameTaken, removeDoc, saveDoc } from '../../data/docMngStore'
import { DRAG_MIME } from '../../data/componentTypes'
import {
  buildFormAttrs,
  collectFormNodes,
  createFieldNamer,
  placeFormNode,
  usedFieldNames,
} from '../../utils/editorComponents'
import { normalizeDraft, validateDoc, validateDraftName } from '../../utils/docValidation'
import { buildStandaloneHtml, parseJsonData, renderReportHtml } from '../../utils/reportHtml'
import {
  DEFAULT_WATERMARK,
  buildStampLayerHtml,
  buildWatermarkLayerHtml,
  createStamp,
  normalizeWatermark,
} from '../../utils/overlay'
import { getFile, putFile } from '../../utils/docFileStore'
import { createFileBox, fileMeta, normalizeBox } from '../../utils/fileLayout'

const props = defineProps({
  mode: { type: String, default: 'register' },
  docId: { type: String, default: null },
  kind: { type: String, default: 'form' },
})

const emit = defineEmits(['close', 'saved', 'deleted'])

/* ------------------------------- 초안 상태 ------------------------------- */

function loadDraft() {
  if (props.mode === 'edit' && props.docId) {
    const found = getDoc(props.docId)
    if (found) return found
  }
  return createDraft({
    kind: props.kind === 'all' ? 'form' : props.kind,
    html: BLANK_DOC_HTML,
  })
}

const initial = loadDraft()
const draft = reactive({
  ...initial,
  direct: {
    html: initial.direct?.html || BLANK_DOC_HTML,
    jsonData: { ...(initial.direct?.jsonData || INSAIT_SAMPLE_DATA) },
    fieldValues: { ...(initial.direct?.fieldValues || {}) },
  },
  overlay: {
    showStamp: Boolean(initial.overlay?.showStamp),
    showWatermark: Boolean(initial.overlay?.showWatermark),
    stamps: (initial.overlay?.stamps || []).map((stamp) => ({ ...stamp })),
    watermark: normalizeWatermark(initial.overlay?.watermark || DEFAULT_WATERMARK),
  },
})

const fieldValues = draft.direct.fieldValues
const docVersion = ref(0)
const savedFlag = ref(Boolean(getDoc(initial.id)))
const savedAtText = ref(props.mode === 'edit' ? '저장된 양식' : '')
const nameError = ref('')
const errors = ref([])
const toast = ref('')
const rightTab = ref('properties')
const armedItem = ref(null)
const zoom = ref(100)
const guides = ref(false)
const tablePicker = ref(false)
const tableRows = ref(3)
const tableCols = ref(3)
const previewOpen = ref(false)
const previewHtml = ref('')
const leaveOpen = ref(false)
const selectedNode = ref(null)
const selectedBoxId = ref('')
const blobUrl = ref('')
const pendingFile = ref(null)
const fileInput = ref(null)
const savedSnapshot = ref(JSON.stringify(draft))
const printHtml = ref('')
let toastTimer = null

const jsonText = ref(JSON.stringify(draft.direct.jsonData, null, 2))
const jsonError = ref('')

const kindInfo = computed(() => getDocKind(draft.kind))
const ownerSelectable = computed(() => canSelectOwner(draft.kind))
const isDirect = computed(() => draft.editorType !== 'file')
const dirty = computed(() => JSON.stringify(draft) !== savedSnapshot.value)

const paletteGroups = computed(() => buildPalette({ kind: draft.kind, editorType: draft.editorType }))

function showToast(message) {
  toast.value = message
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    toast.value = ''
  }, 2600)
}

/* --------------------------------- 편집기 --------------------------------- */

function onDragOver(view, event) {
  const types = event.dataTransfer?.types
  if (!types || !Array.from(types).includes(DRAG_MIME)) return false
  event.preventDefault()
  if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy'
  return true
}

function onDrop(view, event) {
  const types = event.dataTransfer?.types
  if (!types || !Array.from(types).includes(DRAG_MIME)) return false
  event.preventDefault()
  let payload = null
  try {
    payload = JSON.parse(event.dataTransfer.getData(DRAG_MIME))
  } catch {
    payload = null
  }
  if (!payload) return true
  const coords = { left: event.clientX, top: event.clientY }
  if (payload.kind === 'element') {
    placeField(payload.nodeName, coords)
    return true
  }
  if (payload.kind === 'variable') {
    insertVariable(payload.key)
    return true
  }
  if (payload.kind === 'preset') {
    insertPreset(payload.presetId)
    return true
  }
  if (payload.kind === 'sample') {
    insertSample(payload.sampleId)
    return true
  }
  if (payload.kind === 'action') {
    onPaletteAction({ type: 'action', action: payload.action })
    return true
  }
  return true
}

const editor = useEditor({
  content: draft.direct.html,
  extensions: createEditorExtensions(),
  editorProps: {
    attributes: {
      class: 'report-content editor-body doc-editor-body',
      spellcheck: 'false',
    },
    handleDOMEvents: {
      dragover: onDragOver,
      drop: onDrop,
    },
  },
  onCreate: ({ editor: ed }) => {
    draft.direct.html = ed.getHTML()
    syncFieldValues(ed.state.doc)
    savedSnapshot.value = JSON.stringify(draft)
    updateSelectedNode()
  },
  onUpdate: ({ editor: ed }) => {
    draft.direct.html = ed.getHTML()
    syncFieldValues(ed.state.doc)
    docVersion.value += 1
    updateSelectedNode()
  },
  onSelectionUpdate: () => updateSelectedNode(),
})

function syncFieldValues(doc) {
  collectFormNodes(doc).forEach((field) => {
    if (field.attrs.field && !(field.attrs.field in fieldValues)) {
      fieldValues[field.attrs.field] = defaultFieldValue(field.type)
    }
  })
}

function updateSelectedNode() {
  const ed = editor.value
  if (!ed) {
    selectedNode.value = null
    return
  }
  const selection = ed.state.selection
  let next = null
  if (selection instanceof NodeSelection && ALL_FIELD_NODE_NAMES.includes(selection.node.type.name)) {
    next = { type: selection.node.type.name, attrs: { ...selection.node.attrs }, pos: selection.from }
  }
  if (JSON.stringify(next) !== JSON.stringify(selectedNode.value)) selectedNode.value = next
}

/* -------------------------------- 선택 상태 -------------------------------- */

const selectedBox = computed(() => {
  if (draft.editorType !== 'file' || !selectedBoxId.value) return null
  const index = (draft.file?.fields || []).findIndex((box) => box.id === selectedBoxId.value)
  if (index >= 0) {
    const box = draft.file.fields[index]
    return { type: box.type, attrs: { ...box.attrs, x: box.x, y: box.y, width: box.width, height: box.height }, pos: index, id: box.id, box: true }
  }
  const fixedIndex = (draft.file?.fixed || []).findIndex((box) => box.id === selectedBoxId.value)
  if (fixedIndex >= 0) {
    const box = draft.file.fixed[fixedIndex]
    return {
      type: 'fixedText',
      attrs: {
        text: box.text,
        fontSize: box.fontSize,
        bold: box.bold,
        align: box.align,
        color: box.color,
        x: box.x,
        y: box.y,
        width: box.width,
        height: box.height,
      },
      pos: fixedIndex,
      id: box.id,
      box: true,
    }
  }
  return null
})

const selected = computed(() => (draft.editorType === 'file' ? selectedBox.value : selectedNode.value))

const inputFields = computed(() => {
  docVersion.value
  if (draft.editorType === 'file') {
    return (draft.file?.fields || [])
      .filter((box) => box.type !== 'fixedText')
      .map((box, index) => ({ type: box.type, attrs: { ...box.attrs }, pos: index, id: box.id }))
  }
  const ed = editor.value
  if (!ed) return []
  return collectFormNodes(ed.state.doc)
    .filter((field) => field.type !== 'fixedText')
    .map((field) => ({ ...field }))
})

const autoKeys = computed(() => {
  docVersion.value
  const source = draft.editorType === 'file'
    ? (draft.file?.fixed || []).map((box) => box.text).join(' ')
    : draft.direct.html
  return usedDataKeys(source)
})

const stampUsed = computed(() => Boolean(draft.overlay.showStamp) && (draft.overlay.stamps || []).length > 0)

const watermarkLayerHtml = computed(() =>
  draft.overlay.showWatermark ? buildWatermarkLayerHtml(draft.overlay.watermark) : '',
)
const stampLayerHtml = computed(() =>
  buildStampLayerHtml(draft.overlay, { editable: true, selectedId: draft.overlay.stamps?.[0]?.id || '' }),
)

/* ------------------------------- 팔레트 동작 ------------------------------- */

function extraNamesForPlacement() {
  const names = new Set(Object.keys(fieldValues))
  ;(draft.file?.fields || []).forEach((box) => {
    if (box.attrs?.field) names.add(box.attrs.field)
  })
  if (editor.value) usedFieldNames(editor.value.state.doc).forEach((name) => names.add(name))
  return [...names]
}

/** 새 칸의 입력 담당 — 계약서에서만 회사를 고를 수 있고 새 칸은 받는 사람이 기본입니다. */
function ownerAttrs() {
  return { owner: 'recipient' }
}

function placeField(nodeName, coords = null) {
  if (draft.editorType === 'file') {
    addFileBox(nodeName, { x: 20, y: 20 })
    return
  }
  const ed = editor.value
  if (!ed) return
  const placed = placeFormNode(ed.view, nodeName, coords, extraNamesForPlacement(), ownerAttrs())
  if (!placed) return
  fieldValues[placed.attrs.field] = defaultFieldValue(nodeName)
  rightTab.value = 'properties'
  docVersion.value += 1
  showToast(`${fieldMeta(nodeName).label} 칸을 넣었습니다.`)
}

function insertVariable(key) {
  const ed = editor.value
  if (!ed) return
  ed.chain().focus().insertContent(`{{${key}}}`).run()
  showToast('자동 채움 항목을 넣었습니다.')
}

function insertHtml(html) {
  const ed = editor.value
  if (!ed || !html) return
  ed.chain().focus().insertContent(html).run()
}

function makeNamer() {
  const ed = editor.value
  return createFieldNamer(ed ? ed.state.doc : null, extraNamesForPlacement())
}

function insertPreset(presetId) {
  insertHtml(buildPreset(presetId, { makeName: makeNamer() }))
  showToast('문서 요소를 넣었습니다.')
}

function insertSample(sampleId) {
  insertHtml(buildSampleDoc(sampleId, { makeName: makeNamer() }))
  showToast('샘플 문서를 넣었습니다.')
}

function insertDocNode(nodeName) {
  const ed = editor.value
  if (!ed) return
  ed.chain().focus().insertContent({ type: nodeName }).run()
}

function onPaletteAction(item) {
  if (item.action === 'stamp') {
    addStamp()
    return
  }
  if (item.action === 'insert-table') {
    tablePicker.value = true
    return
  }
}

function onPaletteSelect(item) {
  if (!item.available) {
    showToast(item.reason || '이 항목은 지금 쓸 수 없습니다.')
    return
  }
  if (item.type === 'variable') return insertVariable(item.variable)
  if (item.type === 'preset') return insertPreset(item.presetId)
  if (item.type === 'sample') return insertSample(item.sampleId)
  if (item.type === 'node') {
    if (item.nodeName === 'docPageBreak' || item.nodeName === 'docDivider') return insertDocNode(item.nodeName)
    return placeField(item.nodeName)
  }
  if (item.type === 'action') return onPaletteAction(item)
  if (item.type === 'field') {
    if (armedItem.value?.id === item.id) {
      armedItem.value = null
      return
    }
    armedItem.value = item
    showToast(`${item.label} — 문서에서 놓을 위치를 클릭하세요.`)
  }
}

function onCanvasClick({ clientX, clientY }) {
  const item = armedItem.value
  if (!item || item.type !== 'field') return
  if (draft.editorType === 'file') return
  placeField(item.nodeName, { left: clientX, top: clientY })
  armedItem.value = null
}

function insertTableNow() {
  const rows = Math.max(1, Math.min(20, Number(tableRows.value) || 3))
  const cols = Math.max(1, Math.min(10, Number(tableCols.value) || 3))
  editor.value?.chain().focus().insertTable({ rows, cols, withHeaderRow: true }).run()
  tablePicker.value = false
}

function insertChar(char) {
  editor.value?.chain().focus().insertContent(char).run()
}

/* ------------------------------ 선택 요소 편집 ------------------------------ */

function patchSelected(patch) {
  const next = { ...patch }
  if (draft.editorType === 'file') {
    const box = [...(draft.file?.fields || []), ...(draft.file?.fixed || [])].find((item) => item.id === selectedBoxId.value)
    if (!box) return
    if (box.type === 'fixedText') {
      const map = { text: 'text', fontSize: 'fontSize', bold: 'bold', align: 'align', color: 'color' }
      Object.entries(next).forEach(([key, value]) => {
        const target = map[key] || key
        box[target] = value
      })
    } else {
      box.attrs = { ...(box.attrs || {}), ...next }
    }
    if ('x' in next || 'y' in next || 'width' in next || 'height' in next) {
      const normalized = normalizeBox(box)
      Object.assign(box, normalized)
    }
    return
  }

  const ed = editor.value
  const sel = selectedNode.value
  if (!ed || !sel) return

  if (Object.prototype.hasOwnProperty.call(next, 'field')) {
    const oldField = sel.attrs.field
    const newField = String(next.field ?? '').trim()
    if (!newField) delete next.field
    else if (newField !== oldField) {
      const hadValue = Object.prototype.hasOwnProperty.call(fieldValues, oldField)
      const oldValue = hadValue ? fieldValues[oldField] : defaultFieldValue(sel.type)
      fieldValues[newField] = oldValue
      if (hadValue && oldField) delete fieldValues[oldField]
      next.field = newField
    } else delete next.field
  }

  if (Object.prototype.hasOwnProperty.call(next, 'owner') && !canSelectOwner(draft.kind)) {
    next.owner = 'recipient'
  }

  if (!Object.keys(next).length) {
    updateSelectedNode()
    return
  }
  ed.chain().focus().updateAttributes(sel.type, next).run()
  updateSelectedNode()
}

function deleteSelected() {
  if (draft.editorType === 'file') {
    if (draft.file) {
      draft.file.fields = (draft.file.fields || []).filter((box) => box.id !== selectedBoxId.value)
      draft.file.fixed = (draft.file.fixed || []).filter((box) => box.id !== selectedBoxId.value)
    }
    selectedBoxId.value = ''
    showToast('칸을 삭제했습니다.')
    return
  }
  const ed = editor.value
  const sel = selectedNode.value
  if (!ed || !sel) return
  ed.chain().focus().setNodeSelection(sel.pos).deleteSelection().run()
  showToast('칸을 삭제했습니다.')
}

function onFieldListSelect(field) {
  if (draft.editorType === 'file') {
    selectedBoxId.value = field.id || ''
    return
  }
  const ed = editor.value
  if (!ed) return
  try {
    ed.chain().focus().setNodeSelection(field.pos).scrollIntoView().run()
  } catch {
    // 위치가 바뀐 경우 선택만 건너뜁니다.
  }
}

/* ----------------------------- 도장 · 워터마크 ----------------------------- */

function updateOverlay(patch) {
  if ('showStamp' in patch) draft.overlay.showStamp = Boolean(patch.showStamp)
  if ('showWatermark' in patch) draft.overlay.showWatermark = Boolean(patch.showWatermark)
}

function updateWatermark(patch) {
  draft.overlay.watermark = normalizeWatermark({ ...draft.overlay.watermark, ...patch })
}

function addStamp() {
  draft.overlay.stamps.push(
    createStamp({ seal: 'corporate', x: 62, y: 74, size: 40, opacity: 0.92, rotation: -6 }),
  )
  draft.overlay.showStamp = true
  showToast('회사 직인을 추가했습니다.')
}

function removeStamp(id) {
  draft.overlay.stamps = draft.overlay.stamps.filter((stamp) => stamp.id !== id)
  if (!draft.overlay.stamps.length) draft.overlay.showStamp = false
}

function updateStampPosition({ id, x, y }) {
  const stamp = draft.overlay.stamps.find((item) => item.id === id)
  if (!stamp) return
  stamp.x = x
  stamp.y = y
}

/* ----------------------------- JSON 데이터 편집 ----------------------------- */

function onJsonText(text) {
  jsonText.value = text
  const parsed = parseJsonData(text)
  if (parsed.ok) {
    draft.direct.jsonData = parsed.value
    jsonError.value = ''
  } else {
    jsonError.value = parsed.error
  }
}

/* --------------------------------- 미리보기 --------------------------------- */

function openPreview() {
  const html = editor.value ? editor.value.getHTML() : draft.direct.html
  previewHtml.value = renderReportHtml(html, {
    jsonData: draft.direct.jsonData,
    fieldValues,
  })
  previewOpen.value = true
}

function onPreviewField(field, value) {
  if (!field) return
  fieldValues[field] = value
  docVersion.value += 1
}

/* ---------------------------------- 저장 ---------------------------------- */

function snapshotNow() {
  draft.direct.html = editor.value ? editor.value.getHTML() : draft.direct.html
  return JSON.stringify(draft)
}

async function persist(status) {
  draft.direct.html = editor.value ? editor.value.getHTML() : draft.direct.html
  const { draft: normalized } = normalizeDraft({ ...JSON.parse(JSON.stringify(draft)), status })
  normalized.status = status
  if (normalized.editorType === 'file' && normalized.file) {
    normalized.file.fields = (normalized.file.fields || []).map((box) => ({ ...box, ...normalizeBox(box) }))
  }
  const saved = saveDoc(normalized)
  if (pendingFile.value) {
    await putFile(saved.id, pendingFile.value, saved.file?.background || {})
    pendingFile.value = null
  }
  Object.keys(draft).forEach((key) => {
    if (!(key in saved)) delete draft[key]
  })
  Object.assign(draft, JSON.parse(JSON.stringify(saved)))
  draft.direct.fieldValues = { ...(saved.direct?.fieldValues || {}) }
  jsonText.value = JSON.stringify(draft.direct.jsonData, null, 2)
  savedFlag.value = true
  savedSnapshot.value = JSON.stringify(draft)
  nameError.value = ''
  docVersion.value += 1
  return saved
}

function timeText() {
  const now = new Date()
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
}

async function tempSave({ silent = false } = {}) {
  const check = validateDraftName(draft)
  if (!check.ok) {
    nameError.value = check.errors[0]
    showToast(check.errors[0])
    return false
  }
  await persist('draft')
  savedAtText.value = `${timeText()} 저장됨`
  if (!silent) showToast(`임시저장했습니다. (${timeText()})`)
  return true
}

async function saveDone() {
  const result = validateDoc(draft, { isNameTaken })
  if (!result.ok) {
    errors.value = result.errors
    nameError.value = result.errors.find((message) => message.includes('양식 이름')) || ''
    showToast(result.errors[0])
    return
  }
  errors.value = []
  const saved = await persist('done')
  emit('saved', saved)
  emit('close', { saved: true })
}

/* ------------------------------- 닫기 · 이탈 ------------------------------- */

function finishClose() {
  if (blobUrl.value && typeof URL !== 'undefined' && URL.revokeObjectURL) URL.revokeObjectURL(blobUrl.value)
  blobUrl.value = ''
  emit('close', { saved: false })
}

function attemptClose() {
  if (!dirty.value) {
    finishClose()
    return
  }
  leaveOpen.value = true
}

async function onLeaveTempSave() {
  const savedOk = await tempSave({ silent: true })
  leaveOpen.value = false
  if (savedOk) finishClose()
}

function onDiscard() {
  leaveOpen.value = false
  finishClose()
}

function deleteDoc() {
  if (!savedFlag.value) {
    showToast('저장된 양식만 삭제할 수 있습니다.')
    return
  }
  const confirmed = typeof window === 'undefined' || typeof window.confirm !== 'function'
    ? true
    : window.confirm(`"${draft.name || '이 양식'}"을(를) 삭제할까요? 되돌릴 수 없습니다.`)
  if (!confirmed) return
  removeDoc(draft.id)
  emit('deleted', draft.id)
  emit('close', { deleted: true })
}

/* ------------------------------- 파일 불러오기 ------------------------------- */

function requestFile() {
  fileInput.value?.click?.()
}

function onFileChoose(event) {
  const file = event.target.files?.[0]
  if (!file) return
  const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name)
  if (!isPdf) {
    showToast('PDF 파일만 올릴 수 있습니다.')
    return
  }
  if (draft.file?.background && (draft.file.fields || []).length) {
    const ok =
      typeof window === 'undefined' || typeof window.confirm !== 'function'
        ? true
        : window.confirm('올린 파일을 바꾸겠습니까? 이 파일 위에 배치한 칸은 지워집니다.')
    if (!ok) return
  }
  pendingFile.value = file
  if (blobUrl.value && URL.revokeObjectURL) URL.revokeObjectURL(blobUrl.value)
  blobUrl.value = typeof URL !== 'undefined' && URL.createObjectURL ? URL.createObjectURL(file) : ''
  draft.file = { background: fileMeta(file), fields: [], fixed: [] }
  draft.editorType = 'file'
  selectedBoxId.value = ''
  showToast('PDF를 불러왔습니다. 왼쪽에서 칸을 골라 배치하세요.')
  if (event.target) event.target.value = ''
}

function switchToDirect() {
  draft.editorType = 'direct'
  showToast('직접 작성 편집기로 돌아왔습니다.')
}

function switchToFile() {
  if (!draft.file?.background) {
    requestFile()
    return
  }
  draft.editorType = 'file'
}

function addFileBox(nodeName, point) {
  const attrs = buildFormAttrs(nodeName, extraNamesForPlacement()) || { field: '칸1' }
  const box = createFileBox({
    id: `box_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
    type: nodeName,
    attrs,
    point,
  })
  if (nodeName === 'fixedText') {
    draft.file.fixed.push({
      id: box.id,
      type: 'fixedText',
      text: '내용을 입력하세요',
      x: box.x,
      y: box.y,
      width: box.width,
      height: box.height,
      fontSize: '10.5pt',
      bold: false,
      align: 'left',
      color: '#444444',
    })
  } else {
    draft.file.fields.push(box)
    fieldValues[attrs.field] = defaultFieldValue(nodeName)
  }
  selectedBoxId.value = box.id
  rightTab.value = 'properties'
  docVersion.value += 1
  showToast(`${fieldMeta(nodeName).label} 칸을 PDF 위에 놓았습니다.`)
}

function onFilePlace(point) {
  const item = armedItem.value
  if (!item || item.type !== 'field') return
  if (!draft.file) return
  addFileBox(item.nodeName, point)
  armedItem.value = null
}

function onFileBoxMove({ id, x, y, width, height }) {
  const box = [...(draft.file?.fields || []), ...(draft.file?.fixed || [])].find((item) => item.id === id)
  if (!box) return
  Object.assign(box, normalizeBox({ x, y, width, height }))
  docVersion.value += 1
}

function onFileBoxSelect(id) {
  selectedBoxId.value = id || ''
  if (id) rightTab.value = 'properties'
}

/* ------------------------------ 내보내기 · 인쇄 ------------------------------ */

function currentStandaloneHtml() {
  const html = editor.value ? editor.value.getHTML() : draft.direct.html
  return buildStandaloneHtml({
    rawHtml: html,
    jsonData: draft.direct.jsonData,
    fieldValues,
    overlay: draft.overlay,
  })
}

function downloadHtml() {
  if (draft.editorType === 'file') {
    showToast('파일 불러오기 양식은 화면 배치와 저장까지 지원합니다.')
    return
  }
  const html = currentStandaloneHtml()
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `${draft.name || 'document'}.html`
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  showToast('HTML 파일을 내려받았습니다.')
}

async function copyHtml() {
  if (draft.editorType === 'file') {
    showToast('파일 불러오기 양식은 화면 배치와 저장까지 지원합니다.')
    return
  }
  const html = currentStandaloneHtml()
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(html)
      showToast('HTML을 클립보드에 복사했습니다.')
      return
    }
  } catch {
    // 아래 폴백으로 이어집니다.
  }
  const textarea = document.createElement('textarea')
  textarea.value = html
  document.body.appendChild(textarea)
  textarea.select()
  try {
    document.execCommand('copy')
    showToast('HTML을 클립보드에 복사했습니다.')
  } catch {
    showToast('복사에 실패했습니다.')
  }
  textarea.remove()
}

function openOverlaySettings() {
  rightTab.value = 'properties'
  selectedBoxId.value = ''
  selectedNode.value = null
  if (editor.value) editor.value.commands.setTextSelection(editor.value.state.doc.content.size)
  showToast('문서 설정에서 도장·워터마크를 바꿀 수 있습니다.')
}

function printDoc() {
  if (draft.editorType === 'file') {
    showToast('파일 불러오기 양식은 화면 배치와 저장까지 지원합니다.')
    return
  }
  printHtml.value = renderReportHtml(editor.value ? editor.value.getHTML() : draft.direct.html, {
    jsonData: draft.direct.jsonData,
    fieldValues,
  })
  if (typeof window !== 'undefined' && typeof window.print === 'function') window.print()
}

/* --------------------------------- 키보드 --------------------------------- */

function onKeydown(event) {
  const key = event.key
  const meta = event.ctrlKey || event.metaKey
  if (meta && (key === 's' || key === 'S')) {
    event.preventDefault()
    tempSave()
    return
  }
  if (key === 'Escape') {
    if (tablePicker.value) {
      tablePicker.value = false
      return
    }
    if (previewOpen.value) {
      previewOpen.value = false
      return
    }
    if (leaveOpen.value) {
      leaveOpen.value = false
      return
    }
    if (armedItem.value) {
      armedItem.value = null
      return
    }
    if (selectedNode.value) {
      editor.value?.commands.setTextSelection(editor.value.state.selection.to)
      updateSelectedNode()
      return
    }
    attemptClose()
  }
}

function onBeforeUnload(event) {
  if (!dirty.value) return
  event.preventDefault()
  event.returnValue = ''
}

/** 저장된 [파일 불러오기] 양식을 다시 열면 보관해 둔 PDF 를 배경으로 되살립니다. */
async function restoreBackgroundFile() {
  if (draft.editorType !== 'file' || !props.docId) return
  if (blobUrl.value || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') return
  try {
    const record = await getFile(props.docId)
    if (record?.blob && !blobUrl.value) {
      blobUrl.value = URL.createObjectURL(record.blob)
      if (!draft.file) draft.file = { background: record.meta || null, fields: [], fixed: [] }
    }
  } catch {
    // PDF 를 되살리지 못해도 칸 배치는 그대로 편집할 수 있습니다.
  }
}

onMounted(() => {
  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', onKeydown)
    window.addEventListener('beforeunload', onBeforeUnload)
  }
  restoreBackgroundFile()
})

onBeforeUnmount(() => {
  if (toastTimer) clearTimeout(toastTimer)
  if (typeof window !== 'undefined') {
    window.removeEventListener('keydown', onKeydown)
    window.removeEventListener('beforeunload', onBeforeUnload)
  }
  if (blobUrl.value && typeof URL !== 'undefined' && URL.revokeObjectURL) URL.revokeObjectURL(blobUrl.value)
})

defineExpose({ draft, editor, dirty, tempSave, saveDone, onPaletteSelect })
</script>

<template>
  <div class="doc-editor" role="dialog" aria-modal="true" aria-label="문서 양식 편집">
    <DocEditorTopbar
      :mode="mode"
      :name="draft.name"
      :name-error="nameError"
      :saved-at-text="savedAtText"
      :editor-type="draft.editorType"
      :has-saved="savedFlag"
      @back="attemptClose"
      @update:name="draft.name = $event"
      @temp-save="tempSave"
      @save="saveDone"
      @preview="openPreview"
      @download-html="downloadHtml"
      @copy-html="copyHtml"
      @print="printDoc"
      @open-overlay="openOverlaySettings"
      @delete="deleteDoc"
    />

    <div class="doc-editor__body">
      <ElementPalette :groups="paletteGroups" :armed-id="armedItem?.id || ''" @select="onPaletteSelect" />

      <div class="doc-editor__center">
        <CanvasToolbar
          :editor="editor"
          :editor-type="draft.editorType"
          :zoom="zoom"
          :guides="guides"
          :file-name="draft.file?.background?.name || ''"
          @update:zoom="zoom = $event"
          @toggle-guides="guides = !guides"
          @switch-to-file="switchToFile"
          @switch-to-direct="switchToDirect"
          @insert-char="insertChar"
        />

        <EditorToolbar v-if="isDirect && editor" :editor="editor" :show-history="false" />

        <EditorCanvas
          v-show="isDirect"
          :editor="editor"
          :zoom="zoom"
          :guides="guides"
          :armed-label="armedItem?.type === 'field' ? armedItem.label : ''"
          :stamp-layer-html="stampLayerHtml"
          :watermark-layer-html="watermarkLayerHtml"
          @canvas-click="onCanvasClick"
          @update-stamp="updateStampPosition"
          @cancel-arm="armedItem = null"
        />

        <FileUploadEditor
          v-if="!isDirect"
          :file="draft.file"
          :blob-url="blobUrl"
          :selected-id="selectedBoxId"
          :armed-item="armedItem"
          @place="onFilePlace"
          @select="onFileBoxSelect"
          @move="onFileBoxMove"
        />

        <div v-if="tablePicker" class="doc-dialog-backdrop" @click.self="tablePicker = false">
          <div class="doc-dialog doc-table-picker" role="dialog" aria-modal="true" aria-label="표 넣기">
            <h3 class="doc-dialog__title">표 넣기</h3>
            <div class="doc-table-picker__row">
              <label class="doc-form-row">
                <span class="doc-form-row__label">행</span>
                <input v-model="tableRows" type="number" min="1" max="20" class="doc-input" />
              </label>
              <label class="doc-form-row">
                <span class="doc-form-row__label">열</span>
                <input v-model="tableCols" type="number" min="1" max="10" class="doc-input" />
              </label>
            </div>
            <div class="doc-confirm__actions">
              <button type="button" class="doc-btn doc-btn--ghost" @click="tablePicker = false">취소</button>
              <button type="button" class="doc-btn doc-btn--primary" data-testid="insert-table" @click="insertTableNow">
                넣기
              </button>
            </div>
          </div>
        </div>
      </div>

      <aside class="doc-editor__right">
        <div class="doc-panel-tabs" role="tablist" aria-label="오른쪽 패널">
          <button
            type="button"
            role="tab"
            class="doc-panel-tab"
            :class="{ 'is-active': rightTab === 'properties' }"
            :aria-selected="rightTab === 'properties' ? 'true' : 'false'"
            data-testid="tab-properties"
            @click="rightTab = 'properties'"
          >
            속성
          </button>
          <button
            type="button"
            role="tab"
            class="doc-panel-tab"
            :class="{ 'is-active': rightTab === 'fields' }"
            :aria-selected="rightTab === 'fields' ? 'true' : 'false'"
            data-testid="tab-fields"
            @click="rightTab = 'fields'"
          >
            필드 목록
          </button>
        </div>

        <PropertiesPanel
          v-if="rightTab === 'properties'"
          :selected="selected"
          :kind="draft.kind"
          :owner-selectable="ownerSelectable"
          :editor-type="draft.editorType"
          :json-text="jsonText"
          :json-error="jsonError"
          :overlay="draft.overlay"
          @update-selected="patchSelected"
          @delete-selected="deleteSelected"
          @update:json-text="onJsonText"
          @update-overlay="updateOverlay"
          @update-watermark="updateWatermark"
          @add-stamp="addStamp"
          @remove-stamp="removeStamp"
        />
        <FieldListPanel
          v-else
          :fields="inputFields"
          :kind="draft.kind"
          :owner-selectable="ownerSelectable"
          :used-data-keys="autoKeys"
          :stamp-used="stampUsed"
          @select="onFieldListSelect"
        />
      </aside>
    </div>

    <input ref="fileInput" type="file" accept="application/pdf" class="doc-editor__file-input" @change="onFileChoose" />

    <PreviewModal
      v-if="previewOpen"
      :html="previewHtml"
      :stamp-layer-html="stampLayerHtml"
      :watermark-layer-html="watermarkLayerHtml"
      :editor-type="draft.editorType"
      @close="previewOpen = false"
      @update-field="onPreviewField"
    />

    <ConfirmLeaveDialog
      v-if="leaveOpen"
      @continue="leaveOpen = false"
      @discard="onDiscard"
      @temp-save="onLeaveTempSave"
    />

    <div v-if="toast" class="toast" role="status">{{ toast }}</div>
    <p v-if="errors.length" class="doc-editor__errors" role="alert">{{ errors[0] }}</p>
  </div>

  <Teleport to="body">
    <div class="print-only print-doc report-content doc-editor-print">
      <div v-html="printHtml"></div>
    </div>
  </Teleport>
</template>
