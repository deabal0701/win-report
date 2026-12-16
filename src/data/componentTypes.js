export const DRAG_MIME = 'application/x-vue-report-component'

/**
 * 드래그 & 드롭으로 문서에 넣을 수 있는 입력 컴포넌트 정의.
 * node 이름은 Tiptap 커스텀 노드 이름과 1:1로 맞춰져 있습니다.
 */
export const COMPONENT_META = {
  formText: {
    node: 'formText',
    slug: 'text',
    label: '텍스트 입력',
    description: '한 줄 글자를 입력하는 필드',
    icon: 'T',
    fieldPrefix: '텍스트',
    defaults: { placeholder: '내용을 입력하세요', width: '160px' },
  },
  formNumber: {
    node: 'formNumber',
    slug: 'number',
    label: '숫자 입력',
    description: '숫자만 입력하는 필드',
    icon: '#',
    fieldPrefix: '숫자',
    defaults: { placeholder: '0', width: '110px' },
  },
  formSelect: {
    node: 'formSelect',
    slug: 'select',
    label: '콤보박스',
    description: '드롭다운에서 하나를 고르는 필드',
    icon: '▾',
    fieldPrefix: '콤보',
    defaults: {
      placeholder: '선택하세요',
      options: ['옵션 1', '옵션 2', '옵션 3'],
      width: '150px',
    },
  },
  formDate: {
    node: 'formDate',
    slug: 'date',
    label: '날짜',
    description: '날짜를 고르는 필드',
    icon: 'D',
    fieldPrefix: '날짜',
    defaults: { width: '150px' },
  },
  formCheckbox: {
    node: 'formCheckbox',
    slug: 'checkbox',
    label: '체크박스',
    description: '예/아니오 체크 필드',
    icon: '☑',
    fieldPrefix: '동의',
    defaults: { label: '동의합니다' },
  },
}

export const FORM_NODE_NAMES = Object.keys(COMPONENT_META)

export function defaultFieldValue(nodeName) {
  return nodeName === 'formCheckbox' ? false : ''
}
