// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest'
import {
  DOC_MNG_PATH,
  buildDocEditorUrl,
  buildDocMngUrl,
  navigate,
  normalizeKind,
  onRouteChange,
  parseRoute,
} from '../src/utils/appRoute'

afterEach(() => {
  window.history.replaceState({}, '', '/')
})

describe('주소 해석', () => {
  it('루트 · ?template= 은 기존 리포트 화면으로 읽는다', () => {
    expect(parseRoute('/')).toMatchObject({ name: 'reports', templateId: null })
    expect(parseRoute('/?template=withholding')).toMatchObject({ name: 'reports', templateId: 'withholding' })
    expect(parseRoute('/?template=없는것')).toMatchObject({ name: 'reports', templateId: '없는것' })
  })

  it('/ela/doc-mng 는 문서 양식 관리 목록이고 kind·q 를 읽는다', () => {
    expect(parseRoute('/ela/doc-mng')).toMatchObject({ name: 'doc-mng', view: 'list', kind: 'all', q: '' })
    expect(parseRoute('/ela/doc-mng?kind=contract')).toMatchObject({ view: 'list', kind: 'contract' })
    expect(parseRoute('/ela/doc-mng?kind=이상한값')).toMatchObject({ kind: 'all' })
    expect(parseRoute('/ela/doc-mng?kind=certificate&q=재직')).toMatchObject({ kind: 'certificate', q: '재직' })
    expect(parseRoute('/ela/doc-mng/')).toMatchObject({ view: 'list' })
  })

  it('등록 · 편집 주소는 편집기 모달을 연다', () => {
    expect(parseRoute('/ela/doc-mng/register?kind=form')).toMatchObject({
      name: 'doc-mng',
      view: 'editor',
      mode: 'register',
      kind: 'form',
      docId: null,
    })
    expect(parseRoute('/ela/doc-mng/edit/doc_123')).toMatchObject({
      view: 'editor',
      mode: 'edit',
      docId: 'doc_123',
    })
  })

  it('주소 문자열을 만든다', () => {
    expect(buildDocMngUrl({})).toBe(DOC_MNG_PATH)
    expect(buildDocMngUrl({ kind: 'form', q: '견적' })).toBe(`${DOC_MNG_PATH}?kind=form&q=${encodeURIComponent('견적')}`)
    expect(buildDocEditorUrl({ mode: 'register', kind: 'certificate' })).toBe(
      `${DOC_MNG_PATH}/register?kind=certificate`,
    )
    expect(buildDocEditorUrl({ mode: 'edit', docId: 'doc_9' })).toBe(`${DOC_MNG_PATH}/edit/doc_9`)
    expect(normalizeKind('contract')).toBe('contract')
    expect(normalizeKind('all')).toBe('all')
  })

  it('navigate 는 주소를 바꾸고 popstate 로 알린다', () => {
    let seen = null
    const stop = onRouteChange((route) => {
      seen = route
    })
    navigate(DOC_MNG_PATH)
    expect(window.location.pathname).toBe(DOC_MNG_PATH)
    expect(seen).toMatchObject({ name: 'doc-mng', view: 'list' })
    stop()

    const before = window.location.pathname
    navigate(DOC_MNG_PATH)
    expect(window.location.pathname).toBe(before)
  })
})
