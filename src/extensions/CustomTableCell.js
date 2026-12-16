import TableCellBase from '@tiptap/extension-table-cell'
import TableHeaderBase from '@tiptap/extension-table-header'

/**
 * 표 셀(td/th)에 배경색·테두리 색/굵기/스타일 속성을 추가합니다.
 * 값은 렌더링 시 인라인 style로 합쳐서 출력되며, HTML 내보내기에서도 그대로 유지됩니다.
 */
function buildCellAttributes(parentAttributes) {
  return {
    ...parentAttributes,
    backgroundColor: {
      default: null,
      rendered: false,
      parseHTML: (element) => element.style.backgroundColor || null,
    },
    borderColor: {
      default: null,
      rendered: false,
      parseHTML: (element) => element.style.borderTopColor || null,
    },
    borderWidth: {
      default: null,
      rendered: false,
      parseHTML: (element) => element.style.borderTopWidth || null,
    },
    borderStyle: {
      default: null,
      rendered: false,
      parseHTML: (element) => element.style.borderTopStyle || null,
    },
    /** 테두리 없는 칸 — 표 바깥으로 나가는 글자 줄(예: [별지 제24호서식(1)])에 씁니다. */
    noBorder: {
      default: false,
      rendered: false,
      parseHTML: (element) => element.getAttribute('data-cell-border') === 'none',
    },
  }
}

export function buildCellStyle(attrs) {
  const { backgroundColor, borderColor, borderWidth, borderStyle, noBorder } = attrs
  const styles = []

  if (backgroundColor) {
    styles.push(`background-color: ${backgroundColor}`)
  }

  if (noBorder) {
    styles.push('border: none')
  } else if (borderStyle === 'none' || borderWidth === '0px') {
    styles.push('border: none')
  } else if (borderWidth || borderStyle || borderColor) {
    const width = borderWidth || '1px'
    const style = borderStyle || 'solid'
    const color = borderColor || '#334155'
    styles.push(`border: ${width} ${style} ${color}`)
  }

  return styles.join('; ')
}

function renderCell(tag) {
  return function renderHTML({ node, HTMLAttributes }) {
    const style = buildCellStyle(node.attrs)
    const attrs = { ...HTMLAttributes }
    delete attrs.style
    if (style) attrs.style = style
    if (node.attrs.noBorder) attrs['data-cell-border'] = 'none'
    else delete attrs['data-cell-border']
    return [tag, attrs, 0]
  }
}

export const CustomTableCell = TableCellBase.extend({
  addAttributes() {
    return buildCellAttributes(this.parent?.() || {})
  },
  renderHTML: renderCell('td'),
})

export const CustomTableHeader = TableHeaderBase.extend({
  addAttributes() {
    return buildCellAttributes(this.parent?.() || {})
  },
  renderHTML: renderCell('th'),
})
