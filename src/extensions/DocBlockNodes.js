import { Node } from '@tiptap/core'

/**
 * 문서 요소용 블록 노드 (입력 칸이 아님).
 *   docPageBreak — 쪽 나누기
 *   docDivider   — 가로 구분선
 * 편집 화면에서는 라벨이 붙은 점선/선으로 보이고, 인쇄·내보내기에서는
 * .doc-page-break { break-after: page } · .doc-divider { border-top } 로 동작합니다.
 */

function blockNodeView(className, label) {
  return () => {
    const dom = document.createElement('div')
    dom.className = className
    dom.setAttribute('contenteditable', 'false')
    dom.textContent = label
    return { dom }
  }
}

export const DocPageBreak = Node.create({
  name: 'docPageBreak',
  group: 'block',
  atom: true,
  selectable: true,
  draggable: false,
  parseHTML() {
    return [{ tag: 'div[data-doc-node="pageBreak"]' }]
  },
  renderHTML() {
    return ['div', { class: 'doc-page-break', 'data-doc-node': 'pageBreak' }]
  },
  addNodeView() {
    return blockNodeView('doc-page-break is-node-view', '쪽 나누기')
  },
})

export const DocDivider = Node.create({
  name: 'docDivider',
  // StarterKit 의 horizontalRule(hr) 보다 먼저 읽히도록 우선순위를 올립니다.
  priority: 150,
  group: 'block',
  atom: true,
  selectable: true,
  draggable: false,
  parseHTML() {
    return [{ tag: 'hr[data-doc-node="divider"]' }]
  },
  renderHTML() {
    return ['hr', { class: 'doc-divider', 'data-doc-node': 'divider' }]
  },
  addNodeView() {
    return blockNodeView('doc-divider is-node-view', '')
  },
})

export const DOC_BLOCK_EXTENSIONS = [DocPageBreak, DocDivider]
