// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { createApp, h, nextTick } from 'vue'
import DocMngPage from '../src/pages/doc-mng/DocMngPage.vue'
import { clearStore, listDocs } from '../src/data/docMngStore'

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

function stubDom() {
  if (!Range.prototype.getClientRects) {
    Range.prototype.getClientRects = () => ({ length: 0, item: () => null, [Symbol.iterator]: function* () {} })
  }
  if (!Range.prototype.getBoundingClientRect) {
    Range.prototype.getBoundingClientRect = () => ({ top: 0, left: 0, bottom: 0, right: 0, width: 0, height: 0 })
  }
  document.elementFromPoint = () => null
}

const BASE_ROUTE = { name: 'doc-mng', view: 'list', mode: null, kind: 'all', q: '', docId: null }

async function mountPage(route = BASE_ROUTE) {
  stubDom()
  window.confirm = vi.fn(() => true)
  window.history.replaceState({}, '', '/ela/doc-mng')
  const root = document.createElement('div')
  document.body.appendChild(root)
  const app = createApp({ render: () => h(DocMngPage, { route }) })
  app.mount(root)
  await nextTick()
  await sleep(50)
  await nextTick()
  return { root, app }
}

function click(el) {
  el.dispatchEvent(new MouseEvent('click', { bubbles: true }))
}

beforeEach(() => {
  clearStore()
  window.localStorage.clear()
})

afterEach(() => {
  document.body.innerHTML = ''
  window.history.replaceState({}, '', '/')
})

describe('문서 양식 관리 목록 화면', () => {
  it('탭 4개와 개수, 카드 그리드를 보여 준다', async () => {
    const { root, app } = await mountPage()

    const tabs = Array.from(root.querySelectorAll('.doc-mng-tab'))
    expect(tabs.map((tab) => tab.querySelector('.doc-mng-tab__label').textContent)).toEqual([
      '전체',
      '서식',
      '증명서',
      '계약서',
    ])
    expect(tabs[0].querySelector('.doc-mng-tab__count').textContent).toBe('4')
    expect(tabs[0].getAttribute('aria-selected')).toBe('true')
    expect(tabs[1].getAttribute('aria-selected')).toBe('false')

    const cards = Array.from(root.querySelectorAll('.doc-card'))
    expect(cards).toHaveLength(4)
    expect(root.querySelector('.doc-mng__title').textContent).toBe('문서 양식 관리')
    expect(root.querySelector('.doc-mng__crumb').textContent).toContain('환경설정')

    app.unmount()
  })

  it('탭을 바꾸면 그 종류만 보이고 개수가 맞는다', async () => {
    const { root, app } = await mountPage()
    const contractTab = root.querySelector('[data-testid="doc-tab-contract"]')
    click(contractTab)
    await nextTick()
    await sleep(20)

    const cards = Array.from(root.querySelectorAll('.doc-card'))
    expect(cards).toHaveLength(1)
    expect(cards[0].textContent).toContain('표준 근로계약서')
    expect(cards[0].getAttribute('data-kind')).toBe('contract')
    expect(contractTab.getAttribute('aria-selected')).toBe('true')

    app.unmount()
  })

  it('검색어로 양식 이름을 거르고 결과가 없으면 안내한다', async () => {
    const { root, app } = await mountPage()
    const input = root.querySelector('.doc-mng-search__input')
    input.value = '근로'
    input.dispatchEvent(new Event('input', { bubbles: true }))
    await sleep(260)
    await nextTick()
    let cards = Array.from(root.querySelectorAll('.doc-card'))
    expect(cards).toHaveLength(1)
    expect(cards[0].textContent).toContain('표준 근로계약서')

    input.value = '없는이름'
    input.dispatchEvent(new Event('input', { bubbles: true }))
    await sleep(260)
    await nextTick()
    cards = Array.from(root.querySelectorAll('.doc-card'))
    expect(cards).toHaveLength(0)
    expect(root.querySelector('.doc-mng-empty__text').textContent).toContain('찾지 못했습니다')

    app.unmount()
  })

  it('전체 탭의 [등록]은 종류 선택을 먼저 띄운다', async () => {
    const { root, app } = await mountPage()
    click(root.querySelector('[data-testid="doc-register"]'))
    await nextTick()

    const picker = root.querySelector('.kind-picker')
    expect(picker).toBeTruthy()
    expect(root.querySelector('.doc-editor')).toBeFalsy()
    expect(Array.from(picker.querySelectorAll('.kind-card')).map((card) => card.getAttribute('data-kind'))).toEqual([
      'form',
      'certificate',
      'contract',
    ])

    click(picker.querySelector('.kind-card[data-kind="certificate"]'))
    await nextTick()
    await sleep(60)
    await nextTick()

    expect(root.querySelector('.kind-picker')).toBeFalsy()
    expect(root.querySelector('.doc-editor')).toBeTruthy()
    expect(root.querySelector('[data-testid="editor-title"]').textContent).toBe('작성')

    app.unmount()
  })

  it('종류 탭의 [등록]은 그 종류로 바로 편집기를 열고, 뒤로 가면 목록으로 돌아온다', async () => {
    const { root, app } = await mountPage({ ...BASE_ROUTE, kind: 'form' })
    await nextTick()

    click(root.querySelector('[data-testid="doc-register"]'))
    await nextTick()
    await sleep(60)
    await nextTick()

    expect(root.querySelector('.doc-editor')).toBeTruthy()
    expect(root.querySelector('[data-testid="editor-title"]').textContent).toBe('작성')
    expect(window.location.pathname).toContain('/ela/doc-mng/register')

    click(root.querySelector('[data-testid="editor-back"]'))
    await nextTick()
    await sleep(30)
    await nextTick()

    expect(root.querySelector('.doc-editor')).toBeFalsy()
    expect(root.querySelectorAll('.doc-card').length).toBe(2)

    app.unmount()
  })

  it('[편집]은 저장된 양식을 편집 제목으로 연다', async () => {
    const { root, app } = await mountPage()
    const target = listDocs({ q: '재직증명서' })[0]
    const card = root.querySelector(`[data-doc-id="${target.id}"]`)
    click(card.querySelector('.doc-card__edit'))
    await nextTick()
    await sleep(80)
    await nextTick()

    expect(root.querySelector('.doc-editor')).toBeTruthy()
    expect(root.querySelector('[data-testid="editor-title"]').textContent).toBe('편집')
    expect(root.querySelector('[data-testid="editor-name"]').value).toBe('재직증명서')
    expect(window.location.pathname).toContain(`/ela/doc-mng/edit/${target.id}`)

    app.unmount()
  })
})
