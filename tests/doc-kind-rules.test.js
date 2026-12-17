// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest'
import { createApp, h, nextTick } from 'vue'
import PropertiesPanel from '../src/pages/doc-mng/PropertiesPanel.vue'
import FieldListPanel from '../src/pages/doc-mng/FieldListPanel.vue'
import ElementPalette from '../src/pages/doc-mng/ElementPalette.vue'
import { buildPalette } from '../src/data/elementCatalog'
import { createDraft } from '../src/data/docMngStore'
import { validateDoc } from '../src/utils/docValidation'

const mounts = []

function mount(component, props) {
  const root = document.createElement('div')
  document.body.appendChild(root)
  const app = createApp({ render: () => h(component, props) })
  app.mount(root)
  mounts.push({ root, app })
  return root
}

afterEach(() => {
  mounts.splice(0).forEach(({ root, app }) => app.unmount())
  document.body.innerHTML = ''
})

const TEXT_SELECTED = { type: 'formText', attrs: { field: '텍스트1', required: false, owner: 'recipient' }, pos: 4 }

describe('문서 종류 규칙 — 속성 탭', () => {
  it('서식에서는 입력 담당을 고를 수 없고 사유를 보여 준다', () => {
    const root = mount(PropertiesPanel, {
      selected: TEXT_SELECTED,
      kind: 'form',
      ownerSelectable: false,
      editorType: 'direct',
      jsonText: '{}',
      overlay: { stamps: [] },
    })

    const radios = Array.from(root.querySelectorAll('input[name="doc-owner"]'))
    expect(radios).toHaveLength(2)
    expect(radios.every((radio) => radio.disabled)).toBe(true)
    expect(root.querySelector('.doc-props__reason').textContent).toBe('서식·증명서는 모든 칸을 받는 사람이 채웁니다')
  })

  it('계약서에서는 입력 담당을 고를 수 있다', () => {
    const root = mount(PropertiesPanel, {
      selected: { ...TEXT_SELECTED, attrs: { ...TEXT_SELECTED.attrs, owner: 'company' } },
      kind: 'contract',
      ownerSelectable: true,
      editorType: 'direct',
      jsonText: '{}',
      overlay: { stamps: [] },
    })

    const radios = Array.from(root.querySelectorAll('input[name="doc-owner"]'))
    expect(radios.every((radio) => radio.disabled)).toBe(false)
    expect(root.querySelector('.doc-props__reason')).toBeFalsy()
    expect(radios[1].checked).toBe(true)
  })

  it('필수 체크와 필드 이름 변경을 알린다', async () => {
    const patches = []
    const root = document.createElement('div')
    document.body.appendChild(root)
    const app = createApp({
      render: () =>
        h(PropertiesPanel, {
          selected: TEXT_SELECTED,
          kind: 'contract',
          ownerSelectable: true,
          editorType: 'direct',
          jsonText: '{}',
          overlay: { stamps: [] },
          onUpdateSelected: (patch) => patches.push(patch),
        }),
    })
    app.mount(root)
    mounts.push({ root, app })
    await nextTick()

    const required = root.querySelector('[data-testid="prop-required"]')
    required.checked = true
    required.dispatchEvent(new Event('change', { bubbles: true }))
    expect(patches).toContainEqual({ required: true })

    const field = root.querySelector('[data-testid="prop-field"]')
    field.value = '회사명'
    field.dispatchEvent(new Event('input', { bubbles: true }))
    field.dispatchEvent(new Event('change', { bubbles: true }))
    expect(patches).toContainEqual({ field: '회사명' })
  })
})

describe('문서 종류 규칙 — 필드 목록', () => {
  const FIELDS = [
    { type: 'formText', attrs: { field: '텍스트1', owner: 'company' }, pos: 1 },
    { type: 'formNumber', attrs: { field: '숫자1', owner: 'company' }, pos: 2 },
    { type: 'formDate', attrs: { field: '날짜1', owner: 'recipient', required: true }, pos: 3 },
  ]

  it('계약서는 회사 · 받는 사람으로 나눠 센다', () => {
    const root = mount(FieldListPanel, {
      fields: FIELDS,
      kind: 'contract',
      ownerSelectable: true,
      usedDataKeys: ['성명', '회사명'],
      stampUsed: true,
    })
    const groups = Array.from(root.querySelectorAll('.doc-fields__group'))
    expect(groups).toHaveLength(3)
    expect(groups[0].textContent).toContain('회사가 입력 (2)')
    expect(groups[1].textContent).toContain('받는 사람이 입력 (1)')
    expect(groups[2].textContent).toContain('자동 채움 (읽기 전용) (3)')
    expect(root.querySelector('.doc-fields__summary').textContent).toContain('총 3개')
    expect(root.querySelectorAll('.doc-field-row').length).toBe(3)
  })

  it('서식·증명서는 받는 사람 한 묶음만 둔다', () => {
    const root = mount(FieldListPanel, {
      fields: FIELDS,
      kind: 'certificate',
      ownerSelectable: false,
      usedDataKeys: ['성명'],
      stampUsed: false,
    })
    const groups = Array.from(root.querySelectorAll('.doc-fields__group'))
    expect(groups).toHaveLength(2)
    expect(groups[0].getAttribute('data-group')).toBe('recipient')
    expect(groups[0].textContent).toContain('받는 사람이 입력 (3)')
  })
})

describe('문서 종류 규칙 — 왼쪽 목록', () => {
  it('쓸 수 없는 항목은 숨기지 않고 사유를 보여 준다', () => {
    const root = mount(ElementPalette, { groups: buildPalette({ kind: 'form', editorType: 'direct' }) })
    const attachment = root.querySelector('[data-item-id^="field-formAttachment"]')
    expect(attachment.classList.contains('is-disabled')).toBe(true)
    expect(attachment.getAttribute('aria-disabled')).toBe('true')
    expect(attachment.querySelector('.doc-palette__reason').textContent).toBe(
      '첨부파일은 계약서에서만 쓸 수 있습니다',
    )

    const issueNo = root.querySelector('[data-item-id="data-발급번호"]')
    expect(issueNo.classList.contains('is-disabled')).toBe(true)
    expect(issueNo.querySelector('.doc-palette__reason').textContent).toContain('발급 번호는 증명서·계약서에서만')
  })

  it('계약서에서는 첨부파일 · 발급 번호가 활성이다', () => {
    const root = mount(ElementPalette, { groups: buildPalette({ kind: 'contract', editorType: 'direct' }) })
    expect(root.querySelector('[data-item-id^="field-formAttachment"]').classList.contains('is-disabled')).toBe(false)
    expect(root.querySelector('[data-item-id="data-발급번호"]').classList.contains('is-disabled')).toBe(false)
  })
})

describe('문서 종류 규칙 — 저장 차단', () => {
  it('서식에 첨부파일을 강제로 넣으면 저장이 막힌다', () => {
    const draft = {
      ...createDraft({ kind: 'form', name: '서식' }),
      direct: {
        html: '<h1>제목</h1><p><label data-pf-node="formAttachment" data-pf-field="첨부파일1"></label></p>',
        jsonData: {},
        fieldValues: {},
      },
    }
    const result = validateDoc(draft)
    expect(result.ok).toBe(false)
    expect(result.errors[0]).toContain('첨부파일 칸은 계약서에서만')
  })
})
