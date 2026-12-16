/**
 * 복합 실무 서식(발주서 · 지출결의서 · 근로계약서 · 검수확인서)을 만들 때 쓰는 공통 조각들.
 *
 * 근로소득 원천징수영수증(withholdingTemplate.js)과 같은 방식입니다.
 *  · 라벨(고정 글자)은 셀 안에 그대로, 값은 form 컴포넌트 또는 {{변수}}
 *  · 표는 colwidth 합이 본문 폭 674px 이 되게 잡고, colspan/rowspan 이 겹치지 않게 만듭니다.
 */

/** A4 본문 폭 (210mm - 좌우 15mm) 을 px 로 옮긴 값 — withholdingTemplate.js 와 같은 기준 */
export const A4_WIDTH = 674

/** 라벨 칸 배경 */
export const LBL = 'background-color: rgb(241, 245, 249)'
/** 합계 칸 배경 */
export const SUM = 'background-color: rgb(248, 250, 252)'
/** 표 머리글(진한 남색 + 흰 글자) */
export const HEAD = 'background-color: rgb(30, 58, 138); color: rgb(255, 255, 255)'
/** 구역 이름표(연한 남색) */
export const HEAD_SOFT = 'background-color: rgb(219, 234, 254)'

/** 같은 문자열을 여러 번 쓰는 곳(테스트)에서 이름 오타를 줄이기 위한 목록 */
export function escapeAttr(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/* ------------------------------- 값 컴포넌트 ------------------------------- */

export const textField = (field, width = '100%', placeholder = '') =>
  `<input data-pf-node="formText" data-pf-field="${escapeAttr(field)}" placeholder="${escapeAttr(
    placeholder || field,
  )}" class="pf-control pf-text" style="width: ${width}">`

export const numberField = (field, width = '100%', placeholder = '0') =>
  `<input data-pf-node="formNumber" data-pf-field="${escapeAttr(field)}" placeholder="${escapeAttr(
    placeholder,
  )}" class="pf-control pf-number" style="width: ${width}">`

export const dateField = (field, width = '100%') =>
  `<input data-pf-node="formDate" data-pf-field="${escapeAttr(field)}" class="pf-control pf-date" style="width: ${width}">`

export const selectField = (field, options, placeholder = '선택') =>
  `<select data-pf-node="formSelect" data-pf-field="${escapeAttr(field)}" data-pf-placeholder="${escapeAttr(
    placeholder,
  )}" class="pf-control pf-select" style="width: 100%">` +
  `<option value="">${escapeAttr(placeholder)}</option>` +
  options.map((option) => `<option value="${escapeAttr(option)}">${escapeAttr(option)}</option>`).join('') +
  `</select>`

export const checkField = (field, label) =>
  `<label data-pf-node="formCheckbox" data-pf-field="${escapeAttr(field)}" data-pf-label="${escapeAttr(
    label,
  )}" class="pf-checkbox"><input type="checkbox" class="pf-checkbox-input" data-pf-check="${escapeAttr(
    field,
  )}"><span class="pf-checkbox-label">${escapeAttr(label)}</span></label>`

/** 도장이 겹칠 자리 — 서명란의 "(인)" 글자 */
export const sealMark = '(인)'

/* --------------------------------- 칸 만들기 --------------------------------- */

const spanOf = (arr, from, to) => arr.slice(from, to + 1).join(',')

/**
 * 표의 한 칸.
 * @param {number[]} arr   표의 열 폭 배열
 * @param {number} from    시작 열 index
 * @param {number} to      끝 열 index (포함)
 * @param {string} inner   칸 안 내용 (HTML)
 */
export function cell(arr, from, to, inner, options = {}) {
  const { rowspan = 1, style = '', align = 'center', raw = false, tag = 'td' } = options
  const styles = [style].filter(Boolean).join('; ')
  const attrs = [
    `colspan="${to - from + 1}"`,
    `rowspan="${rowspan}"`,
    `colwidth="${spanOf(arr, from, to)}"`,
    styles ? `style="${styles}"` : '',
  ]
    .filter(Boolean)
    .join(' ')
  const body = inner === undefined || inner === '' ? '<p></p>' : raw ? inner : `<p style="text-align: ${align}">${inner}</p>`
  return `<${tag} ${attrs}>${body}</${tag}>`
}

/** 라벨 칸 (회색 배경) */
export const labelCell = (arr, from, to, text, align = 'center') =>
  cell(arr, from, to, text, { style: LBL, align })

/** 머리글 칸 */
export const headCell = (arr, from, to, text, options = {}) =>
  cell(arr, from, to, text, { style: HEAD, align: 'center', tag: 'th', ...options })

/** 라벨 + 값 컴포넌트를 한 칸에 */
export const labeled = (text, control, align = 'left') => `${text}&nbsp;${control}`

export const row = (cells) => `<tr>${cells.join('')}</tr>`

export const table = (variant, rows) => `<table data-variant="${variant}"><tbody>${rows.join('')}</tbody></table>`

export const para = (text, align = 'left') => `<p style="text-align: ${align}">${text}</p>`

/*
 * 제목·부제·구역 제목은 class 대신 요소와 순서로 스타일을 잡습니다.
 * (편집기(Tiptap)를 거치면 <p class="…"> 의 class 는 남지 않기 때문입니다.)
 */
export const sectionHeading = (text) => `<h3>${text}</h3>`

export const title = (text) => `<h1>${text}</h1>`

/** 제목 바로 뒤 문단 — 서식 CSS 가 `h1 + p` 로 가운데·회색을 준다 */
export const subtitle = (text) => `<p>${text}</p>`

/** 표 없이 오른쪽에 붙는 문서 정보 줄 */
export const metaLine = (text) => `<p class="doc-meta" style="text-align: right">${text}</p>`

/** 서명·날인 줄 — 빨간 (인) 글자 */
export const sealLine = (text, align = 'right') =>
  `<p style="text-align: ${align}">${text}&nbsp;&nbsp;<strong><span style="color: rgb(185, 28, 28)">(인)</span></strong></p>`
