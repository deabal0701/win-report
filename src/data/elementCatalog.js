/**
 * 문서 양식 편집기 왼쪽 요소 목록(elements palette).
 *
 * 묶음 순서(직접 작성): 기본 항목 → 인사잇 데이터 항목 → 문서 요소 → 샘플 문서
 * 묶음 순서(파일 불러오기): 기본 항목 → 인사잇 데이터 항목 → 고정 문구 → 문서 요소(표·쪽 나누기 제외)
 *
 * 쓸 수 없는 항목도 숨기지 않고 available=false + reason 으로 내려 줍니다.
 */
import { DOC_FIELD_META } from './docFieldMeta'
import { KIND_REASONS, canUseAttachment, canUseIssueNo, kindLabel } from './docKinds'
import { INSAIT_DATA_ITEMS, INSAIT_STAMP_ITEM, isDataItemAvailable } from './insaitDataItems'
import { PRESET_LIST, SAMPLE_DOCS } from './docElements'

const BASIC_FIELD_ORDER = [
  'formText',
  'formNumber',
  'formDate',
  'formSelect',
  'formCheckbox',
  'formRadio',
  'formTextarea',
  'formLink',
  'formSignature',
  'formAttachment',
]

const BASIC_LABELS = {
  formText: '텍스트',
  formNumber: '숫자',
  formDate: '날짜',
  formSelect: '드롭다운',
  formCheckbox: '체크박스',
}

function fieldItem(nodeName, kind) {
  const meta = DOC_FIELD_META[nodeName] || {}
  const reason = nodeName === 'formAttachment' && !canUseAttachment(kind) ? KIND_REASONS.attachment : ''
  return {
    id: `field-${nodeName}-${kind}`,
    type: 'field',
    nodeName,
    label: BASIC_LABELS[nodeName] || meta.label || nodeName,
    description: meta.description || '',
    icon: meta.icon || 'T',
    available: !reason,
    reason,
  }
}

export function buildBasicGroup(kind) {
  return {
    id: 'basic',
    label: '기본 항목',
    items: BASIC_FIELD_ORDER.map((nodeName) => fieldItem(nodeName, kind)),
  }
}

export function buildInsaitGroup(kind) {
  const items = INSAIT_DATA_ITEMS.map((item) => {
    const available = isDataItemAvailable(item, kind)
    return {
      id: `data-${item.key}`,
      type: 'variable',
      variable: item.key,
      label: item.label,
      description: item.description,
      icon: '{}',
      autoFill: true,
      available,
      reason: available ? '' : KIND_REASONS.issueNo,
    }
  })

  items.push({
    id: 'data-stamp',
    type: 'action',
    action: 'stamp',
    label: INSAIT_STAMP_ITEM.label,
    description: INSAIT_STAMP_ITEM.description,
    icon: INSAIT_STAMP_ITEM.icon,
    autoFill: true,
    available: true,
    reason: '',
  })

  return { id: 'insait', label: '인사잇 데이터 항목', items }
}

export function buildFixedGroup() {
  return {
    id: 'fixed',
    label: '고정 문구',
    items: [
      {
        id: 'field-fixedText',
        type: 'field',
        nodeName: 'fixedText',
        label: DOC_FIELD_META.fixedText.label,
        description: DOC_FIELD_META.fixedText.description,
        icon: DOC_FIELD_META.fixedText.icon,
        available: true,
        reason: '',
      },
    ],
  }
}

export function buildDocElementGroup(editorType) {
  const fileMode = editorType === 'file'
  const items = PRESET_LIST.filter((preset) => !fileMode || preset.id !== 'table').map((preset) => ({
    id: `preset-${preset.id}`,
    type: 'preset',
    presetId: preset.id,
    label: preset.label,
    description: preset.description,
    icon: '¶',
    available: true,
    reason: '',
  }))

  items.push({
    id: 'action-insert-table',
    type: 'action',
    action: 'insert-table',
    label: '표',
    description: '행 × 열을 골라 표를 넣습니다',
    icon: '▦',
    available: !fileMode,
    reason: fileMode ? '표는 직접 작성 편집기에서만 넣을 수 있습니다' : '',
    omitInFileMode: fileMode,
  })

  items.push({
    id: 'node-docPageBreak',
    type: 'node',
    nodeName: 'docPageBreak',
    label: '쪽 나누기',
    description: '다음 내용을 새 쪽에서 시작합니다',
    icon: '⤓',
    available: !fileMode,
    reason: fileMode ? '쪽 나누기는 직접 작성 편집기에서만 넣을 수 있습니다' : '',
    omitInFileMode: fileMode,
  })

  items.push({
    id: 'node-docDivider',
    type: 'node',
    nodeName: 'docDivider',
    label: '가로 구분선',
    description: '얇은 가로선을 넣습니다',
    icon: '—',
    available: true,
    reason: '',
  })

  return {
    id: 'doc-elements',
    label: '문서 요소',
    items: items.filter((item) => !item.omitInFileMode),
  }
}

export function buildSampleGroup(kind) {
  return {
    id: 'samples',
    label: '샘플 문서',
    items: SAMPLE_DOCS.map((sample) => {
      const available = sample.kind === kind
      return {
        id: `sample-${sample.id}`,
        type: 'sample',
        sampleId: sample.id,
        sampleKind: sample.kind,
        label: sample.label,
        description: sample.description,
        icon: '▤',
        available,
        reason: available ? '' : `${sample.label}은(는) ${kindLabel(sample.kind)}에서만 넣을 수 있습니다`,
      }
    }),
  }
}

/** 편집기 종류와 문서 종류에 맞는 왼쪽 목록 전체. */
export function buildPalette({ kind = 'form', editorType = 'direct' } = {}) {
  const groups = [buildBasicGroup(kind), buildInsaitGroup(kind)]
  if (editorType === 'file') groups.push(buildFixedGroup())
  groups.push(buildDocElementGroup(editorType))
  if (editorType !== 'file') groups.push(buildSampleGroup(kind))
  return groups
}

/** 파일 불러오기 편집기에서 표·쪽 나누기·샘플 문서가 실제로 빠졌는지 확인할 때 씁니다. */
export function flattenPalette(groups) {
  return groups.flatMap((group) => group.items.map((item) => ({ ...item, groupId: group.id, groupLabel: group.label })))
}

export { KIND_REASONS, canUseAttachment, canUseIssueNo }
