/**
 * 입력 칸 노드 메타.
 *
 * 루트 편집기 팔레트(`ComponentPalette`)는 기존 5종(`COMPONENT_META`)만 쓰고,
 * 문서 양식 편집기는 신규 6종까지 합친 `ALL_FIELD_META` 를 씁니다.
 * (`app.smoke.test.js` 가 루트 팔레트 항목 수 5를 확인하므로 기존 표는 건드리지 않습니다.)
 */
import { COMPONENT_META, FORM_NODE_NAMES } from './componentTypes'

export const DOC_FIELD_META = {
  formSignature: {
    node: 'formSignature',
    slug: 'signature',
    label: '서명',
    description: '손글씨로 서명하는 칸',
    icon: '✍',
    fieldPrefix: '서명',
    defaults: { label: '서명', width: '160px', height: '56px' },
  },
  formRadio: {
    node: 'formRadio',
    slug: 'radio',
    label: '라디오',
    description: '여러 선택지 중 하나를 고르는 칸',
    icon: '◉',
    fieldPrefix: '라디오',
    defaults: { options: ['옵션 1', '옵션 2'], direction: 'horizontal' },
  },
  formTextarea: {
    node: 'formTextarea',
    slug: 'textarea',
    label: '여러 줄',
    description: '여러 줄 글자를 입력하는 칸',
    icon: '¶',
    fieldPrefix: '여러줄',
    defaults: { placeholder: '내용을 입력하세요', width: '320px', rows: 3 },
  },
  formLink: {
    node: 'formLink',
    slug: 'link',
    label: '링크',
    description: '주소(URL)를 입력하는 칸',
    icon: '🔗',
    fieldPrefix: '링크',
    defaults: { placeholder: 'https://', width: '220px' },
  },
  formAttachment: {
    node: 'formAttachment',
    slug: 'attachment',
    label: '첨부파일',
    description: '파일을 올리는 칸 (계약서만)',
    icon: '📎',
    fieldPrefix: '첨부파일',
    defaults: {
      label: '첨부파일',
      accept: '.pdf,.jpg,.jpeg,.png,.hwp,.hwpx,.docx',
      maxCount: 1,
    },
  },
  fixedText: {
    node: 'fixedText',
    slug: 'fixed',
    label: '고정 문구',
    description: '입력이 아니라 그대로 찍히는 글자 상자',
    icon: 'Tt',
    fieldPrefix: '고정문구',
    defaults: { text: '내용을 입력하세요', fontSize: '10.5pt', align: 'left', bold: false, color: '#444444' },
  },
}

export const ALL_FIELD_META = { ...COMPONENT_META, ...DOC_FIELD_META }

/** 문서에서 폼 노드로 수집하는 모든 노드 이름 (고정 문구 포함) */
export const ALL_FIELD_NODE_NAMES = Object.keys(ALL_FIELD_META)

/** 입력 칸으로 세는 노드 이름 (고정 문구 제외) */
export const INPUT_FIELD_NODE_NAMES = ALL_FIELD_NODE_NAMES.filter((name) => name !== 'fixedText')

/** 문서 종류 규칙으로 막히는 노드 → 규칙 이름 */
export const FIELD_RULES = {
  formAttachment: 'attachment',
  fixedText: null,
}

export const ROOT_FIELD_NODE_NAMES = FORM_NODE_NAMES

export function fieldMeta(nodeName) {
  return ALL_FIELD_META[nodeName] || { label: '입력 칸', slug: 'text', icon: '?', fieldPrefix: '칸', defaults: {} }
}

export function isFormNodeName(nodeName) {
  return ALL_FIELD_NODE_NAMES.includes(nodeName)
}

export function defaultFieldValue(nodeName) {
  if (nodeName === 'formCheckbox') return false
  if (nodeName === 'formAttachment') return []
  return ''
}

/** 같은 필드 이름이 여러 번 나와도 값 하나를 공유하도록 초기값을 맞춥니다. */
export function normalizeFieldValue(nodeName, value) {
  if (nodeName === 'formCheckbox') return Boolean(value)
  if (nodeName === 'formAttachment') return Array.isArray(value) ? value : []
  if (value === undefined || value === null) return ''
  return value
}
