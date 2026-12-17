<script setup>
import { ref, reactive, computed, onBeforeUnmount, onMounted } from 'vue'
import { useEditor, EditorContent } from '@tiptap/vue-3'
import { NodeSelection } from '@tiptap/pm/state'

import EditorToolbar from './components/EditorToolbar.vue'
import ComponentPalette from './components/ComponentPalette.vue'
import DataPanel from './components/DataPanel.vue'
import OverlayPanel from './components/OverlayPanel.vue'
import DocMngPage from './pages/doc-mng/DocMngPage.vue'
import { createEditorExtensions } from './editor/createEditorExtensions'
import { TEMPLATES, DEFAULT_TEMPLATE_ID, getTemplate } from './data/templates'
import {
  COMPONENT_META,
  DRAG_MIME,
  FORM_NODE_NAMES,
  defaultFieldValue,
} from './data/componentTypes'
import { parseJsonData, renderReportHtml, buildStandaloneHtml } from './utils/reportHtml'
import {
  createStamp,
  normalizeWatermark,
  buildStampLayerHtml,
  buildWatermarkLayerHtml,
  buildOverlayLayersHtml,
  DEFAULT_WATERMARK,
  OVERLAY_BOX,
  STAMP_MIN_SIZE,
  STAMP_MAX_SIZE,
} from './utils/overlay'
import {
  collectFormNodes,
  usedFieldNames,
  buildFormAttrs,
  placeFormNode,
} from './utils/editorComponents'
import { DOC_MNG_PATH, navigate, onRouteChange, parseRoute } from './utils/appRoute'

/* ---------------------------------- 라우팅 ---------------------------------- */

/** 주소(pathname)로 화면을 나눕니다. /ela/doc-mng 이면 문서 양식 관리 화면입니다. */
const route = ref(parseRoute())
const isDocMng = computed(() => route.value.name === 'doc-mng')
let stopRouteListener = null

function goDocMng() {
  navigate(DOC_MNG_PATH)
}

/* ---------------------------------- 상태 ---------------------------------- */

/** 주소의 ?template=<id> 값이 실제 템플릿 id 이면 그 id, 없으면 null(목록 화면)을 돌려줍니다. */
function templateIdFromUrl() {
  if (typeof window === 'undefined' || !window.location) return null
  const requested = new URLSearchParams(window.location.search).get('template')
  return requested && getTemplate(requested) ? requested : null
}

/** 주소의 ?template=<id> 를 현재 문서에 맞춥니다. null 이면 파라미터를 지워 목록 화면으로 돌아갑니다. */
function syncTemplateUrl(id) {
  if (typeof window === 'undefined' || !window.history?.replaceState || !window.location) return
  try {
    const url = new URL(window.location.href)
    if (id) {
      url.searchParams.set('template', id)
    } else {
      url.searchParams.delete('template')
    }
    const next = `${url.pathname}${url.search}${url.hash}`
    const current = `${window.location.pathname}${window.location.search}${window.location.hash}`
    if (next !== current) window.history.replaceState(window.history.state, '', next)
  } catch {
    // 주소 표시줄을 바꾸지 못해도 화면 전환은 그대로 진행합니다.
  }
}

const mode = ref('edit') // 'edit' | 'preview'
const view = ref('list') // 'list' | 'editor'

/** 시작 상태 — 주소에 ?template=withholding 등이 있으면 그 문서를 바로 열고, 없으면 리포트 목록. */
const startTemplateId = templateIdFromUrl()
const startTemplate = getTemplate(startTemplateId) || getTemplate(DEFAULT_TEMPLATE_ID)
view.value = startTemplateId ? 'editor' : 'list'

/** 현재 선택된 문서 템플릿 (견적서 / 근로소득 원천징수영수증 / 새 빈 문서) */
const templateId = ref(startTemplate.id)
/** 편집기에 실제로 올라와 있는 문서 (같은 문서를 다시 열면 편집 내용을 지키기 위해) */
const loadedTemplateId = ref(startTemplate.id)
/** 서식을 바꿀 때 "작성한 내용이 사라집니다" 확인을 받을지 판단하는 표시 */
const dirty = ref(false)
const currentTemplate = computed(() => getTemplate(templateId.value) || getTemplate(DEFAULT_TEMPLATE_ID))
const templateClass = computed(() => currentTemplate.value.cssClass || '')

const reportCards = computed(() =>
  TEMPLATES.map((tpl) => ({
    id: tpl.id,
    label: tpl.label,
    displayLabel: tpl.id === 'blank' ? '+ 새 빈 문서 만들기' : tpl.label,
    badge: tpl.badge,
    description: tpl.description,
    meta: tpl.meta,
    isBlank: tpl.id === 'blank',
  })),
)

const jsonText = ref(startTemplate.dataText)
const jsonData = ref({ ...startTemplate.data })
const jsonError = ref('')

/* --------------------------- 도장(직인) · 워터마크 --------------------------- */

/**
 * A4 시트 위의 도장 좌표 · 배경 워터마크 상태.
 * 템플릿마다 자기 기본값(`template.overlay`)을 갖고 있어서, 복합 서식을 열면
 * 바로 직인 겹침과 워터마크가 보입니다.
 */
const overlayState = reactive({
  showStamp: false,
  showWatermark: false,
  stamps: [],
  watermark: normalizeWatermark(DEFAULT_WATERMARK),
})
const selectedStampId = ref('')
/** A4 시트 위의 도장 레이어 (끌어 옮기기 기준 상자) */
const stampLayerEl = ref(null)
/** 오른쪽 패널 탭 — 'data' (입력 컴포넌트·JSON) | 'overlay' (도장·워터마크) */
const rightTab = ref('data')

function applyOverlayPreset(tpl) {
  const preset = tpl?.overlay || {}
  overlayState.showStamp = Boolean(preset.showStamp)
  overlayState.showWatermark = Boolean(preset.showWatermark)
  overlayState.stamps = (preset.stamps || []).map((item) => createStamp(item))
  overlayState.watermark = normalizeWatermark(preset.watermark || DEFAULT_WATERMARK)
  selectedStampId.value = overlayState.stamps[0]?.id || ''
}

applyOverlayPreset(startTemplate)

/** 폼 컴포넌트에 채워진 값들 (field 이름 → 값) */
const fieldValues = reactive({})

const docVersion = ref(0)
const selectedNode = ref(null)
const previewHtml = ref('')
const toast = ref('')
let toastTimer = null

const jsonKeys = computed(() => Object.keys(jsonData.value))

function showToast(message) {
  toast.value = message
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    toast.value = ''
  }, 2600)
}

/* -------------------------------- 템플릿 선택 -------------------------------- */

/** 템플릿의 폼 기본값을 fieldValues에 채웁니다. */
function applyFieldDefaults(tpl) {
  Object.entries(tpl?.fieldDefaults || {}).forEach(([key, value]) => {
    fieldValues[key] = value
  })
}

/** 선택한 템플릿의 본문 · JSON · 폼 값을 편집기에 새로 채웁니다. */
function applyTemplate(tpl) {
  const ed = editor.value
  if (!ed) return

  Object.keys(fieldValues).forEach((key) => {
    delete fieldValues[key]
  })

  jsonData.value = { ...tpl.data }
  jsonText.value = tpl.dataText
  jsonError.value = ''

  ed.commands.setContent(tpl.html, false)
  syncFieldValuesFromDoc(ed.state.doc)
  applyFieldDefaults(tpl)
  applyOverlayPreset(tpl)

  loadedTemplateId.value = tpl.id
  dirty.value = false
  docVersion.value += 1
  selectedNode.value = null
  if (mode.value === 'preview') previewHtml.value = renderedNow.value
}

/** 편집 중인 내용을 버려도 되는지 확인합니다. */
function confirmDiscard(tpl) {
  if (typeof window === 'undefined' || typeof window.confirm !== 'function') return true
  return window.confirm(
    `"${tpl.label}"(으)로 바꾸면 지금 편집 중인 내용과 입력한 값이 사라집니다. 계속할까요?`,
  )
}

/** 리포트 목록에서 문서를 열기 (주소에 ?template=<id>) */
function openTemplate(id) {
  const tpl = getTemplate(id)
  if (!tpl) return false
  if (tpl.id !== loadedTemplateId.value) {
    if (dirty.value && !confirmDiscard(tpl)) return false
    applyTemplate(tpl)
  }
  templateId.value = tpl.id
  syncTemplateUrl(tpl.id)
  view.value = 'editor'
  mode.value = 'edit'
  return true
}

/** 편집기 헤더의 "← 목록" — 리포트 목록으로 돌아갑니다. */
function backToList() {
  view.value = 'list'
  syncTemplateUrl(null)
}

/** 템플릿 선택기 변경 — 편집 중인 내용이 있으면 먼저 확인합니다. */
function switchTemplate(nextId) {
  if (!nextId || nextId === loadedTemplateId.value) return true
  const tpl = getTemplate(nextId)
  if (!tpl) return true
  if (dirty.value && !confirmDiscard(tpl)) return false
  templateId.value = tpl.id
  applyTemplate(tpl)
  syncTemplateUrl(tpl.id)
  view.value = 'editor'
  showToast(`${tpl.label} 템플릿을 불러왔습니다.`)
  return true
}

function onTemplateChange(event) {
  const select = event.target
  const applied = switchTemplate(select.value)
  if (!applied) select.value = templateId.value
}

function onJsonTextInput(text) {
  jsonText.value = text
  const result = parseJsonData(text)
  if (result.ok) {
    jsonData.value = result.value
    jsonError.value = ''
  } else {
    jsonError.value = result.error
  }
}

/* --------------------------------- 편집기 --------------------------------- */

const editor = useEditor({
  content: startTemplate.html,
  extensions: createEditorExtensions(),
  editorProps: {
    attributes: {
      class: 'report-content editor-body',
      spellcheck: 'false',
    },
    handleDOMEvents: {
      dragover: handleEditorDragOver,
      drop: handleEditorDrop,
    },
  },
  onCreate: ({ editor: ed }) => {
    syncFieldValuesFromDoc(ed.state.doc)
    applyFieldDefaults(currentTemplate.value)
    updateSelectedNode()
  },
  onUpdate: () => {
    docVersion.value += 1
    dirty.value = true
    updateSelectedNode()
  },
  onSelectionUpdate: () => {
    updateSelectedNode()
  },
})

function syncFieldValuesFromDoc(doc) {
  collectFormNodes(doc).forEach((field) => {
    if (field.attrs.field && !(field.attrs.field in fieldValues)) {
      fieldValues[field.attrs.field] = defaultFieldValue(field.type)
    }
  })
}

const formFields = computed(() => {
  docVersion.value
  const ed = editor.value
  if (!ed) return []
  return collectFormNodes(ed.state.doc)
})

function updateSelectedNode() {
  const ed = editor.value
  if (!ed) {
    selectedNode.value = null
    return
  }
  const selection = ed.state.selection
  let next = null
  if (selection instanceof NodeSelection && FORM_NODE_NAMES.includes(selection.node.type.name)) {
    next = {
      type: selection.node.type.name,
      attrs: { ...selection.node.attrs },
      pos: selection.from,
    }
  }
  if (JSON.stringify(next) === JSON.stringify(selectedNode.value)) return
  selectedNode.value = next
}

/* ------------------------------ 컴포넌트 삽입 ------------------------------ */

/** 팔레트 클릭 시 현재 커서 위치에 삽입 */
function insertComponent(nodeName) {
  const ed = editor.value
  if (!ed || mode.value !== 'edit' || !COMPONENT_META[nodeName]) return
  const selection = ed.state.selection
  if (selection instanceof NodeSelection) {
    ed.commands.setTextSelection(selection.to)
  }
  const attrs = buildFormAttrs(nodeName, usedFieldNames(ed.state.doc, Object.keys(fieldValues)))
  fieldValues[attrs.field] = defaultFieldValue(nodeName)
  ed.chain().focus().insertContent({ type: nodeName, attrs }).run()
  showToast(`${COMPONENT_META[nodeName].label} 컴포넌트를 삽입했습니다.`)
}

function insertVariable(key) {
  const ed = editor.value
  if (!ed || mode.value !== 'edit') return
  const selection = ed.state.selection
  if (selection instanceof NodeSelection) {
    ed.commands.setTextSelection(selection.to)
  }
  ed.chain().focus().insertContent(`{{${key}}}`).run()
}

function isComponentDrag(event) {
  const types = event.dataTransfer?.types
  if (!types) return false
  return Array.from(types).includes(DRAG_MIME)
}

/** 팔레트에서 끌어온 컴포넌트가 편집기 위를 지날 때 드롭을 허용합니다. */
function handleEditorDragOver(view, event) {
  if (!isComponentDrag(event)) return false
  event.preventDefault()
  if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy'
  return true
}

/** 드롭 위치(posAtCoords)에 폼 컴포넌트를 삽입합니다. 표 셀 안이어도 동작합니다. */
function handleEditorDrop(view, event) {
  if (!isComponentDrag(event)) return false
  event.preventDefault()

  let payload = null
  try {
    payload = JSON.parse(event.dataTransfer.getData(DRAG_MIME))
  } catch {
    payload = null
  }

  const nodeName = payload?.nodeName
  if (!nodeName || !COMPONENT_META[nodeName]) return true

  const placed = placeFormNode(
    view,
    nodeName,
    { left: event.clientX, top: event.clientY },
    Object.keys(fieldValues),
  )
  if (!placed) return true

  fieldValues[placed.attrs.field] = defaultFieldValue(nodeName)
  showToast(`${COMPONENT_META[nodeName].label} 컴포넌트를 이 위치에 넣었습니다.`)
  return true
}

/* --------------------------- 선택 컴포넌트 속성 편집 --------------------------- */

function updateSelectedAttrs(patch) {
  const ed = editor.value
  const sel = selectedNode.value
  if (!ed || !sel) return

  const nextPatch = { ...patch }

  if (Object.prototype.hasOwnProperty.call(nextPatch, 'field')) {
    const oldField = sel.attrs.field
    const newField = String(nextPatch.field ?? '').trim()
    if (!newField) {
      delete nextPatch.field
    } else if (newField !== oldField) {
      const hadValue = Object.prototype.hasOwnProperty.call(fieldValues, oldField)
      const oldValue = hadValue ? fieldValues[oldField] : defaultFieldValue(sel.type)
      fieldValues[newField] = oldValue
      if (hadValue && oldField) delete fieldValues[oldField]
      nextPatch.field = newField
    } else {
      delete nextPatch.field
    }
  }

  if (!Object.keys(nextPatch).length) {
    updateSelectedNode()
    return
  }

  ed.chain().focus().updateAttributes(sel.type, nextPatch).run()
  updateSelectedNode()
}

function deleteSelectedComponent() {
  const ed = editor.value
  const sel = selectedNode.value
  if (!ed || !sel) return
  ed.chain().focus().setNodeSelection(sel.pos).deleteSelection().run()
  showToast('컴포넌트를 삭제했습니다.')
}

function setFieldValue(field, value) {
  if (!field) return
  fieldValues[field] = value
  dirty.value = true
}

/* --------------------------- 도장 · 워터마크 조작 --------------------------- */

function clampValue(value, min, max, fallback) {
  const number = typeof value === 'number' ? value : Number.parseFloat(value)
  if (!Number.isFinite(number)) return fallback
  return Math.min(max, Math.max(min, number))
}

const stampLayerHtml = computed(() =>
  buildStampLayerHtml(overlayState, {
    editable: mode.value === 'edit',
    selectedId: selectedStampId.value,
  }),
)

const watermarkLayerHtml = computed(() =>
  overlayState.showWatermark ? buildWatermarkLayerHtml(overlayState.watermark) : '',
)

/** 인쇄 헌 문서 · 독립 실행형 HTML — 화면과 같은 레이어를 그대로 넣습니다. */
const printLayersHtml = computed(() => buildOverlayLayersHtml(overlayState))

function openOverlayPanel() {
  rightTab.value = 'overlay'
  showToast('도장·워터마크 패널을 열었습니다.')
}

function updateOverlay(patch) {
  if (Object.prototype.hasOwnProperty.call(patch, 'showStamp')) {
    overlayState.showStamp = Boolean(patch.showStamp)
  }
  if (Object.prototype.hasOwnProperty.call(patch, 'showWatermark')) {
    overlayState.showWatermark = Boolean(patch.showWatermark)
  }
  dirty.value = true
}

function updateWatermark(patch) {
  overlayState.watermark = normalizeWatermark({ ...overlayState.watermark, ...patch })
  dirty.value = true
}

function updateStamp({ id, patch } = {}) {
  const stamp = overlayState.stamps.find((item) => item.id === id)
  if (!stamp) return
  const next = { ...patch }
  if ('size' in next) next.size = clampValue(next.size, STAMP_MIN_SIZE, STAMP_MAX_SIZE, stamp.size)
  if ('opacity' in next) next.opacity = clampValue(next.opacity, 0.2, 1, stamp.opacity)
  if ('rotation' in next) next.rotation = clampValue(next.rotation, -90, 90, stamp.rotation)
  if ('x' in next) next.x = Math.round(clampValue(next.x, -5, 100, stamp.x) * 10) / 10
  if ('y' in next) next.y = Math.round(clampValue(next.y, -5, 100, stamp.y) * 10) / 10
  Object.assign(stamp, next)
  dirty.value = true
}

function addStamp() {
  const stamp = createStamp({ seal: 'corporate', x: 62, y: 74, size: 40, opacity: 0.92, rotation: -6 })
  overlayState.stamps.push(stamp)
  overlayState.showStamp = true
  selectedStampId.value = stamp.id
  rightTab.value = 'overlay'
  dirty.value = true
}

function removeStamp(id) {
  const index = overlayState.stamps.findIndex((item) => item.id === id)
  if (index < 0) return
  overlayState.stamps.splice(index, 1)
  if (selectedStampId.value === id) selectedStampId.value = overlayState.stamps[0]?.id || ''
  if (!overlayState.stamps.length) overlayState.showStamp = false
  dirty.value = true
}

/** 도장을 템플릿이 정한 처음 위치·크기로 되돌립니다. */
function resetStamp(id) {
  const stamp = overlayState.stamps.find((item) => item.id === id)
  if (!stamp) return
  Object.assign(stamp, { ...stamp.home })
  dirty.value = true
  showToast('도장을 원래 위치로 되돌렸습니다.')
}

/* ---------------------- 도장 끌어 옮기기 (편집 모드) ---------------------- */

let stampDrag = null

function onStampPointerDown(event) {
  if (mode.value !== 'edit' || !overlayState.showStamp) return
  const target = event.target instanceof Element ? event.target.closest('.doc-stamp') : null
  if (!target) return
  const id = target.getAttribute('data-stamp-id') || ''
  const stamp = overlayState.stamps.find((item) => item.id === id)
  if (!stamp) return

  event.preventDefault()
  selectedStampId.value = id

  const rect = stampLayerEl.value?.getBoundingClientRect?.()
  stampDrag = {
    id,
    stamp,
    boxWidth: rect && rect.width ? rect.width : 680,
    boxHeight: rect && rect.height ? rect.height : 1009,
    startX: event.clientX,
    startY: event.clientY,
    startLeft: stamp.x,
    startTop: stamp.y,
    next: { x: stamp.x, y: stamp.y },
  }
  window.addEventListener('pointermove', onStampPointerMove)
  window.addEventListener('pointerup', onStampPointerUp)
  window.addEventListener('pointercancel', onStampPointerUp)
}

function onStampPointerMove(event) {
  if (!stampDrag) return
  if (event.cancelable) event.preventDefault()

  const { stamp, boxWidth, boxHeight, startX, startY, startLeft, startTop } = stampDrag
  const widthPct = (stamp.size / OVERLAY_BOX.width) * 100
  const heightPct = (stamp.size / OVERLAY_BOX.height) * 100
  const x = clampValue(startLeft + ((event.clientX - startX) / boxWidth) * 100, 0, 100 - widthPct, startLeft)
  const y = clampValue(startTop + ((event.clientY - startY) / boxHeight) * 100, -5, 100 - heightPct, startTop)
  stampDrag.next = { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 }

  const el = stampLayerEl.value?.querySelector?.(`[data-stamp-id="${stampDrag.id}"]`)
  if (el) {
    el.style.left = `${stampDrag.next.x}%`
    el.style.top = `${stampDrag.next.y}%`
  }
}

function onStampPointerUp() {
  if (!stampDrag) return
  window.removeEventListener('pointermove', onStampPointerMove)
  window.removeEventListener('pointerup', onStampPointerUp)
  window.removeEventListener('pointercancel', onStampPointerUp)

  const { stamp, next, startLeft, startTop } = stampDrag
  stampDrag = null
  if (next.x !== startLeft || next.y !== startTop) {
    stamp.x = next.x
    stamp.y = next.y
    dirty.value = true
  }
}

/* ----------------------------- 미리보기 · 인쇄 ----------------------------- */

/** 현재 편집기 내용을 최신 데이터로 항상 렌더링한 HTML (인쇄용으로 쓰임) */
const renderedNow = computed(() => {
  docVersion.value
  const ed = editor.value
  if (!ed) return ''
  return renderReportHtml(ed.getHTML(), {
    jsonData: jsonData.value,
    fieldValues,
  })
})

function setMode(next) {
  if (next === mode.value) return
  if (next === 'preview') {
    previewHtml.value = renderedNow.value
  }
  mode.value = next
}

/** 미리보기(작성) 모드에서 입력한 값을 fieldValues에 반영 */
function onPreviewInput(event) {
  const el = event.target
  if (!(el instanceof HTMLInputElement) && !(el instanceof HTMLSelectElement)) return

  if (el instanceof HTMLInputElement && el.type === 'checkbox' && el.hasAttribute('data-pf-check')) {
    fieldValues[el.getAttribute('data-pf-check')] = el.checked
    dirty.value = true
    return
  }

  const field = el.getAttribute('data-pf-field')
  if (!field) return
  if (el.closest('[data-pf-node="formCheckbox"]')) return
  fieldValues[field] = el.value
  dirty.value = true
}

function printDocument() {
  window.print()
}

function currentStandaloneHtml() {
  const ed = editor.value
  return buildStandaloneHtml({
    rawHtml: ed ? ed.getHTML() : '',
    jsonData: jsonData.value,
    fieldValues,
    docClass: templateClass.value,
    overlay: overlayState,
  })
}

function downloadHtml() {
  const html = currentStandaloneHtml()
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const now = new Date()
  const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `vue-report-${stamp}.html`
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  showToast('독립 실행형 HTML 파일을 내려받았습니다.')
}

async function copyHtml() {
  const html = currentStandaloneHtml()
  let copied = false
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(html)
      copied = true
    }
  } catch {
    copied = false
  }
  if (!copied) {
    const textarea = document.createElement('textarea')
    textarea.value = html
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    try {
      copied = document.execCommand('copy')
    } catch {
      copied = false
    }
    textarea.remove()
  }
  showToast(copied ? 'HTML을 클립보드에 복사했습니다.' : '복사에 실패했습니다.')
}

onMounted(() => {
  stopRouteListener = onRouteChange((next) => {
    route.value = next
    if (next.name === 'reports' && next.templateId && next.templateId !== templateId.value) {
      const tpl = getTemplate(next.templateId)
      if (tpl) {
        templateId.value = tpl.id
        if (tpl.id !== loadedTemplateId.value) applyTemplate(tpl)
        view.value = 'editor'
      }
    }
    if (next.name === 'reports' && !next.templateId && view.value === 'editor') {
      view.value = 'list'
    }
  })
})

onBeforeUnmount(() => {
  if (stopRouteListener) stopRouteListener()
  if (toastTimer) clearTimeout(toastTimer)
  window.removeEventListener('pointermove', onStampPointerMove)
  window.removeEventListener('pointerup', onStampPointerUp)
  window.removeEventListener('pointercancel', onStampPointerUp)
  editor.value?.destroy()
})
</script>

<template>
  <div class="screen-app">
    <!-- ====================== 문서 양식 관리 (/ela/doc-mng) ====================== -->
    <DocMngPage v-if="isDocMng" :route="route" />

    <!-- ============================ 리포트 목록 (메인) ============================ -->
    <template v-else-if="view === 'list'">
      <header class="app-header app-header--list">
        <div class="brand">
          <span class="brand__mark" aria-hidden="true">R</span>
          <div class="brand__text">
            <strong>Vue 리포트 에디터</strong>
            <span>A4 문서·보고서 편집</span>
          </div>
        </div>
        <a class="app-header__link" :href="DOC_MNG_PATH" @click.prevent="goDocMng">문서 양식 관리 →</a>
      </header>

      <main class="report-list">
        <div class="report-list__head">
          <p class="report-list__eyebrow">REPORTS</p>
          <h1 class="report-list__title">리포트 목록</h1>
          <p class="report-list__desc">
            서식을 골라 바로 작성하세요. 모든 문서는 A4 한 장으로 인쇄하거나 PDF로 저장할 수 있습니다.
          </p>
        </div>

        <ul class="report-grid">
          <li
            v-for="card in reportCards"
            :key="card.id"
            class="report-card"
            :class="[`report-card--${card.id}`, { 'report-card--blank': card.isBlank }]"
            role="button"
            tabindex="0"
            :data-template="card.id"
            @click="openTemplate(card.id)"
            @keydown.enter.prevent="openTemplate(card.id)"
            @keydown.space.prevent="openTemplate(card.id)"
          >
            <span class="report-card__badge">{{ card.badge }}</span>
            <h2 class="report-card__title">{{ card.displayLabel }}</h2>
            <p class="report-card__desc">{{ card.description }}</p>
            <span class="report-card__meta">{{ card.meta }}</span>
            <span class="report-card__open">열기 →</span>
          </li>
        </ul>
      </main>
    </template>

    <!-- ================================ 편집기 ================================ -->
    <template v-else>
    <header class="app-header">
      <div class="brand">
        <button type="button" class="btn btn--ghost btn--back" title="리포트 목록으로 돌아가기" @click="backToList">
          ← 목록
        </button>
        <span class="brand__mark" aria-hidden="true">R</span>
        <div class="brand__text">
          <strong>Vue 리포트 에디터</strong>
          <span>{{ currentTemplate.label }}</span>
        </div>
      </div>

      <div class="app-header__actions">
        <label class="template-picker">
          <span class="template-picker__label">템플릿</span>
          <select
            class="template-select"
            :value="templateId"
            :title="currentTemplate.description"
            aria-label="문서 템플릿 선택"
            @change="onTemplateChange"
          >
            <option v-for="tpl in TEMPLATES" :key="tpl.id" :value="tpl.id">{{ tpl.label }}</option>
          </select>
        </label>

        <div class="mode-switch" role="tablist" aria-label="모드 전환">
          <button
            type="button"
            role="tab"
            :aria-selected="mode === 'edit'"
            :class="{ 'is-active': mode === 'edit' }"
            @click="setMode('edit')"
          >
            편집
          </button>
          <button
            type="button"
            role="tab"
            :aria-selected="mode === 'preview'"
            :class="{ 'is-active': mode === 'preview' }"
            @click="setMode('preview')"
          >
            미리보기 · 작성
          </button>
        </div>

        <button type="button" class="btn" title="도장(직인)·배경 워터마크 패널 열기" @click="openOverlayPanel">
          도장 · 워터마크
        </button>
        <button type="button" class="btn" title="브라우저 인쇄 대화상자 (PDF 저장 가능)" @click="printDocument">
          인쇄 / PDF
        </button>
        <button type="button" class="btn" title="값이 채워진 독립 실행형 .html 파일 저장" @click="downloadHtml">
          HTML 내려받기
        </button>
        <button type="button" class="btn" title="독립 실행형 HTML을 클립보드에 복사" @click="copyHtml">
          HTML 복사
        </button>
      </div>
    </header>

    <!-- 편집 모드 -->
    <div v-if="mode === 'edit'" class="workspace">
      <aside class="panel panel--left">
        <ComponentPalette :variables="jsonKeys" @insert="insertComponent" @insert-variable="insertVariable" />
      </aside>

      <main class="canvas-area">
        <EditorToolbar v-if="editor" :editor="editor" />
        <div class="sheet-scroll">
          <div class="a4-sheet">
            <div class="doc-watermark-layer" v-html="watermarkLayerHtml"></div>
            <EditorContent :editor="editor" class="a4-content editor-host" :class="templateClass" />
            <div
              ref="stampLayerEl"
              class="doc-stamp-layer"
              :class="{ 'is-editable': mode === 'edit' }"
              v-html="stampLayerHtml"
              @pointerdown="onStampPointerDown"
            ></div>
          </div>
        </div>
      </main>

      <aside class="panel panel--right">
        <div class="panel-tabs" role="tablist" aria-label="오른쪽 패널">
          <button
            type="button"
            role="tab"
            :aria-selected="rightTab === 'data'"
            :class="{ 'is-active': rightTab === 'data' }"
            @click="rightTab = 'data'"
          >
            데이터
          </button>
          <button
            type="button"
            role="tab"
            :aria-selected="rightTab === 'overlay'"
            :class="{ 'is-active': rightTab === 'overlay' }"
            @click="rightTab = 'overlay'"
          >
            도장 · 워터마크
          </button>
        </div>

        <DataPanel
          v-if="rightTab === 'data'"
          :selected="selectedNode"
          :json-text="jsonText"
          :json-error="jsonError"
          :json-keys="jsonKeys"
          :fields="formFields"
          :field-values="fieldValues"
          @update:json-text="onJsonTextInput"
          @update-field-value="setFieldValue"
          @update-selected="updateSelectedAttrs"
          @delete-selected="deleteSelectedComponent"
        />
        <OverlayPanel
          v-else
          :overlay="overlayState"
          :selected-stamp-id="selectedStampId"
          @update-overlay="updateOverlay"
          @update-watermark="updateWatermark"
          @update-stamp="updateStamp"
          @add-stamp="addStamp"
          @remove-stamp="removeStamp"
          @reset-stamp="resetStamp"
          @select-stamp="selectedStampId = $event"
        />
      </aside>
    </div>

    <!-- 미리보기 · 작성 모드 -->
    <div v-else class="workspace workspace--preview">
      <main class="canvas-area canvas-area--preview">
        <div class="preview-banner">
          <span>
            미리보기 · 작성 모드 — <code v-text="'{{변수}}'"></code>가 JSON 데이터로 치환되었고, 입력 컴포넌트를
            시트 위에서 바로 채울 수 있습니다. 입력한 값은 HTML 내보내기·인쇄에도 반영됩니다.
          </span>
          <button type="button" class="btn btn--small" @click="setMode('edit')">편집으로 돌아가기</button>
        </div>
        <div class="sheet-scroll">
          <div class="a4-sheet">
            <div class="doc-watermark-layer" v-html="watermarkLayerHtml"></div>
            <div
              class="a4-content report-content preview-content"
              :class="templateClass"
              @input="onPreviewInput"
              @change="onPreviewInput"
              v-html="previewHtml"
            ></div>
            <div class="doc-stamp-layer" v-html="stampLayerHtml"></div>
          </div>
        </div>
      </main>
    </div>
    </template>

    <div v-if="toast" class="toast" role="status">{{ toast }}</div>
  </div>

  <!-- 인쇄 전용 문서: 화면에서는 숨겨지고 인쇄(@media print)에서만 보입니다 -->
  <div v-if="!isDocMng" class="print-only print-doc report-content" :class="templateClass">
    <div v-html="renderedNow"></div>
    <div v-html="printLayersHtml"></div>
  </div>
</template>
