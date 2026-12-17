/**
 * vue-router 없이 주소(pathname + search)로 화면을 정합니다.
 *
 *   /                                  기존 리포트 목록
 *   /?template=<id>                    기존 템플릿 편집기 바로 열기
 *   /ela/doc-mng                       문서 양식 관리 목록 (?kind=form|certificate|contract&q=검색어)
 *   /ela/doc-mng/register?kind=form    문서 양식 관리 위에 전체화면 편집기(작성)
 *   /ela/doc-mng/edit/<docId>          같은 모달(편집)
 */

export const DOC_MNG_PATH = '/ela/doc-mng'

export const DOC_KIND_IDS = ['form', 'certificate', 'contract']

function currentHref() {
  if (typeof window === 'undefined' || !window.location) return '/'
  return `${window.location.pathname}${window.location.search}${window.location.hash}`
}

function toUrl(rawUrl) {
  try {
    return new URL(rawUrl || '/', 'http://win-report.local')
  } catch {
    return null
  }
}

function trimPath(pathname) {
  const trimmed = String(pathname || '/').replace(/\/+$/, '')
  return trimmed || '/'
}

/** '전체' 탭은 kind 파라미터가 없거나 all 입니다. */
export function normalizeKind(kind) {
  return DOC_KIND_IDS.includes(kind) ? kind : 'all'
}

/** 주소 문자열을 화면 서술자로 바꿉니다. */
export function parseRoute(rawUrl = currentHref()) {
  const url = toUrl(rawUrl)
  const path = trimPath(url ? url.pathname : '/')
  const params = url ? url.searchParams : new URLSearchParams()

  if (path === DOC_MNG_PATH) {
    return {
      name: 'doc-mng',
      view: 'list',
      mode: null,
      kind: normalizeKind(params.get('kind')),
      q: params.get('q') || '',
      docId: null,
      templateId: null,
    }
  }

  if (path === `${DOC_MNG_PATH}/register`) {
    return {
      name: 'doc-mng',
      view: 'editor',
      mode: 'register',
      kind: normalizeKind(params.get('kind')),
      q: '',
      docId: null,
      templateId: null,
    }
  }

  const editMatch = path.match(/^\/ela\/doc-mng\/edit\/([^/]+)$/)
  if (editMatch) {
    return {
      name: 'doc-mng',
      view: 'editor',
      mode: 'edit',
      kind: normalizeKind(params.get('kind')),
      q: '',
      docId: decodeURIComponent(editMatch[1]),
      templateId: null,
    }
  }

  return {
    name: 'reports',
    view: 'list',
    mode: null,
    kind: 'all',
    q: '',
    docId: null,
    templateId: params.get('template') || null,
  }
}

/** 문서 양식 관리 목록 주소를 만듭니다. kind='all' 이면 파라미터를 넣지 않습니다. */
export function buildDocMngUrl({ kind = 'all', q = '' } = {}) {
  const params = new URLSearchParams()
  if (DOC_KIND_IDS.includes(kind)) params.set('kind', kind)
  if (q) params.set('q', q)
  const query = params.toString()
  return query ? `${DOC_MNG_PATH}?${query}` : DOC_MNG_PATH
}

/** 편집기 모달 주소 — register(작성) 또는 edit/<docId>(편집). */
export function buildDocEditorUrl({ mode = 'register', kind = 'all', docId = null } = {}) {
  if (mode === 'edit' && docId) return `${DOC_MNG_PATH}/edit/${encodeURIComponent(docId)}`
  const params = new URLSearchParams()
  if (DOC_KIND_IDS.includes(kind)) params.set('kind', kind)
  const query = params.toString()
  return query ? `${DOC_MNG_PATH}/register?${query}` : `${DOC_MNG_PATH}/register`
}

export const REPORTS_PATH = '/'

function announceRouteChange() {
  if (typeof window === 'undefined' || typeof window.dispatchEvent !== 'function') return
  const event =
    typeof window.PopStateEvent === 'function'
      ? new window.PopStateEvent('popstate', { state: window.history?.state ?? null })
      : new Event('popstate')
  window.dispatchEvent(event)
}

/** 주소를 밀어 넣고(push) 화면에 알립니다. 같은 주소면 아무것도 하지 않습니다. */
export function navigate(url, { replace = false } = {}) {
  if (typeof window === 'undefined' || !window.history) return
  const next = String(url || '/')
  const current = currentHref()
  if (next === current) return
  try {
    if (replace && typeof window.history.replaceState === 'function') {
      window.history.replaceState(window.history.state ?? null, '', next)
    } else if (typeof window.history.pushState === 'function') {
      window.history.pushState(window.history.state ?? null, '', next)
    } else {
      window.location.href = next
      return
    }
  } catch {
    return
  }
  announceRouteChange()
}

/** 현재 주소의 kind·q 만 바꿉니다(목록 탭·검색 상태 유지). */
export function syncDocMngQuery({ kind = 'all', q = '' } = {}) {
  navigate(buildDocMngUrl({ kind, q }), { replace: true })
}

/** popstate 구독. 해제 함수를 돌려줍니다. */
export function onRouteChange(handler) {
  if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') return () => {}
  const listener = () => handler(parseRoute())
  window.addEventListener('popstate', listener)
  return () => window.removeEventListener('popstate', listener)
}
