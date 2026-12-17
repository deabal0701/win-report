import { NodeSelection } from '@tiptap/pm/state'
import { ALL_FIELD_META, ALL_FIELD_NODE_NAMES } from '../data/docFieldMeta'

/**
 * 문서 안의 모든 폼 컴포넌트 노드를 { type, attrs, pos } 목록으로 모읍니다.
 * 루트 편집기와 문서 양식 편집기가 함께 쓰므로 신규 6종까지 포함합니다.
 */
export function collectFormNodes(doc) {
  const list = []
  doc.descendants((node, pos) => {
    if (ALL_FIELD_NODE_NAMES.includes(node.type.name)) {
      list.push({ type: node.type.name, attrs: { ...node.attrs }, pos })
      return false
    }
    return true
  })
  return list
}

/** 이미 쓰이고 있는 필드 이름(문서 + fieldValues 키) 집합 */
export function usedFieldNames(doc, extraNames = []) {
  const used = new Set(extraNames)
  if (doc) {
    doc.descendants((node) => {
      if (ALL_FIELD_NODE_NAMES.includes(node.type.name) && node.attrs.field) used.add(node.attrs.field)
      return true
    })
  }
  return used
}

/** 컴포넌트 종류별 기본 속성 + 겹치지 않는 필드 이름 생성 */
export function buildFormAttrs(nodeName, usedNames) {
  const meta = ALL_FIELD_META[nodeName]
  if (!meta) return null
  let index = 1
  while (usedNames.has(`${meta.fieldPrefix}${index}`)) index += 1
  const attrs = { field: `${meta.fieldPrefix}${index}` }
  Object.entries(meta.defaults || {}).forEach(([key, value]) => {
    attrs[key] = Array.isArray(value) ? [...value] : value
  })
  return attrs
}

/** 문서 안에서 아직 쓰이지 않은 필드 이름을 만들어 주는 함수 */
export function createFieldNamer(doc, extraNames = []) {
  const used = usedFieldNames(doc, extraNames)
  return (prefix) => {
    let index = 1
    while (used.has(`${prefix}${index}`)) index += 1
    const name = `${prefix}${index}`
    used.add(name)
    return name
  }
}

/**
 * 문서 안에서 인라인 노드를 넣을 수 있는 가장 가까운 텍스트 위치를 찾습니다.
 * 표 셀 테두리처럼 문단 밖 좌표에 떨어졌을 때도 가장 가까운 문단 안으로 보정합니다.
 */
export function findValidInlinePos(doc, pos) {
  const clamped = Math.max(0, Math.min(pos, doc.content.size))
  const $pos = doc.resolve(clamped)
  if ($pos.parent.inlineContent) return clamped

  let best = null
  let bestDist = Infinity
  doc.descendants((node, nodePos) => {
    if (node.isTextblock) {
      const start = nodePos + 1
      const end = nodePos + node.nodeSize - 1
      const candidate = Math.max(start, Math.min(clamped, end))
      const dist = Math.abs(candidate - clamped)
      if (dist < bestDist) {
        best = candidate
        bestDist = dist
      }
      return false
    }
    return true
  })
  return best
}

/**
 * 드롭 좌표(또는 현재 커서)에 폼 컴포넌트를 삽입하고 그 노드를 선택 상태로 만듭니다.
 * @param {import('@tiptap/pm/view').EditorView} view
 * @param {string} nodeName ALL_FIELD_META의 노드 이름
 * @param {{left:number, top:number}|null} coords 드롭 좌표 (null이면 현재 커서)
 * @param {string[]} extraNames 이미 예약된 필드 이름들
 * @param {object} extraAttrs 함께 넣을 속성(예: { owner: 'company' })
 * @returns {{attrs: object, pos: number}|null}
 */
export function placeFormNode(view, nodeName, coords, extraNames = [], extraAttrs = {}) {
  const meta = ALL_FIELD_META[nodeName]
  if (!meta) return null

  const nodeType = view.state.schema.nodes[nodeName]
  if (!nodeType) return null

  const attrs = { ...buildFormAttrs(nodeName, usedFieldNames(view.state.doc, extraNames)), ...extraAttrs }

  let hit = null
  try {
    hit = coords ? view.posAtCoords({ left: coords.left, top: coords.top }) : null
  } catch {
    hit = null
  }
  const target = hit ? hit.pos : view.state.selection.from
  const pos = findValidInlinePos(view.state.doc, target)
  if (pos === null) return null

  const node = nodeType.create(attrs)
  const tr = view.state.tr.insert(pos, node)
  tr.setSelection(NodeSelection.create(tr.doc, pos))
  view.dispatch(tr.scrollIntoView())

  return { attrs, pos }
}
