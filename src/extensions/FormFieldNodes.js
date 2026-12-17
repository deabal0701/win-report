import { Node } from '@tiptap/core'
import { VueNodeViewRenderer } from '@tiptap/vue-3'
import FormFieldView from '../components/FormFieldView.vue'

/**
 * 문서 본문(문단·표 셀 포함) 안에 인라인으로 들어가는 폼 컴포넌트 노드들.
 * 편집 화면에서는 Vue NodeView(배지 형태)로 보이고,
 * getHTML() 직렬화 결과는 실제 input/select/textarea 컨트롤이어서
 * 미리보기·인쇄·HTML 내보내기에서 그대로 동작합니다.
 *
 * 기존 5종(formText·formNumber·formSelect·formDate·formCheckbox)에
 * 문서 양식용 6종(formSignature·formRadio·formTextarea·formLink·formAttachment·fixedText)을 더했습니다.
 * 모든 입력 칸은 공통 속성 `required`(필수) · `owner`('recipient' | 'company', 계약서만) 를 가집니다.
 */

function cleanAttrs(attrs) {
  const out = {}
  Object.entries(attrs).forEach(([key, value]) => {
    if (value !== null && value !== undefined && value !== '') out[key] = value
  })
  return out
}

function widthFromEl(element) {
  return element.style?.width || null
}

const fieldAttribute = {
  default: '',
  rendered: false,
  parseHTML: (element) => element.getAttribute('data-pf-field') || '',
}

/** 공통 속성 — 필수 여부와 입력 담당(회사 / 받는 사람). */
function commonAttributes() {
  return {
    required: {
      default: false,
      rendered: false,
      parseHTML: (element) => element.getAttribute('data-pf-required') === 'true',
    },
    owner: {
      default: 'recipient',
      rendered: false,
      parseHTML: (element) => (element.getAttribute('data-pf-owner') === 'company' ? 'company' : 'recipient'),
    },
  }
}

/** 공통 속성 직렬화 — 기본값(필수 아님 · 받는 사람)은 생략합니다. */
function commonRender(attrs) {
  return {
    'data-pf-required': attrs.required ? 'true' : null,
    'data-pf-owner': attrs.owner === 'company' ? 'company' : null,
  }
}

function optionsFrom(el) {
  const raw = el.getAttribute('data-pf-options')
  if (raw) {
    return raw
      .split('|')
      .map((item) => item.trim())
      .filter(Boolean)
  }
  return Array.from(el.querySelectorAll('option'))
    .filter((option) => {
      const value = option.getAttribute('value')
      return value !== null && value !== ''
    })
    .map((option) => (option.textContent || option.value || '').trim())
    .filter(Boolean)
}

/* ------------------------------ 기존 5종 입력 칸 ------------------------------ */

export const FormText = Node.create({
  name: 'formText',
  group: 'inline',
  inline: true,
  atom: true,
  selectable: true,
  addAttributes() {
    return {
      field: fieldAttribute,
      placeholder: {
        default: '내용을 입력하세요',
        rendered: false,
        parseHTML: (element) => element.getAttribute('placeholder') || '내용을 입력하세요',
      },
      width: {
        default: '160px',
        rendered: false,
        parseHTML: (element) => widthFromEl(element) || '160px',
      },
      ...commonAttributes(),
    }
  },
  parseHTML() {
    return [{ tag: 'input[data-pf-node="formText"]' }]
  },
  renderHTML({ node }) {
    const attrs = node.attrs
    return [
      'input',
      cleanAttrs({
        type: 'text',
        class: 'pf-control pf-text',
        'data-pf-node': 'formText',
        'data-pf-field': attrs.field,
        placeholder: attrs.placeholder,
        style: attrs.width ? `width: ${attrs.width}` : null,
        ...commonRender(attrs),
      }),
    ]
  },
  addNodeView() {
    return VueNodeViewRenderer(FormFieldView)
  },
})

export const FormNumber = Node.create({
  name: 'formNumber',
  group: 'inline',
  inline: true,
  atom: true,
  selectable: true,
  addAttributes() {
    return {
      field: fieldAttribute,
      placeholder: {
        default: '0',
        rendered: false,
        parseHTML: (element) => element.getAttribute('placeholder') || '0',
      },
      width: {
        default: '110px',
        rendered: false,
        parseHTML: (element) => widthFromEl(element) || '110px',
      },
      ...commonAttributes(),
    }
  },
  parseHTML() {
    return [{ tag: 'input[data-pf-node="formNumber"]' }]
  },
  renderHTML({ node }) {
    const attrs = node.attrs
    return [
      'input',
      cleanAttrs({
        type: 'number',
        class: 'pf-control pf-number',
        'data-pf-node': 'formNumber',
        'data-pf-field': attrs.field,
        placeholder: attrs.placeholder,
        style: attrs.width ? `width: ${attrs.width}` : null,
        ...commonRender(attrs),
      }),
    ]
  },
  addNodeView() {
    return VueNodeViewRenderer(FormFieldView)
  },
})

export const FormSelect = Node.create({
  name: 'formSelect',
  group: 'inline',
  inline: true,
  atom: true,
  selectable: true,
  addAttributes() {
    return {
      field: fieldAttribute,
      placeholder: {
        default: '선택하세요',
        rendered: false,
        parseHTML: (element) =>
          element.getAttribute('data-pf-placeholder') ||
          element.querySelector('option')?.textContent?.trim() ||
          '선택하세요',
      },
      options: {
        default: ['옵션 1', '옵션 2', '옵션 3'],
        rendered: false,
        parseHTML: (element) => optionsFrom(element),
      },
      width: {
        default: '150px',
        rendered: false,
        parseHTML: (element) => widthFromEl(element) || '150px',
      },
      ...commonAttributes(),
    }
  },
  parseHTML() {
    return [{ tag: 'select[data-pf-node="formSelect"]' }]
  },
  renderHTML({ node }) {
    const attrs = node.attrs
    const options = Array.isArray(attrs.options) ? attrs.options : []
    return [
      'select',
      cleanAttrs({
        class: 'pf-control pf-select',
        'data-pf-node': 'formSelect',
        'data-pf-field': attrs.field,
        'data-pf-placeholder': attrs.placeholder,
        style: attrs.width ? `width: ${attrs.width}` : null,
        ...commonRender(attrs),
      }),
      ['option', { value: '' }, attrs.placeholder || '선택하세요'],
      ...options.map((option) => ['option', { value: option }, option]),
    ]
  },
  addNodeView() {
    return VueNodeViewRenderer(FormFieldView)
  },
})

export const FormDate = Node.create({
  name: 'formDate',
  group: 'inline',
  inline: true,
  atom: true,
  selectable: true,
  addAttributes() {
    return {
      field: fieldAttribute,
      width: {
        default: '150px',
        rendered: false,
        parseHTML: (element) => widthFromEl(element) || '150px',
      },
      ...commonAttributes(),
    }
  },
  parseHTML() {
    return [{ tag: 'input[data-pf-node="formDate"]' }]
  },
  renderHTML({ node }) {
    const attrs = node.attrs
    return [
      'input',
      cleanAttrs({
        type: 'date',
        class: 'pf-control pf-date',
        'data-pf-node': 'formDate',
        'data-pf-field': attrs.field,
        style: attrs.width ? `width: ${attrs.width}` : null,
        ...commonRender(attrs),
      }),
    ]
  },
  addNodeView() {
    return VueNodeViewRenderer(FormFieldView)
  },
})

export const FormCheckbox = Node.create({
  name: 'formCheckbox',
  group: 'inline',
  inline: true,
  atom: true,
  selectable: true,
  addAttributes() {
    return {
      field: fieldAttribute,
      label: {
        default: '동의합니다',
        rendered: false,
        parseHTML: (element) =>
          element.getAttribute('data-pf-label') ||
          element.querySelector('.pf-checkbox-label')?.textContent?.trim() ||
          '동의합니다',
      },
      ...commonAttributes(),
    }
  },
  parseHTML() {
    return [{ tag: 'label[data-pf-node="formCheckbox"]' }]
  },
  renderHTML({ node }) {
    const attrs = node.attrs
    return [
      'label',
      cleanAttrs({
        class: 'pf-checkbox',
        'data-pf-node': 'formCheckbox',
        'data-pf-field': attrs.field,
        'data-pf-label': attrs.label,
        ...commonRender(attrs),
      }),
      ['input', { type: 'checkbox', class: 'pf-checkbox-input', 'data-pf-check': attrs.field }],
      ['span', { class: 'pf-checkbox-label' }, attrs.label || '동의합니다'],
    ]
  },
  addNodeView() {
    return VueNodeViewRenderer(FormFieldView)
  },
})

/* ------------------------------ 신규 6종 입력 칸 ------------------------------ */

export const FormSignature = Node.create({
  name: 'formSignature',
  // span 기반 노드 — TextStyle(span) 파싱 규칙보다 먼저 읽히도록 우선순위를 올립니다.
  priority: 150,
  group: 'inline',
  inline: true,
  atom: true,
  selectable: true,
  addAttributes() {
    return {
      field: fieldAttribute,
      label: {
        default: '서명',
        rendered: false,
        parseHTML: (element) =>
          element.getAttribute('data-pf-label') ||
          element.querySelector('.pf-signature__label')?.textContent?.trim() ||
          '서명',
      },
      width: {
        default: '160px',
        rendered: false,
        parseHTML: (element) => widthFromEl(element) || '160px',
      },
      height: {
        default: '56px',
        rendered: false,
        parseHTML: (element) => element.style?.height || '56px',
      },
      ...commonAttributes(),
    }
  },
  parseHTML() {
    // 같은 span 규칙을 쓰는 TextStyle(마크)보다 먼저 읽히도록 규칙 우선순위를 올립니다.
    return [{ tag: 'span[data-pf-node="formSignature"]', priority: 60 }]
  },
  renderHTML({ node }) {
    const attrs = node.attrs
    return [
      'span',
      cleanAttrs({
        class: 'pf-signature',
        'data-pf-node': 'formSignature',
        'data-pf-field': attrs.field,
        'data-pf-label': attrs.label,
        style: `width: ${attrs.width || '160px'}; height: ${attrs.height || '56px'}`,
        ...commonRender(attrs),
      }),
      ['span', { class: 'pf-signature__box' }],
      ['span', { class: 'pf-signature__label' }, attrs.label || '서명'],
    ]
  },
  addNodeView() {
    return VueNodeViewRenderer(FormFieldView)
  },
})

export const FormRadio = Node.create({
  name: 'formRadio',
  // span 기반 노드 — TextStyle(span) 파싱 규칙보다 먼저 읽히도록 우선순위를 올립니다.
  priority: 150,
  group: 'inline',
  inline: true,
  atom: true,
  selectable: true,
  addAttributes() {
    return {
      field: fieldAttribute,
      options: {
        default: ['옵션 1', '옵션 2'],
        rendered: false,
        parseHTML: (element) => {
          const parsed = optionsFrom(element)
          return parsed.length ? parsed : ['옵션 1', '옵션 2']
        },
      },
      direction: {
        default: 'horizontal',
        rendered: false,
        parseHTML: (element) => (element.getAttribute('data-pf-direction') === 'vertical' ? 'vertical' : 'horizontal'),
      },
      ...commonAttributes(),
    }
  },
  parseHTML() {
    return [{ tag: 'span[data-pf-node="formRadio"]', priority: 60 }]
  },
  renderHTML({ node }) {
    const attrs = node.attrs
    const options = Array.isArray(attrs.options) ? attrs.options : []
    const name = `pf-${attrs.field || 'radio'}`
    return [
      'span',
      cleanAttrs({
        class: 'pf-radio-group',
        'data-pf-node': 'formRadio',
        'data-pf-field': attrs.field,
        'data-pf-options': options.join('|'),
        'data-pf-direction': attrs.direction || 'horizontal',
        ...commonRender(attrs),
      }),
      ...options.map((option) => [
        'label',
        { class: 'pf-radio' },
        [
          'input',
          {
            type: 'radio',
            class: 'pf-radio__input',
            name,
            value: option,
            'data-pf-radio': attrs.field,
            'data-pf-field': attrs.field,
          },
        ],
        ['span', { class: 'pf-radio__label' }, option],
      ]),
    ]
  },
  addNodeView() {
    return VueNodeViewRenderer(FormFieldView)
  },
})

export const FormTextarea = Node.create({
  name: 'formTextarea',
  group: 'inline',
  inline: true,
  atom: true,
  selectable: true,
  addAttributes() {
    return {
      field: fieldAttribute,
      placeholder: {
        default: '내용을 입력하세요',
        rendered: false,
        parseHTML: (element) => element.getAttribute('placeholder') || '내용을 입력하세요',
      },
      width: {
        default: '320px',
        rendered: false,
        parseHTML: (element) => widthFromEl(element) || '320px',
      },
      rows: {
        default: 3,
        rendered: false,
        parseHTML: (element) => Number(element.getAttribute('rows')) || 3,
      },
      ...commonAttributes(),
    }
  },
  parseHTML() {
    return [{ tag: 'textarea[data-pf-node="formTextarea"]' }]
  },
  renderHTML({ node }) {
    const attrs = node.attrs
    return [
      'textarea',
      cleanAttrs({
        class: 'pf-control pf-textarea',
        'data-pf-node': 'formTextarea',
        'data-pf-field': attrs.field,
        placeholder: attrs.placeholder,
        rows: String(attrs.rows ?? 3),
        style: attrs.width ? `width: ${attrs.width}` : null,
        ...commonRender(attrs),
      }),
    ]
  },
  addNodeView() {
    return VueNodeViewRenderer(FormFieldView)
  },
})

export const FormLink = Node.create({
  name: 'formLink',
  group: 'inline',
  inline: true,
  atom: true,
  selectable: true,
  addAttributes() {
    return {
      field: fieldAttribute,
      placeholder: {
        default: 'https://',
        rendered: false,
        parseHTML: (element) => element.getAttribute('placeholder') || 'https://',
      },
      width: {
        default: '220px',
        rendered: false,
        parseHTML: (element) => widthFromEl(element) || '220px',
      },
      ...commonAttributes(),
    }
  },
  parseHTML() {
    return [{ tag: 'input[data-pf-node="formLink"]' }]
  },
  renderHTML({ node }) {
    const attrs = node.attrs
    return [
      'input',
      cleanAttrs({
        type: 'url',
        class: 'pf-control pf-link',
        'data-pf-node': 'formLink',
        'data-pf-field': attrs.field,
        placeholder: attrs.placeholder,
        style: attrs.width ? `width: ${attrs.width}` : null,
        ...commonRender(attrs),
      }),
    ]
  },
  addNodeView() {
    return VueNodeViewRenderer(FormFieldView)
  },
})

export const FormAttachment = Node.create({
  name: 'formAttachment',
  group: 'inline',
  inline: true,
  atom: true,
  selectable: true,
  addAttributes() {
    return {
      field: fieldAttribute,
      label: {
        default: '첨부파일',
        rendered: false,
        parseHTML: (element) =>
          element.getAttribute('data-pf-label') ||
          element.querySelector('.pf-attachment__button')?.textContent?.trim() ||
          '첨부파일',
      },
      accept: {
        default: '.pdf,.jpg,.jpeg,.png,.hwp,.hwpx,.docx',
        rendered: false,
        parseHTML: (element) =>
          element.getAttribute('data-pf-accept') ||
          element.querySelector('input[type="file"]')?.getAttribute('accept') ||
          '.pdf,.jpg,.jpeg,.png,.hwp,.hwpx,.docx',
      },
      maxCount: {
        default: 1,
        rendered: false,
        parseHTML: (element) => Number(element.getAttribute('data-pf-max')) || 1,
      },
      ...commonAttributes(),
    }
  },
  parseHTML() {
    return [{ tag: 'label[data-pf-node="formAttachment"]' }]
  },
  renderHTML({ node }) {
    const attrs = node.attrs
    return [
      'label',
      cleanAttrs({
        class: 'pf-attachment',
        'data-pf-node': 'formAttachment',
        'data-pf-field': attrs.field,
        'data-pf-label': attrs.label,
        'data-pf-accept': attrs.accept,
        'data-pf-max': String(attrs.maxCount ?? 1),
        ...commonRender(attrs),
      }),
      ['input', cleanAttrs({ type: 'file', class: 'pf-attachment__input', accept: attrs.accept })],
      ['span', { class: 'pf-attachment__button' }, attrs.label || '첨부파일'],
      ['span', { class: 'pf-attachment__name' }, '선택된 파일 없음'],
    ]
  },
  addNodeView() {
    return VueNodeViewRenderer(FormFieldView)
  },
})

export const FixedText = Node.create({
  name: 'fixedText',
  // span 기반 노드 — TextStyle(span) 파싱 규칙보다 먼저 읽히도록 우선순위를 올립니다.
  priority: 150,
  group: 'inline',
  inline: true,
  atom: true,
  selectable: true,
  addAttributes() {
    return {
      field: fieldAttribute,
      text: {
        default: '내용을 입력하세요',
        rendered: false,
        parseHTML: (element) => element.getAttribute('data-pf-text') || element.textContent || '내용을 입력하세요',
      },
      fontSize: {
        default: '10.5pt',
        rendered: false,
        parseHTML: (element) => element.style?.fontSize || '10.5pt',
      },
      align: {
        default: 'left',
        rendered: false,
        parseHTML: (element) => element.style?.textAlign || 'left',
      },
      bold: {
        default: false,
        rendered: false,
        parseHTML: (element) => element.style?.fontWeight === 'bold' || element.style?.fontWeight === '700',
      },
      color: {
        default: '#444444',
        rendered: false,
        parseHTML: (element) => element.style?.color || '#444444',
      },
      width: {
        default: '',
        rendered: false,
        parseHTML: (element) => widthFromEl(element) || '',
      },
      ...commonAttributes(),
    }
  },
  parseHTML() {
    return [
      {
        tag: 'span[data-pf-node="fixedText"]',
        priority: 60,
        getAttrs: (element) => ({ text: element.getAttribute('data-pf-text') || element.textContent || '' }),
      },
    ]
  },
  renderHTML({ node }) {
    const attrs = node.attrs
    const style = [
      `font-size: ${attrs.fontSize || '10.5pt'}`,
      `color: ${attrs.color || '#444444'}`,
      `text-align: ${attrs.align || 'left'}`,
      attrs.bold ? 'font-weight: 700' : null,
      attrs.width ? `width: ${attrs.width}` : null,
    ]
      .filter(Boolean)
      .join('; ')
    return [
      'span',
      cleanAttrs({
        class: 'pf-fixed',
        'data-pf-node': 'fixedText',
        'data-pf-field': attrs.field,
        'data-pf-text': attrs.text,
        style,
      }),
      attrs.text || '',
    ]
  },
  addNodeView() {
    return VueNodeViewRenderer(FormFieldView)
  },
})

export const LEGACY_FORM_EXTENSIONS = [FormText, FormNumber, FormSelect, FormDate, FormCheckbox]

export const FORM_EXTENSIONS = [
  ...LEGACY_FORM_EXTENSIONS,
  FormSignature,
  FormRadio,
  FormTextarea,
  FormLink,
  FormAttachment,
  FixedText,
]
