import TableBase from '@tiptap/extension-table'

/**
 * 표에 `data-variant` 속성을 붙일 수 있게 확장한 Table 노드.
 *
 * 관공서 서식처럼 표마다 행 높이·글자 크기가 다른 문서에서
 * `table[data-variant="income"] { height: 275px }` 처럼 CSS로 구역별 모양을
 * 정확히 지정하기 위해 씁니다. 값은 HTML의 `data-variant` 속성으로 저장되므로
 * 미리보기 · 인쇄 · HTML 내보내기에도 그대로 따라갑니다.
 */
export const CustomTable = TableBase.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      variant: {
        default: null,
        parseHTML: (element) => element.getAttribute('data-variant') || null,
        renderHTML: (attributes) => {
          if (!attributes.variant) return {}
          return { 'data-variant': attributes.variant }
        },
      },
    }
  },
})

export default CustomTable
