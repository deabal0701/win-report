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
import TableRow from '@tiptap/extension-table-row'
import { CustomTable } from '../src/extensions/CustomTable'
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
      CustomTable.configure({ resizable: false }),
      TableRow,
      CustomTableHeader,
      CustomTableCell,
      ...FORM_EXTENSIONS,
    ],
    content,
  })
  return editor
}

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

/** 주소를 바꾸고 App을 마운트합니다. */
async function mountApp(url = '/') {
  stubDom()
  window.confirm = vi.fn(() => true)
  window.history.replaceState({}, '', url)
  const root = document.createElement('div')
  document.body.appendChild(root)
  const app = createApp(App)
  app.mount(root)
  await nextTick()
  await sleep(80)
  await nextTick()
  return { root, app }
}

afterEach(() => {
  editor?.destroy()
  editor = null
  document.body.innerHTML = ''
  window.history.replaceState({}, '', '/')
})

describe('템플릿 목록', () => {
  it('견적서 · 국세청 서식 7종 · 복합 실무 서식 4종 · 새 빈 문서를 제공한다', () => {
    expect(TEMPLATES.map((tpl) => tpl.id)).toEqual([
      'quote',
      'withholding',
      'retirement-withholding',
      'business-withholding',
      'other-withholding',
      'interest-dividend-withholding',
      'daily-labor-withholding',
      'daily-labor-submit',
      'purchase-order',
      'expense-approval',
      'employment-contract',
      'inspection-report',
      'blank',
    ])
    expect(DEFAULT_TEMPLATE_ID).toBe('quote')
    expect(getTemplate('withholding').label).toBe('근로소득 원천징수영수증 (1쪽)')
    expect(getTemplate('withholding').badge).toBe('국세청 서식')
    expect(getTemplate('withholding').cssClass).toBe('doc-withholding')
    expect(getTemplate('business-withholding').label).toBe('거주자의 사업소득 원천징수영수증 (1쪽)')
    expect(getTemplate('business-withholding').badge).toBe('국세청 서식')
    expect(getTemplate('business-withholding').cssClass).toBe('doc-business')
    expect(getTemplate('other-withholding').label).toBe('거주자의 기타소득 원천징수영수증 (1쪽)')
    expect(getTemplate('other-withholding').badge).toBe('국세청 서식')
    expect(getTemplate('other-withholding').cssClass).toBe('doc-other')
    expect(getTemplate('interest-dividend-withholding').label).toBe('이자·배당소득 원천징수영수증 (1쪽)')
    expect(getTemplate('interest-dividend-withholding').badge).toBe('국세청 서식')
    expect(getTemplate('interest-dividend-withholding').cssClass).toBe('doc-interest')
    expect(getTemplate('daily-labor-withholding').label).toBe('일용근로소득 지급명세서 (1쪽)')
    expect(getTemplate('daily-labor-withholding').badge).toBe('국세청 서식')
    expect(getTemplate('daily-labor-withholding').cssClass).toBe('doc-daily')
    expect(getTemplate('daily-labor-submit').label).toBe('일용근로소득 지급명세서 · 지급자제출용 (1쪽)')
    expect(getTemplate('daily-labor-submit').badge).toBe('국세청 서식')
    expect(getTemplate('daily-labor-submit').cssClass).toBe('doc-daily-submit')
    expect(getTemplate('quote').badge).toBe('비즈니스')
    expect(getTemplate('없는텝플릿')).toBeNull()

    // 복합 실무 서식 4종 — 이름 · 배지 · 문서 전용 클래스 · 도장/워터마크 기본값
    const complex = {
      'purchase-order': ['발주서 · 거래명세서', 'doc-form doc-purchase'],
      'expense-approval': ['지출결의서 · 품의서', 'doc-form doc-expense'],
      'employment-contract': ['표준 근로계약서', 'doc-form doc-contract'],
      'inspection-report': ['프로젝트 검수확인서', 'doc-form doc-inspection'],
    }
    Object.entries(complex).forEach(([id, [label, cssClass]]) => {
      const tpl = getTemplate(id)
      expect(tpl).toBeTruthy()
      expect(tpl.label).toBe(label)
      expect(tpl.cssClass).toBe(cssClass)
      expect(tpl.overlay.showStamp).toBe(true)
      expect(tpl.overlay.showWatermark).toBe(true)
      expect(tpl.overlay.stamps.length).toBeGreaterThanOrEqual(1)
      expect(tpl.overlay.watermark.text.length).toBeGreaterThan(0)
    })
  })

  it('템플릿마다 본문·샘플 JSON·폼 기본값이 서로 맞물린다', () => {
    const tpl = getTemplate('withholding')
    const data = parseJsonData(tpl.dataText)
    expect(data.ok).toBe(true)
    expect(data.value).toEqual(WITHHOLDING_DATA)

    // 본문의 {{변수}}는 모두 샘플 JSON에 키가 있다
    const variables = [...tpl.html.matchAll(/\{\{\s*([^{}]+?)\s*\}\}/g)].map((m) => m[1].trim())
    expect(variables.length).toBeGreaterThanOrEqual(18)
    variables.forEach((key) => {
      expect(Object.prototype.hasOwnProperty.call(tpl.data, key)).toBe(true)
    })

    // 폼 컴포넌트 기본값은 본문의 필드 이름과 정확히 일치한다
    const fieldNames = [...tpl.html.matchAll(/data-pf-field="([^"]+)"/g)].map((m) => m[1])
    expect(Object.keys(tpl.fieldDefaults).sort()).toEqual([...new Set(fieldNames)].sort())
  })
})

describe('메인 리포트 목록 화면', () => {
  it('"/"로 열면 리포트 목록이 보이고, 카드를 누르면 편집기로 열린다', async () => {
    const { root, app } = await mountApp('/')

    // 목록 화면
    const list = root.querySelector('.report-list')
    expect(list).toBeTruthy()
    expect(root.querySelector('.ProseMirror')).toBeFalsy()
    expect(list.querySelector('.report-list__title').textContent).toContain('리포트 목록')

    const cards = Array.from(list.querySelectorAll('.report-card'))
    expect(cards.length).toBe(13)
    const titles = cards.map((card) => card.querySelector('.report-card__title').textContent)
    expect(titles[0]).toContain('견적서')
    expect(titles[1]).toContain('근로소득 원천징수영수증 (1쪽)')
    expect(titles[2]).toContain('퇴직소득 원천징수영수증 (1쪽)')
    expect(titles[3]).toContain('거주자의 사업소득 원천징수영수증 (1쪽)')
    expect(titles[4]).toContain('거주자의 기타소득 원천징수영수증 (1쪽)')
    expect(titles[5]).toContain('이자·배당소득 원천징수영수증 (1쪽)')
    expect(titles[6]).toContain('일용근로소득 지급명세서 (1쪽)')
    expect(titles[7]).toContain('일용근로소득 지급명세서 · 지급자제출용 (1쪽)')
    expect(titles[8]).toContain('발주서')
    expect(titles[9]).toContain('지출결의서')
    expect(titles[10]).toContain('표준 근로계약서')
    expect(titles[11]).toContain('프로젝트 검수확인서')
    expect(titles[12]).toContain('새 빈 문서 만들기')

    // 배지·설명·열기 버튼
    expect(cards[1].querySelector('.report-card__badge').textContent).toContain('국세청 서식')
    expect(cards[1].querySelector('.report-card__desc').textContent.length).toBeGreaterThan(10)
    expect(cards[1].querySelector('.report-card__open').textContent).toContain('열기')

    // 카드를 누르면 그 문서가 편집기에 열리고 주소에 ?template= 가 붙는다
    cards[1].dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    await sleep(80)
    await nextTick()

    expect(root.querySelector('.report-list')).toBeFalsy()
    const pm = root.querySelector('.ProseMirror')
    expect(pm).toBeTruthy()
    expect(pm.closest('.doc-withholding')).toBeTruthy()
    expect(pm.textContent).toContain('근로소득 원천징수영수증')
    expect(window.location.search).toBe('?template=withholding')
    expect(root.querySelector('.template-select').value).toBe('withholding')

    // 헤더의 "← 목록" 으로 목록에 돌아온다
    const back = root.querySelector('.btn--back')
    expect(back.textContent).toContain('목록')
    back.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    await sleep(40)

    expect(root.querySelector('.report-list')).toBeTruthy()
    expect(root.querySelector('.ProseMirror')).toBeFalsy()
    expect(window.location.search).toBe('')

    app.unmount()
  })

  it('?template=withholding 으로 열면 목록 없이 그 문서부터 연다', async () => {
    const { root, app } = await mountApp('/?template=withholding')

    expect(root.querySelector('.report-list')).toBeFalsy()
    const pm = root.querySelector('.ProseMirror')
    expect(pm).toBeTruthy()
    expect(pm.closest('.doc-withholding')).toBeTruthy()
    expect(pm.textContent).toContain('⑯ 계')
    expect(pm.textContent).toContain('75 차감징수세액')
    expect(pm.textContent).not.toContain('견 적 서')

    // JSON 데이터와 폼 기본값도 원천징수영수증 것으로 채워진다
    expect(root.querySelector('.json-editor').value).toContain('비과세소득계')
    const rows = Array.from(root.querySelectorAll('.field-value-row'))
    const rowByName = (name) =>
      rows.find((row) => row.querySelector('.field-value-row__name')?.textContent.trim() === name)
    expect(rowByName('관리번호')?.querySelector('.text-input')?.value).toBe('2025-0001')
    expect(rowByName('(13)급여')?.querySelector('.text-input')?.value).toBe('48000000')
    expect(rowByName('(6)성명')?.querySelector('.text-input')?.value).toBe('홍길동')

    app.unmount()
  })

  it('?template=quote 로 열면 견적서부터 열린다', async () => {
    const { root, app } = await mountApp('/?template=quote')
    const pm = root.querySelector('.ProseMirror')
    expect(pm.textContent).toContain('견 적 서')
    expect(root.querySelector('.template-select').value).toBe('quote')
    expect(window.location.search).toBe('?template=quote')
    app.unmount()
  })
})

describe('템플릿 전환 (편집기 헤더)', () => {
  it('템플릿을 바꾸면 본문·JSON·폼 값이 함께 바뀌고 미리보기에도 반영된다', async () => {
    const { root, app } = await mountApp('/?template=quote')
    const select = root.querySelector('.template-select')
    expect(select.value).toBe('quote')

    select.value = 'withholding'
    select.dispatchEvent(new Event('change', { bubbles: true }))
    await nextTick()
    await sleep(80)
    await nextTick()

    expect(window.confirm).not.toHaveBeenCalled()
    const pm = root.querySelector('.ProseMirror')
    expect(pm.textContent).toContain('근로소득 원천징수영수증')
    expect(pm.textContent).toContain('⑯ 계')
    expect(pm.textContent).toContain('75 차감징수세액')
    expect(pm.textContent).not.toContain('견 적 서')
    expect(pm.closest('.doc-withholding')).toBeTruthy()
    expect(root.querySelectorAll('.pf-chip').length).toBeGreaterThanOrEqual(50)
    expect(root.querySelectorAll('.field-value-row').length).toBeGreaterThanOrEqual(50)
    expect(window.location.search).toBe('?template=withholding')

    const jsonArea = root.querySelector('.json-editor')
    expect(jsonArea.value).toContain('비과세소득계')

    // 미리보기 · 작성 모드
    const previewBtn = Array.from(root.querySelectorAll('.mode-switch button')).find((b) =>
      b.textContent.includes('미리보기'),
    )
    previewBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    await sleep(40)

    const preview = root.querySelector('.preview-content')
    expect(preview).toBeTruthy()
    expect(preview.classList.contains('doc-withholding')).toBe(true)
    expect(preview.querySelector('input[data-pf-field="(1)법인명"]')?.getAttribute('value')).toBe('(주)대한테크')
    expect(preview.textContent).toContain('2,400,000')
    expect(preview.textContent).not.toContain('{{')
    expect(preview.querySelector('input[data-pf-field="(6)성명"]')?.getAttribute('value')).toBe('홍길동')
    expect(preview.querySelectorAll('input[data-pf-field]').length).toBeGreaterThanOrEqual(40)
    const 급여입력 = preview.querySelector('input[data-pf-field="(13)급여"]')
    expect(급여입력).toBeTruthy()
    expect(급여입력.getAttribute('value')).toBe('48000000')

    // 작성 모드에서 값을 고치면 인쇄용 문서에도 반영된다
    급여입력.value = '50000000'
    급여입력.dispatchEvent(new Event('input', { bubbles: true }))
    await nextTick()
    const printDoc = root.querySelector('.print-only')
    expect(printDoc.classList.contains('doc-withholding')).toBe(true)
    expect(printDoc.innerHTML).toContain('50000000')

    // 편집 모드로 돌아온 뒤 값을 고쳤으므로 템플릿을 바꾸면 확인을 받는다
    const editBtn = Array.from(root.querySelectorAll('.mode-switch button')).find(
      (b) => b.textContent.includes('편집') && !b.textContent.includes('미리보기'),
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
    await sleep(80)
    await nextTick()
    expect(root.querySelector('.ProseMirror').textContent).toContain('견 적 서')
    expect(root.querySelector('.ProseMirror').closest('.doc-withholding')).toBeFalsy()
    expect(root.querySelector('.json-editor').value).toContain('Q-2026-0123')
    expect(window.location.search).toBe('?template=quote')

    app.unmount()
  })
})

describe('근로소득 원천징수영수증 (1쪽) 서식', () => {
  it('1쪽의 표 7개(안내 줄·표제부·징수의무자·Ⅰ·Ⅱ·Ⅲ·영수)를 그대로 갖는다', () => {
    const ed = createEditor(WITHHOLDING_TEMPLATE_HTML)
    const html = ed.getHTML()

    const variants = [...html.matchAll(/<table[^>]*data-variant="([^"]+)"/g)].map((m) => m[1])
    expect(variants).toEqual(['note', 'hdr', 'parties', 'income', 'nontax', 'tax', 'footer'])
    expect((html.match(/<tr/g) || []).length).toBe(49)
    expect(html).toMatch(/<colgroup>/)
    expect(html).toMatch(/width: 674px/)
  })

  it('1쪽의 항목 번호와 이름을 하나도 빠뜨리지 않는다', () => {
    const text = WITHHOLDING_TEMPLATE_HTML
    // 표제·머리글
    ;['[별지 제24호서식(1)]', '개정 2026. 3. 20.', '(9쪽 중 제1쪽)', '근로소득 원천징수영수증', '근로소득 지', '소득자 보관용', '발행자 보고용'].forEach(
      (label) => expect(text).toContain(label),
    )
    // 표 오른쪽 분류 칸
    ;[
      '거주구분',
      '거주지국',
      '거주지국코드',
      '내ㆍ외국인',
      '외국인 단일세율 적용',
      '외국법인 소속 파견근로자 여부',
      '종교관련종사자 여부',
      '국적',
      '국적코드',
      '세대주 여부',
      '연말정산 구분',
    ].forEach((label) => expect(text).toContain(label))
    // 징수의무자 · 소득자
    ;[
      '① 법인명(상호)',
      '② 대표자(성명)',
      '③ 사업자등록번호',
      '④ 주민등록번호',
      '③-1 사업자단위과세자 여부',
      '③-2 종사업장 일련번호',
      '⑤ 소재지(주소)',
      '⑥ 성명',
      '⑦ 주민등록번호(외국인등록번호)',
      '⑧ 주소',
    ].forEach((label) => expect(text).toContain(label))
    // Ⅰ. 근무처별 소득명세 — ⑨~⑯ (합치지 않고 한 줄씩)
    ;[
      '⑨ 근무처명',
      '⑩ 사업자등록번호',
      '⑪ 근무기간',
      '⑫ 감면기간',
      '⑬ 급여',
      '⑭ 상여',
      '⑮ 인정상여',
      '⑮-1 주식매수선택권 행사이익',
      '⑮-2 우리사주조합인출금',
      '⑮-3 임원 퇴직소득금액 한도초과액',
      '⑮-4 직무발명보상금',
      '⑯ 계',
      '⑯-1 납세조합',
      '합계',
    ].forEach((label) => expect(text).toContain(label))
    // Ⅱ. 비과세 및 감면소득 명세 — ⑱~⑳-1
    ;[
      '⑱ 국외근로',
      'M0X',
      '⑱-1 야간근로수당',
      'O0X',
      '⑱-2 보육수당',
      'Q0X',
      '⑱-3 출산지원금',
      '⑱-4 연구보조비',
      'H0X',
      '⑱-5',
      '⑱-41 임원등 할인금액',
      'W01',
      '⑲ 수련보조수당',
      'Y22',
      '⑳ 비과세소득 계',
      '⑳-1 감면소득 계',
    ].forEach((label) => expect(text).toContain(label))
    // Ⅲ. 세액명세 — 71~75, 77/78/79
    ;['71 결정세액', '72 종(전)근무지', '73 주(현)근무지', '74 납부특례세액', '75 차감징수세액(71-72-73-74)'].forEach(
      (label) => expect(text).toContain(label),
    )
    ;['77 소득세', '78 지방소득세', '79 농어촌특별세', '기납부', '사업'].forEach((label) =>
      expect(text).toContain(label),
    )
    // 하단 영수 문구·서명
    expect(text).toContain('위의 원천징수액(근로소득)을 정히 영수(지급)합니다.')
    expect(text).toContain('세무서장')
    expect(text).toContain('귀하')
    expect(text).toContain('징수(보고)의무자')
    expect(text).toContain('(서명 또는 인)')
  })

  it('표마다 열 구조가 겹치지 않고, 1쪽의 줄을 합치지 않는다 (rowspan/colspan 교차 없음)', () => {
    const ed = createEditor(WITHHOLDING_TEMPLATE_HTML)
    const widths = []
    const overlaps = []
    const rowCounts = []
    ed.state.doc.forEach((table, tableIndex) => {
      if (table.type.name !== 'table') return
      const taken = new Set()
      let ncols = 0
      let rows = 0
      table.forEach((row, r) => {
        rows += 1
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
      rowCounts.push(rows)
    })
    expect(overlaps).toEqual([])
    // 안내 줄 2칸 / 표제부 7칸 / 징수의무자 5칸 / Ⅰ 7칸 / Ⅱ 8칸 / Ⅲ 8칸 / 영수 3칸
    expect(widths).toEqual([2, 7, 5, 7, 8, 8, 3])
    // 표제부 9줄(분류 8칸) / 징수의무자 6줄 / Ⅰ 13줄 / Ⅱ 11줄 / Ⅲ 6줄 / 영수 3줄
    expect(rowCounts).toEqual([1, 9, 6, 13, 11, 6, 3])
  })

  it('값 칸마다 항목 번호가 붙은 폼 컴포넌트가 매핑되어 있다', () => {
    const ed = createEditor(WITHHOLDING_TEMPLATE_HTML)
    const names = collectFormNodes(ed.state.doc).map((field) => field.attrs.field)

    ;[
      '관리번호',
      '거주구분',
      '내외국인',
      '소득자보관용',
      '(1)법인명',
      '(2)대표자',
      '(3)사업자등록번호',
      '(3-1)사업자단위과세자여부',
      '(5)소재지',
      '(6)성명',
      '(7)주민등록번호',
      '(8)주소',
      '(13)급여',
      '(16)계',
      '(71)결정세액_소득세',
      '(71)결정세액_지방소득세',
      '(72)종전근무지_사업자등록번호',
      '(73)기납부세액_소득세',
      '(75)차감징수세액_소득세',
      '작성일',
    ].forEach((name) => expect(names).toContain(name))

    expect(names.length).toBe(54)
    expect(new Set(names).size).toBe(names.length)

    // HTML로 다시 직렬화해도 필드·표 종류가 그대로 유지된다
    const again = createEditor(ed.getHTML())
    const reparsed = collectFormNodes(again.state.doc).map((field) => field.attrs.field)
    expect(reparsed).toEqual(names)
    expect(again.getHTML()).toContain('data-variant="income"')
  })

  it('미리보기에서는 샘플 JSON과 폼 값이 채워지고, 인쇄용 HTML도 문서 전용 클래스를 갖는다', () => {
    const ed = createEditor(WITHHOLDING_TEMPLATE_HTML)
    const rendered = renderReportHtml(ed.getHTML(), {
      jsonData: WITHHOLDING_DATA,
      fieldValues: WITHHOLDING_FIELD_DEFAULTS,
    })
    expect(rendered).not.toContain('{{')
    expect(rendered).toContain('(주)대한테크')
    expect(rendered).toContain('홍길동')
    expect(rendered).toContain('2,400,000')
    expect(rendered).toMatch(/value="48000000"/)
    expect(rendered).toMatch(/data-pf-check="소득자보관용"[^>]*checked/)

    const standalone = buildStandaloneHtml({
      rawHtml: ed.getHTML(),
      jsonData: WITHHOLDING_DATA,
      fieldValues: WITHHOLDING_FIELD_DEFAULTS,
      docClass: 'doc-withholding',
    })
    expect(standalone).toContain('<main class="report-page report-content doc-withholding">')
    expect(standalone).toContain("table[data-variant='income']")
    expect(standalone).toContain('근로소득 원천징수영수증')
    expect(standalone).toContain('(주)대한테크')
  })
})
