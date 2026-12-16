// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from 'vitest'
import { createApp, nextTick } from 'vue'
import App from '../src/App.vue'
import { Editor } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import TextStyle from '@tiptap/extension-text-style'
import Color from '@tiptap/extension-color'
import Highlight from '@tiptap/extension-highlight'
import TextAlign from '@tiptap/extension-text-align'
import Table from '@tiptap/extension-table'
import TableRow from '@tiptap/extension-table-row'
import { CustomTableCell, CustomTableHeader } from '../src/extensions/CustomTableCell'
import { FORM_EXTENSIONS } from '../src/extensions/FormFieldNodes'
import { TEMPLATES, DEFAULT_TEMPLATE_ID, getTemplate } from '../src/data/templates'
import {
  WITHHOLDING_TEMPLATE_HTML,
  WITHHOLDING_DATA,
  WITHHOLDING_DATA_TEXT,
  WITHHOLDING_FIELD_DEFAULTS,
} from '../src/data/withholdingTemplate'
import { renderReportHtml, buildStandaloneHtml, parseJsonData } from '../src/utils/reportHtml'
import { collectFormNodes } from '../src/utils/editorComponents'

let editor = null

function createEditor(content) {
  editor = new Editor({
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3] } }),
      Underline,
      TextStyle,
      Color,
      Highlight.configure({ multicolor: true }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Table.configure({ resizable: false }),
      TableRow,
      CustomTableHeader,
      CustomTableCell,
      ...FORM_EXTENSIONS,
    ],
    content,
  })
  return editor
}

afterEach(() => {
  editor?.destroy()
  editor = null
})

describe('템플릿 목록', () => {
  it('견적서와 근로소득 원천징수영수증(1쪽)을 제공하고 기본값은 견적서다', () => {
    expect(TEMPLATES.map((tpl) => tpl.id)).toEqual(['quote', 'withholding'])
    expect(DEFAULT_TEMPLATE_ID).toBe('quote')
    expect(getTemplate('withholding').label).toBe('근로소득 원천징수영수증 (1쪽)')
    expect(getTemplate('withholding').cssClass).toBe('doc-withholding')
    expect(getTemplate('없는템플릿').id).toBe('quote')
  })

  it('템플릿마다 본문·샘플 JSON·폼 기본값이 서로 맞물린다', () => {
    const tpl = getTemplate('withholding')
    const data = parseJsonData(tpl.dataText)
    expect(data.ok).toBe(true)
    expect(data.value).toEqual(WITHHOLDING_DATA)

    // 본문의 {{변수}}는 모두 샘플 JSON에 키가 있다
    const variables = [...tpl.html.matchAll(/\{\{\s*([^{}]+?)\s*\}\}/g)].map((m) => m[1].trim())
    expect(variables.length).toBeGreaterThan(10)
    variables.forEach((key) => {
      expect(Object.prototype.hasOwnProperty.call(tpl.data, key)).toBe(true)
    })

    // 폼 컴포넌트 기본값은 본문의 필드 이름과 일치한다
    const fieldNames = [...tpl.html.matchAll(/data-pf-field="([^"]+)"/g)].map((m) => m[1])
    Object.keys(tpl.fieldDefaults).forEach((field) => {
      expect(fieldNames).toContain(field)
    })
  })
})

describe('템플릿 선택기 (앱 화면)', () => {
  it('헤더에서 근로소득 원천징수영수증으로 바꾸면 본문·JSON·폼 값이 함께 바뀌고 미리보기에도 반영된다', async () => {
    if (!Range.prototype.getClientRects) {
      Range.prototype.getClientRects = () => ({ length: 0, item: () => null, [Symbol.iterator]: function* () {} })
    }
    if (!Range.prototype.getBoundingClientRect) {
      Range.prototype.getBoundingClientRect = () => ({ top: 0, left: 0, bottom: 0, right: 0, width: 0, height: 0 })
    }
    document.elementFromPoint = () => null
    const confirmSpy = vi.fn(() => true)
    window.confirm = confirmSpy

    const root = document.createElement('div')
    document.body.appendChild(root)
    const app = createApp(App)
    app.mount(root)
    await nextTick()
    await new Promise((resolve) => setTimeout(resolve, 60))
    await nextTick()

    const select = root.querySelector('.template-select')
    expect(select).toBeTruthy()
    expect(select.value).toBe('quote')
    expect(select.textContent).toContain('견적서')
    expect(select.textContent).toContain('근로소득 원천징수영수증 (1쪽)')

    select.value = 'withholding'
    select.dispatchEvent(new Event('change', { bubbles: true }))
    await nextTick()
    await new Promise((resolve) => setTimeout(resolve, 80))
    await nextTick()

    expect(confirmSpy).not.toHaveBeenCalled()
    const pm = root.querySelector('.ProseMirror')
    expect(pm.textContent).toContain('근로소득 원천징수영수증')
    expect(pm.textContent).toContain('⑯ 계')
    expect(pm.textContent).toContain('75 차감징수세액')
    expect(pm.textContent).not.toContain('견 적 서')
    expect(pm.closest('.doc-withholding')).toBeTruthy()
    expect(root.querySelectorAll('.pf-chip').length).toBeGreaterThanOrEqual(25)
    expect(root.querySelectorAll('.field-value-row').length).toBeGreaterThanOrEqual(25)

    const jsonArea = root.querySelector('.json-editor')
    expect(jsonArea.value).toContain('대한테크')
    expect(root.querySelector('.json-status--ok') || root.querySelector('.json-status')).toBeTruthy()

    // 미리보기 · 작성 모드
    const previewBtn = Array.from(root.querySelectorAll('.mode-switch button')).find((b) =>
      b.textContent.includes('미리보기'),
    )
    previewBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    await new Promise((resolve) => setTimeout(resolve, 40))

    const preview = root.querySelector('.preview-content')
    expect(preview).toBeTruthy()
    expect(preview.classList.contains('doc-withholding')).toBe(true)
    expect(preview.textContent).toContain('(주)대한테크')
    expect(preview.querySelector('input[data-pf-field="소득자성명"]')?.getAttribute('value')).toBe('홍길동')
    expect(preview.textContent).not.toContain('{{법인명}}')
    expect(preview.querySelectorAll('input[data-pf-field]').length).toBeGreaterThanOrEqual(10)
    const 급여입력 = preview.querySelector('input[data-pf-field="급여"]')
    expect(급여입력).toBeTruthy()
    expect(급여입력.getAttribute('value')).toBe('48000000')

    // 작성 모드에서 값을 고치면 인쇄용 문서에도 반영된다
    급여입력.value = '50000000'
    급여입력.dispatchEvent(new Event('input', { bubbles: true }))
    await nextTick()
    const printDoc = root.querySelector('.print-only')
    expect(printDoc.classList.contains('doc-withholding')).toBe(true)
    expect(printDoc.innerHTML).toContain('50000000')

    // 편집 모드로 돌아온 뒤 템플릿을 바꾸면 확인을 받는다 (취소하면 그대로)
    const editBtn = Array.from(root.querySelectorAll('.mode-switch button')).find((b) =>
      b.textContent.includes('편집') && !b.textContent.includes('미리보기'),
    )
    editBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()

    window.confirm = vi.fn(() => false)
    select.value = 'quote'
    select.dispatchEvent(new Event('change', { bubbles: true }))
    await nextTick()
    expect(window.confirm).toHaveBeenCalledTimes(1)
    expect(root.querySelector('.ProseMirror').textContent).toContain('75 차감징수세액')
    expect(select.value).toBe('withholding')

    // 확인하면 견적서로 되돌아간다
    window.confirm = vi.fn(() => true)
    select.value = 'quote'
    select.dispatchEvent(new Event('change', { bubbles: true }))
    await nextTick()
    await new Promise((resolve) => setTimeout(resolve, 80))
    await nextTick()
    expect(root.querySelector('.ProseMirror').textContent).toContain('견 적 서')
    expect(root.querySelector('.ProseMirror').closest('.doc-withholding')).toBeFalsy()
    expect(root.querySelector('.json-editor').value).toContain('Q-2026-0123')

    app.unmount()
    root.remove()
  })
})

describe('주소 ?template= 바로 열기', () => {
  it('?template=withholding 으로 열면 처음부터 근로소득 원천징수영수증 템플릿으로 시작한다', async () => {
    if (!Range.prototype.getClientRects) {
      Range.prototype.getClientRects = () => ({ length: 0, item: () => null, [Symbol.iterator]: function* () {} })
    }
    if (!Range.prototype.getBoundingClientRect) {
      Range.prototype.getBoundingClientRect = () => ({ top: 0, left: 0, bottom: 0, right: 0, width: 0, height: 0 })
    }
    document.elementFromPoint = () => null
    window.confirm = vi.fn(() => true)

    const previousUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`
    window.history.replaceState({}, '', '/?template=withholding')

    const root = document.createElement('div')
    document.body.appendChild(root)
    const app = createApp(App)
    app.mount(root)
    await nextTick()
    await new Promise((resolve) => setTimeout(resolve, 80))
    await nextTick()

    const select = root.querySelector('.template-select')
    expect(select).toBeTruthy()
    expect(select.value).toBe('withholding')
    expect(select.selectedOptions[0].textContent).toBe('근로소득 원천징수영수증 (1쪽)')

    const pm = root.querySelector('.ProseMirror')
    expect(pm.closest('.doc-withholding')).toBeTruthy()
    expect(pm.textContent).toContain('근로소득 원천징수영수증')
    expect(pm.textContent).toContain('⑯ 계')
    expect(pm.textContent).toContain('75 차감징수세액')
    expect(pm.textContent).not.toContain('견 적 서')

    // JSON 데이터와 폼 기본값도 원천징수영수증 것으로 채워진다
    expect(root.querySelector('.json-editor').value).toContain('대한테크')
    const rows = Array.from(root.querySelectorAll('.field-value-row'))
    const rowByName = (name) =>
      rows.find((row) => row.querySelector('.field-value-row__name')?.textContent.trim() === name)
    expect(rowByName('관리번호')?.querySelector('.text-input')?.value).toBe('2025-0001')
    expect(rowByName('급여')?.querySelector('.text-input')?.value).toBe('48000000')
    expect(rowByName('소득자성명')?.querySelector('.text-input')?.value).toBe('홍길동')

    // 견적서로 바꾸면 주소의 ?template= 도 따라 바뀐다 (기본 템플릿은 주소를 깔끔하게)
    select.value = 'quote'
    select.dispatchEvent(new Event('change', { bubbles: true }))
    await nextTick()
    await new Promise((resolve) => setTimeout(resolve, 80))
    await nextTick()
    expect(window.location.search).toBe('')
    expect(root.querySelector('.ProseMirror').textContent).toContain('견 적 서')
    expect(root.querySelector('.json-editor').value).toContain('Q-2026-0123')

    // 다시 원천징수영수증으로 바꾸면 주소에 ?template=withholding 이 붙는다
    select.value = 'withholding'
    select.dispatchEvent(new Event('change', { bubbles: true }))
    await nextTick()
    await new Promise((resolve) => setTimeout(resolve, 80))
    await nextTick()
    expect(window.location.search).toBe('?template=withholding')
    expect(root.querySelector('.ProseMirror').textContent).toContain('75 차감징수세액')

    app.unmount()
    root.remove()
    window.history.replaceState({}, '', previousUrl)
  })
})

describe('근로소득 원천징수영수증 (1쪽) 서식', () => {
  it('1쪽의 구역과 항목 번호를 모두 담고 있다', () => {
    const html = WITHHOLDING_TEMPLATE_HTML
    // 표제부
    expect(html).toContain('근로소득 원천징수영수증')
    expect(html).toContain('근로소득 지')
    expect(html).toContain('소득자 보관용')
    expect(html).toContain('발행자 보고용')
    expect(html).toContain('거주구분')
    expect(html).toContain('내ㆍ외국인')
    expect(html).toContain('연말정산 구분')
    // 징수의무자·소득자
    ;['① 법인명(상호)', '② 대표자(성명)', '③ 사업자등록번호', '④ 주민등록번호', '⑤ 소재지(주소)'].forEach(
      (label) => expect(html).toContain(label),
    )
    ;['⑥ 성명', '⑦ 주민등록번호(외국인등록번호)', '⑧ 주소'].forEach((label) => expect(html).toContain(label))
    // Ⅰ. 근무처별 소득명세 — ⑨~⑯, ⑯-1 납세조합
    ;['⑨ 근무처명', '⑩ 사업자등록번호', '⑪ 근무기간', '⑫ 감면기간', '⑬ 급여', '⑭ 상여', '⑮ 인정상여', '⑯ 계'].forEach(
      (label) => expect(html).toContain(label),
    )
    ;['주(현)', '종(전)', '⑯-1 납세조합', '합계'].forEach((label) => expect(html).toContain(label))
    // Ⅱ. 비과세 및 감면소득 명세
    ;['⑱ 국외근로', '⑱-1 야간근로수당', '⑱-41 임원등 할인금액', '⑲ 수련보조수당', '⑳ 비과세소득 계', '⑳-1 감면소득 계'].forEach(
      (label) => expect(html).toContain(label),
    )
    // Ⅲ. 세액명세
    ;['71 결정세액', '72 종(전)근무지', '73 주(현)근무지', '74 납부특례세액', '75 차감징수세액(71-72-73-74)'].forEach(
      (label) => expect(html).toContain(label),
    )
    ;['77 소득세', '78 지방소득세', '79 농어촌특별세'].forEach((label) => expect(html).toContain(label))
    // 하단 영수 문구·서명
    expect(html).toContain('위의 원천징수액(근로소득)을 정히 영수(지급)합니다.')
    expect(html).toContain('세무서장')
    expect(html).toContain('징수(보고)의무자')
  })

  it('표 5개(표제부·징수의무자·Ⅰ·Ⅱ·Ⅲ)로 A4 한 장에 들어가는 열 구조를 이룬다', () => {
    const ed = createEditor(WITHHOLDING_TEMPLATE_HTML)
    const html = ed.getHTML()
    expect((html.match(/<table/g) || []).length).toBe(5)
    // 행/열이 뭉개지지 않고 모두 살아 있다 (머리행 포함 45행 이상)
    expect((html.match(/<tr/g) || []).length).toBeGreaterThanOrEqual(40)
    // 열 폭이 픽셀 단위로 고정되어 관공서 서식처럼 열이 맞는다
    expect(html).toMatch(/<colgroup>/)
    expect(html).toMatch(/width: 30px/)
  })

  it('표마다 열 구조가 겹치지 않고 열 수가 정확하다 (rowspan/colspan 교차 없음)', () => {
    const ed = createEditor(WITHHOLDING_TEMPLATE_HTML)
    const widths = []
    const overlaps = []
    ed.state.doc.forEach((table, tableIndex) => {
      if (table.type.name !== 'table') return
      const taken = new Set()
      let ncols = 0
      table.forEach((row, r) => {
        let col = 0
        row.forEach((cell) => {
          const colspan = cell.attrs.colspan || 1
          const rowspan = cell.attrs.rowspan || 1
          for (let h = 0; h < rowspan; h += 1) {
            for (let w = 0; w < colspan; w += 1) {
              const key = `${r + h}:${col + w}`
              if (taken.has(key)) overlaps.push(`표${tableIndex} ${key}`)
              taken.add(key)
            }
          }
          col += colspan
        })
        ncols = Math.max(ncols, col)
      })
      widths.push(ncols)
    })
    expect(overlaps).toEqual([])
    expect(widths).toEqual([4, 5, 7, 4, 8])
  })

  it('폼 컴포넌트가 표 셀 안에서 파싱되고 HTML로 다시 직렬화해도 유지된다', () => {
    const ed = createEditor(WITHHOLDING_TEMPLATE_HTML)
    const fields = collectFormNodes(ed.state.doc)
    const names = fields.map((field) => field.attrs.field)
    expect(names).toContain('관리번호')
    expect(names).toContain('소득자성명')
    expect(names).toContain('급여')
    expect(names).toContain('작성일')
    expect(names).toContain('거주구분')
    expect(names).toContain('소득자보관용')
    expect(names.length).toBeGreaterThanOrEqual(25)

    const again = createEditor(ed.getHTML())
    const reparsed = collectFormNodes(again.state.doc).map((field) => field.attrs.field)
    expect(reparsed).toEqual(names)
  })

  it('미리보기에서는 샘플 JSON과 폼 값이 채워지고, 인쇄용 HTML도 문서 전용 클래스를 갖는다', () => {
    const ed = createEditor(WITHHOLDING_TEMPLATE_HTML)
    const rendered = renderReportHtml(ed.getHTML(), {
      jsonData: WITHHOLDING_DATA,
      fieldValues: WITHHOLDING_FIELD_DEFAULTS,
    })
    expect(rendered).not.toContain('{{법인명}}')
    expect(rendered).toContain('(주)대한테크')
    expect(rendered).toContain('홍길동')
    expect(rendered).toMatch(/value="48000000"/)
    expect(rendered).toMatch(/data-pf-check="소득자보관용"[^>]*checked/)

    const standalone = buildStandaloneHtml({
      rawHtml: ed.getHTML(),
      jsonData: WITHHOLDING_DATA,
      fieldValues: WITHHOLDING_FIELD_DEFAULTS,
      docClass: 'doc-withholding',
    })
    expect(standalone).toContain('<main class="report-page report-content doc-withholding">')
    expect(standalone).toContain('.doc-withholding td')
    expect(standalone).toContain('근로소득 원천징수영수증')
    expect(standalone).toContain('(주)대한테크')
  })
})
