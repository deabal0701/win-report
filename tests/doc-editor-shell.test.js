// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { createApp, h, nextTick } from 'vue'
import DocEditorModal from '../src/pages/doc-mng/DocEditorModal.vue'
import { clearStore, createDraft, getDoc, listDocs, saveDoc } from '../src/data/docMngStore'
import { putFile } from '../src/utils/docFileStore'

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

async function mountEditor(props = { mode: 'register', kind: 'form' }) {
  stubDom()
  window.confirm = vi.fn(() => true)
  const events = { saved: [], close: [], deleted: [] }
  const root = document.createElement('div')
  document.body.appendChild(root)
  const app = createApp({
    render: () =>
      h(DocEditorModal, {
        ...props,
        onSaved: (doc) => events.saved.push(doc),
        onClose: (payload) => events.close.push(payload),
        onDeleted: (id) => events.deleted.push(id),
      }),
  })
  app.mount(root)
  await nextTick()
  await sleep(60)
  await nextTick()
  return { root, app, events }
}

function click(el) {
  el.dispatchEvent(new MouseEvent('click', { bubbles: true }))
}

function typeInto(el, value) {
  el.value = value
  el.dispatchEvent(new Event('input', { bubbles: true }))
}

beforeEach(() => {
  clearStore()
  window.localStorage.clear()
})

afterEach(() => {
  document.body.innerHTML = ''
})

describe('전체화면 편집기 틀', () => {
  it('작성 제목 · 양식 이름 입력 · 빈 속성 안내 · 필드 목록을 보여 준다', async () => {
    const { root, app } = await mountEditor()
    expect(root.querySelector('.doc-editor')).toBeTruthy()
    expect(root.querySelector('.doc-editor').getAttribute('aria-modal')).toBe('true')
    expect(root.querySelector('[data-testid="editor-title"]').textContent).toBe('작성')
    expect(root.querySelector('[data-testid="editor-name"]').placeholder).toBe('양식 이름을 입력하세요')

    expect(root.querySelector('[data-testid="props-empty"]').textContent.trim()).toBe(
      '문서에서 요소를 누르면 여기에서 설정을 바꿀 수 있습니다',
    )

    click(root.querySelector('[data-testid="tab-fields"]'))
    await nextTick()
    expect(root.querySelector('[data-testid="field-list"]').textContent).toContain('총 0개')
    expect(root.querySelectorAll('.doc-fields__group').length).toBe(2)

    app.unmount()
  })

  it('요소를 클릭해 배치 대기 상태로 만들고 캔버스를 누르면 칸이 들어간다', async () => {
    const { root, app } = await mountEditor()
    const textItem = root.querySelector('[data-item-id^="field-formText"]')
    expect(textItem).toBeTruthy()
    click(textItem)
    await nextTick()

    const banner = root.querySelector('.doc-armed-banner')
    expect(banner).toBeTruthy()
    expect(banner.textContent).toContain('놓을 위치를 클릭하세요')

    click(root.querySelector('.doc-sheet'))
    await nextTick()
    await sleep(30)
    await nextTick()

    expect(root.querySelectorAll('.pf-chip').length).toBe(1)
    expect(root.querySelector('.doc-armed-banner')).toBeFalsy()

    click(root.querySelector('[data-testid="tab-fields"]'))
    await nextTick()
    expect(root.querySelector('[data-testid="field-list"]').textContent).toContain('총 1개')

    app.unmount()
  })

  it('확대 비율 · 편집 점선 · 특수문자가 동작한다', async () => {
    const { root, app } = await mountEditor()

    const zoom = root.querySelector('[data-testid="zoom-select"]')
    zoom.value = '125'
    zoom.dispatchEvent(new Event('change', { bubbles: true }))
    await nextTick()
    expect(root.querySelector('.doc-canvas__zoom').style.zoom).toBe('1.25')

    const guides = root.querySelector('[data-testid="toggle-guides"]')
    click(guides)
    await nextTick()
    expect(root.querySelector('.doc-sheet').classList.contains('is-guides')).toBe(true)
    expect(guides.getAttribute('aria-checked')).toBe('true')

    const charButton = Array.from(root.querySelectorAll('.doc-canvas-toolbar .doc-btn')).find((button) =>
      button.textContent.includes('특수문자'),
    )
    click(charButton)
    await nextTick()
    const chars = root.querySelectorAll('[data-testid="special-char"]')
    expect(chars.length).toBeGreaterThan(20)
    click(chars[0])
    await nextTick()
    expect(root.querySelector('.ProseMirror').textContent).toContain('㈜')

    app.unmount()
  })

  it('임시저장은 이름을 확인하고, 저장 후 완료는 목록에 남긴다', async () => {
    const { root, app, events } = await mountEditor()

    click(root.querySelector('[data-testid="temp-save"]'))
    await nextTick()
    await sleep(20)
    expect(root.querySelector('.doc-topbar__error').textContent).toBe('양식 이름을 입력하세요.')
    expect(listDocs({})).toHaveLength(0)

    const nameInput = root.querySelector('[data-testid="editor-name"]')
    typeInto(nameInput, '신규 견적서')
    await nextTick()
    click(root.querySelector('[data-testid="temp-save"]'))
    await nextTick()
    await sleep(40)

    const drafts = listDocs({})
    expect(drafts).toHaveLength(1)
    expect(drafts[0]).toMatchObject({ name: '신규 견적서', status: 'draft', kind: 'form' })
    expect(root.querySelector('.doc-topbar__saved').textContent).toContain('저장됨')

    click(root.querySelector('[data-testid="save-done"]'))
    await nextTick()
    await sleep(50)

    expect(events.saved).toHaveLength(1)
    expect(events.saved[0].status).toBe('done')
    expect(events.close.length).toBeGreaterThanOrEqual(1)
    expect(getDoc(drafts[0].id).status).toBe('done')

    app.unmount()
  })

  it('저장하지 않은 변경이 있으면 뒤로 가기 전에 확인한다', async () => {
    const { root, app, events } = await mountEditor()
    typeInto(root.querySelector('[data-testid="editor-name"]'), '이름만 바꿈')
    await nextTick()

    click(root.querySelector('[data-testid="editor-back"]'))
    await nextTick()
    expect(root.querySelector('.doc-confirm')).toBeTruthy()

    click(root.querySelector('[data-testid="leave-continue"]'))
    await nextTick()
    expect(root.querySelector('.doc-confirm')).toBeFalsy()
    expect(events.close).toHaveLength(0)

    click(root.querySelector('[data-testid="editor-back"]'))
    await nextTick()
    click(root.querySelector('[data-testid="leave-discard"]'))
    await nextTick()
    expect(events.close.length).toBe(1)
    expect(listDocs({})).toHaveLength(0)

    app.unmount()
  })

  it('미리보기 모달은 작성 화면을 그린다', async () => {
    const { root, app } = await mountEditor()
    click(root.querySelector('[data-testid="preview"]'))
    await nextTick()
    await sleep(20)

    const preview = root.querySelector('.doc-preview')
    expect(preview).toBeTruthy()
    expect(preview.querySelector('.doc-preview__title').textContent).toBe('작성 화면 미리보기')
    expect(preview.querySelector('.preview-content').textContent).toContain('새 문서')

    click(preview.querySelector('.doc-dialog__close'))
    await nextTick()
    expect(root.querySelector('.doc-preview')).toBeFalsy()

    app.unmount()
  })

  it('문서 요소 · 샘플 문서 · 표를 넣을 수 있다', async () => {
    const { root, app } = await mountEditor()
    const sample = root.querySelector('[data-item-id="sample-sample-delegation"]')
    expect(sample).toBeTruthy()
    click(sample)
    await nextTick()
    await sleep(20)
    expect(root.querySelector('.ProseMirror').textContent).toContain('위 임 장')

    const tableButton = root.querySelector('[data-item-id="action-insert-table"]')
    click(tableButton)
    await nextTick()
    expect(root.querySelector('.doc-table-picker')).toBeTruthy()
    const before = root.querySelectorAll('.ProseMirror table').length
    click(root.querySelector('[data-testid="insert-table"]'))
    await nextTick()
    await sleep(20)
    expect(root.querySelectorAll('.ProseMirror table').length).toBe(before + 1)

    app.unmount()
  })

  it('저장한 파일 불러오기 양식을 다시 열면 PDF 배경을 되살린다', async () => {
    const draft = createDraft({ kind: 'contract', name: '파일 양식' })
    const saved = saveDoc({
      ...draft,
      editorType: 'file',
      file: { background: { name: '계약서.pdf', size: 12, type: 'application/pdf' }, fields: [], fixed: [] },
    })
    await putFile(saved.id, new Blob(['%PDF-1.4'], { type: 'application/pdf' }), saved.file.background)
    // jsdom 의 Blob URL 구현은 동작하지 않으므로 바꿔 끼웁니다.
    URL.createObjectURL = () => 'blob:test-pdf'
    URL.revokeObjectURL = () => {}

    const { root, app } = await mountEditor({ mode: 'edit', docId: saved.id, kind: 'contract' })
    await nextTick()
    await sleep(40)
    await nextTick()

    expect(root.querySelector('[data-testid="editor-title"]').textContent).toBe('편집')
    expect(root.querySelector('.file-page__pdf')).toBeTruthy()
    expect(root.querySelector('.file-editor__name').textContent).toBe('계약서.pdf')
    expect(root.querySelector('[data-testid="switch-to-direct"]')).toBeTruthy()

    app.unmount()
  })
})
