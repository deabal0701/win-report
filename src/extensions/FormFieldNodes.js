import { Node } from '@tiptap/core'
import { VueNodeViewRenderer } from '@tiptap/vue-3'
import FormFieldView from '../components/FormFieldView.vue'

/**
 * 문서 본문(문단·표 셀 포함) 안에 인라인으로 들어가는 폼 컴포넌트 노드들.
 * 편집 화면에서는 Vue NodeView(배지 형태)로 보이고,
 * getHTML() 직렬화 결과는 실제 input/select/checkbox 컨트롤이어서
 * 미리보기·인쇄·HTML 내보내기에서 그대로 동작합니다.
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
          parseHTML: (element) =>
            Array.from(element.querySelectorAll('option'))
              .filter((option) => {
                const value = option.getAttribute('value')
                return value !== null && value !== ''
              })
              .map((option) => (option.textContent || option.value || '').trim())
              .filter(Boolean),
        },
        width: {
          default: '150px',
          rendered: false,
          parseHTML: (element) => widthFromEl(element) || '150px',
        },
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
        }),
        ['input', { type: 'checkbox', class: 'pf-checkbox-input', 'data-pf-check': attrs.field }],
        ['span', { class: 'pf-checkbox-label' }, attrs.label || '동의합니다'],
      ]
    },
    addNodeView() {
      return VueNodeViewRenderer(FormFieldView)
    },
  })

export const FORM_EXTENSIONS = [FormText, FormNumber, FormSelect, FormDate, FormCheckbox]
