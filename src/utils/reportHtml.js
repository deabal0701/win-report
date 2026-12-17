import { EXPORT_CSS } from './exportCss'
import { buildOverlayLayersHtml } from './overlay'

const VARIABLE_PATTERN = /\{\{\s*([^{}]+?)\s*\}\}/g

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export function parseJsonData(text) {
  try {
    const value = JSON.parse(text)
    if (value === null || typeof value !== 'object' || Array.isArray(value)) {
      return { ok: false, error: '최상위 값은 { "키": "값" } 형태의 객체여야 합니다.' }
    }
    return { ok: true, value }
  } catch (error) {
    return { ok: false, error: `JSON 형식 오류: ${error.message}` }
  }
}

export function formatValue(value) {
  if (value === null || value === undefined) return ''
  if (typeof value === 'object') return JSON.stringify(value)
  return String(value)
}

/** "회사명" 또는 중첩 키 "고객.이름" 형태로 JSON 데이터에서 값을 찾습니다. */
export function lookupKey(data, key) {
  if (!data || typeof data !== 'object') return undefined
  if (Object.prototype.hasOwnProperty.call(data, key)) return data[key]
  if (!key.includes('.')) return undefined
  return key.split('.').reduce((acc, part) => {
    if (acc && typeof acc === 'object' && Object.prototype.hasOwnProperty.call(acc, part)) {
      return acc[part]
    }
    return undefined
  }, data)
}

/** 문서 안의 모든 {{변수}} 텍스트 노드를 JSON 값으로 치환합니다. (텍스트 노드 단위라 HTML 안전) */
export function substituteVariables(root, data) {
  const walker = root.ownerDocument.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const textNodes = []
  while (walker.nextNode()) textNodes.push(walker.currentNode)

  let substituted = 0
  textNodes.forEach((textNode) => {
    const parent = textNode.parentNode
    if (!parent || parent.nodeName === 'STYLE' || parent.nodeName === 'SCRIPT') return
    const source = textNode.nodeValue
    if (!source || !source.includes('{{')) return

    const next = source.replace(VARIABLE_PATTERN, (match, rawKey) => {
      const key = rawKey.trim()
      const value = lookupKey(data, key)
      if (value === undefined) return match
      substituted += 1
      return formatValue(value)
    })

    if (next !== source) textNode.nodeValue = next
  })
  return substituted
}

/**
 * 폼 컴포넌트 컨트롤(input/select/textarea/라디오/서명/첨부파일)에
 * 현재 fieldValues 값을 반영합니다.
 */
export function applyFieldValues(root, fieldValues = {}) {
  root.querySelectorAll('[data-pf-field]').forEach((element) => {
    const tag = element.tagName
    if (tag !== 'INPUT' && tag !== 'SELECT' && tag !== 'TEXTAREA') return
    if (element.type === 'checkbox') return

    const field = element.getAttribute('data-pf-field')
    const value = formatValue(fieldValues[field] ?? '')

    if (tag === 'INPUT') {
      if (element.type === 'radio') {
        if (value && element.getAttribute('value') === value) element.setAttribute('checked', '')
        else element.removeAttribute('checked')
        return
      }
      element.setAttribute('value', value)
    } else if (tag === 'TEXTAREA') {
      element.textContent = value
    } else if (tag === 'SELECT') {
      Array.from(element.options).forEach((option) => {
        if (option.value === value) option.setAttribute('selected', '')
        else option.removeAttribute('selected')
      })
    }
  })

  root.querySelectorAll('input[data-pf-check]').forEach((input) => {
    const field = input.getAttribute('data-pf-check')
    if (fieldValues[field]) input.setAttribute('checked', '')
    else input.removeAttribute('checked')
  })

  // 서명 — 값(서명 PNG dataURL)이 있으면 상자 안에 이미지를 넣습니다.
  root.querySelectorAll('[data-pf-node="formSignature"]').forEach((element) => {
    const field = element.getAttribute('data-pf-field')
    const value = formatValue(fieldValues[field] ?? '')
    const box = element.querySelector('.pf-signature__box') || element
    if (/^data:image\//.test(value)) {
      box.innerHTML = `<img class="pf-signature__img" src="${value}" alt="서명">`
    } else if (value) {
      box.textContent = value
    }
  })

  // 첨부파일 — 파일 내용이 아니라 고른 파일 이름만 보여 줍니다.
  root.querySelectorAll('[data-pf-node="formAttachment"]').forEach((element) => {
    const field = element.getAttribute('data-pf-field')
    const value = fieldValues[field]
    const nameEl = element.querySelector('.pf-attachment__name')
    if (!nameEl) return
    const names = Array.isArray(value)
      ? value.map((item) => (typeof item === 'string' ? item : item?.name)).filter(Boolean)
      : value
        ? [String(value)]
        : []
    nameEl.textContent = names.length ? names.join(', ') : '선택된 파일 없음'
  })
}

/**
 * 편집기 HTML(폼 노드의 직렬화 결과 포함)을 받아
 * 폼 값 반영 + {{변수}} 치환을 마친 렌더링용 HTML 조각을 돌려줍니다.
 */
export function renderReportHtml(rawHtml, { jsonData = {}, fieldValues = {} } = {}) {
  if (!rawHtml) return ''
  const doc = new DOMParser().parseFromString(
    `<!doctype html><html><body><div id="report-render-root">${rawHtml}</div></body></html>`,
    'text/html',
  )
  const root = doc.getElementById('report-render-root')
  if (!root) return ''

  applyFieldValues(root, fieldValues)
  substituteVariables(root, jsonData)

  return root.innerHTML
}

function detectTitle(html) {
  const match = html.match(/<h[12][^>]*>([\s\S]*?)<\/h[12]>/i)
  if (!match) return '리포트 문서'
  const text = match[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()
  return text || '리포트 문서'
}

/**
 * 다운로드/복사용 독립 실행형 HTML 문서를 만듭니다.
 * `overlay`(도장 · 워터마크)를 넘기면 인쇄물과 똑같은 레이어가 함께 들어갑니다.
 */
export function buildStandaloneHtml({ rawHtml, jsonData, fieldValues, docClass = '', overlay = null }) {
  const content = renderReportHtml(rawHtml, { jsonData, fieldValues })
  const title = escapeHtml(detectTitle(content))
  const pageClass = ['report-page', 'report-content', docClass].filter(Boolean).join(' ')
  const layers = overlay ? buildOverlayLayersHtml(overlay) : ''
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<style>${EXPORT_CSS}</style>
</head>
<body>
<main class="${pageClass}">
${content}
${layers}
</main>
</body>
</html>
`
}
