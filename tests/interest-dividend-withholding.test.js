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
import { getTemplate } from '../src/data/templates'
import {
  INTEREST_TEMPLATE_HTML,
  INTEREST_DATA,
  INTEREST_FIELD_DEFAULTS,
  INTEREST_OVERLAY,
} from '../src/data/interestDividendWithholdingTemplate'
import { renderReportHtml, buildStandaloneHtml } from '../src/utils/reportHtml'
import { collectFormNodes } from '../src/utils/editorComponents'
import { normalizeWatermark } from '../src/utils/overlay'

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

describe('이자·배당소득 원천징수영수증 (별지 제23호서식(1)) 서식', () => {
  it('공식 서식의 구역 8개와 9줄 지급명세 표를 그대로 갖는다', () => {
    const ed = createEditor(INTEREST_TEMPLATE_HTML)
    const html = ed.getHTML()
    const variants = [...html.matchAll(/<table[^>]*data-variant="([^"]+)"/g)].map((m) => m[1])
    expect(variants).toEqual(['note', 'receipt', 'parties', 'sect', 'ledger', 'footer', 'caution', 'spec'])
    expect((html.match(/<tr/g) || []).length).toBe(29)
    expect(html).toMatch(/<colgroup>/)
  })

  it('표마다 열 구조가 겹치지 않고, 열 폭의 합이 본문 폭 644px 이다', () => {
    const ed = createEditor(INTEREST_TEMPLATE_HTML)
    const widths = []
    const rows = []
    const overlaps = []
    const columnTotals = []
    ed.state.doc.forEach((table, tableIndex) => {
      if (table.type.name !== 'table') return
      const taken = new Set()
      let ncols = 0
      let nrows = 0
      let colSum = 0
      table.forEach((tableRow, r) => {
        nrows += 1
        let col = 0
        tableRow.forEach((cell) => {
          const colspan = cell.attrs.colspan || 1
          const rowspan = cell.attrs.rowspan || 1
          for (let h = 0; h < rowspan; h += 1) {
            for (let w = 0; w < colspan; w += 1) {
              const key = `${r + h}:${col + w}`
              if (taken.has(key)) overlaps.push(`표${tableIndex} ${key}`)
              taken.add(key)
            }
          }
          const colwidth = cell.attrs.colwidth || []
          if (r === 0) colSum += colwidth.reduce((sum, value) => sum + value, 0)
          // 편집기 표의 최소 열 폭은 25px 이므로 그보다 좁은 칸이 없어야 열이 밀리지 않는다
          colwidth.forEach((value) => expect(value).toBeGreaterThanOrEqual(25))
          col += colspan
        })
        ncols = Math.max(ncols, col)
      })
      widths.push(ncols)
      rows.push(nrows)
      columnTotals.push(colSum)
    })
    expect(overlaps).toEqual([])
    // 서식 번호 2칸 / 접수 띠 8칸 / 징수의무자·소득자 9칸 / 지급명세 띠 1칸 / 지급명세 20칸 / 영수 4칸 / 유의사항 1칸 / 규격 1칸
    expect(widths).toEqual([2, 8, 9, 1, 20, 4, 1, 1])
    expect(rows).toEqual([3, 1, 5, 2, 11, 4, 2, 1])
    expect(columnTotals).toEqual([644, 644, 644, 644, 644, 644, 644, 644])
  })

  it('1쪽의 항목 번호와 이름을 하나도 빠뜨리지 않는다', () => {
    const text = INTEREST_TEMPLATE_HTML
    ;[
      '[별지 제23호서식(1)]',
      '개정 2026. 5. 22.',
      '(4쪽 중 제1쪽)',
      '이자·배당소득 원천징수영수증',
      '이자·배당소득 지 급 명 세 서',
      '소득자 보관용',
      '발행자 보관용',
      '발행자 보고용',
      '제2쪽, 제3쪽의 작성방법을 읽고 작성하여 주시기 바라며',
      '접수번호',
      '접수일',
      '관리번호',
      '처리기간',
      '즉시',
      '징',
      '수',
      '의무자',
      '① 법 인 명 ( 상 호 )',
      '①-1 영문법인명(상호)',
      '② 대표자(성명)',
      '③ 사업자등록번호',
      '④ 주민(법인) 등록번호',
      '⑤ 소재지 또는 주소',
      '⑥ 성 명 ( 상 호 )',
      '⑦ 주민(사업자)등록번호',
      '⑦-1 비거주자 생년월일',
      '⑧ 소득자구분코드',
      '⑨ 주',
      '⑩ 거주구분',
      '거주자',
      '비거주자',
      '⑪',
      '거주지국',
      '⑪-1',
      '거주지국코드',
      '⑫ 계좌번호',
      '(발행번호)',
      '⑬ 신탁',
      '이익 여부',
      '지&nbsp;&nbsp;&nbsp;&nbsp;급&nbsp;&nbsp;&nbsp;&nbsp;명&nbsp;&nbsp;&nbsp;&nbsp;세',
      '⑭<br>지급일',
      '⑮<br>귀속연월',
      '⑯<br>과세<br>구분',
      '⑰<br>소득<br>의<br>종류',
      '⑱<br>조세<br>특례<br>등',
      '⑲<br>금융<br>상품<br>코드',
      '⑳<br>유가증권<br>표준코드',
      '㉑<br>채권<br>이자<br>구분',
      '㉒<br>지급<br>대상<br>기간',
      '㉓<br>이자율<br>등',
      '㉔<br>지급액<br>(소득금액)',
      '㉕<br>세율<br>(%)',
      '원&nbsp;천&nbsp;징&nbsp;수&nbsp;세&nbsp;액',
      '㉖<br>소득세',
      '㉗<br>법인세',
      '㉘<br>지방<br>소득세',
      '㉙<br>농어촌<br>특별세',
      '㉚<br>계',
      '위의 원천징수세액(수입금액)을 정히 영수(지급)합니다.',
      '징수(보고)의무자',
      '(서명 또는 인)',
      '세무서장',
      '귀하',
      '유&nbsp;&nbsp;의&nbsp;&nbsp;사&nbsp;&nbsp;항',
      '"E, L, H, R, O, B, N"인 경우 종합소득과세표준을 계산할 때 합산하지 않으며',
      '"11∼49"인 경우 이자소득, "51∼99"인 경우 배당소득입니다.',
      '유가증권표준코드란은 유가증권표준코드가 없는 경우',
      '제162조의2제1항제1호가목',
      '210mm×297mm[백상지80g/㎡ 또는 중질지80g/㎡]',
    ].forEach((label) => expect(text).toContain(label))
  })

  it('값 칸마다 항목 번호가 붙은 폼 컴포넌트가 매핑되어 있다', () => {
    const ed = createEditor(INTEREST_TEMPLATE_HTML)
    const names = collectFormNodes(ed.state.doc).map((field) => field.attrs.field)

    ;[
      '원천징수영수증',
      '지급명세서',
      '소득자보관용',
      '발행자보관용',
      '발행자보고용',
      '(1)법인명상호',
      '(1-1)영문법인명상호',
      '(4)주민법인등록번호',
      '(9)주소',
      '(10)거주구분_거주자',
      '(11-1)거주지국코드',
      '(12)계좌번호',
      '(13)신탁이익_부',
      '(14)지급연_1',
      '(15)귀속월_1',
      '(16)과세구분_1',
      '(17)소득의종류_1',
      '(20)유가증권표준코드_1',
      '(24)지급액_1',
      '(26)소득세_1',
      '(30)계_1',
      '(30)계_9',
      '작성일',
    ].forEach((name) => expect(names).toContain(name))

    // 제목·보관용 5 + ①~⑨ 12 + ⑩~⑬ 7 + 지급명세 9줄 × 20칸 + 작성일 1
    expect(names.length).toBe(204)

    // HTML로 다시 직렬화해도 필드·표 종류가 그대로 유지된다
    const again = createEditor(ed.getHTML())
    const reparsed = collectFormNodes(again.state.doc).map((field) => field.attrs.field)
    expect(reparsed).toEqual(names)
    expect(again.getHTML()).toContain('data-variant="ledger"')
  })

  it('미리보기에서 정기예금 이자·배당 원천징수 예시가 그대로 보인다', () => {
    const ed = createEditor(INTEREST_TEMPLATE_HTML)
    const rendered = renderReportHtml(ed.getHTML(), {
      jsonData: INTEREST_DATA,
      fieldValues: INTEREST_FIELD_DEFAULTS,
    })
    expect(rendered).not.toContain('{{')
    expect(rendered).toContain('(주)대한은행')
    expect(rendered).toContain('홍길동')
    expect(rendered).toMatch(/value="1000000"/)
    expect(rendered).toMatch(/value="140000"/)
    expect(rendered).toMatch(/value="14000"/)
    expect(rendered).toMatch(/value="154000"/)
    expect(rendered).toMatch(/value="77000"/)
    expect(rendered).toMatch(/data-pf-check="원천징수영수증"[^>]*checked/)
    expect(rendered).toMatch(/data-pf-check="소득자보관용"[^>]*checked/)
    expect(rendered).toMatch(/data-pf-check="\(10\)거주구분_거주자"[^>]*checked/)
    expect(rendered).toMatch(/data-pf-check="\(13\)신탁이익_부"[^>]*checked/)

    const standalone = buildStandaloneHtml({
      rawHtml: ed.getHTML(),
      jsonData: INTEREST_DATA,
      fieldValues: INTEREST_FIELD_DEFAULTS,
      docClass: 'doc-interest',
    })
    expect(standalone).toContain('<main class="report-page report-content doc-interest">')
    expect(standalone).toContain("table[data-variant='ledger']")
    expect(standalone).toContain('이자·배당소득 원천징수영수증')
    expect(standalone).toContain('(주)대한은행')
  })

  it('템플릿 목록에 국세청 서식으로 등록되고 직인·워터마크 기본값이 있다', () => {
    const tpl = getTemplate('interest-dividend-withholding')
    expect(tpl).toBeTruthy()
    expect(tpl.label).toBe('이자·배당소득 원천징수영수증 (1쪽)')
    expect(tpl.badge).toBe('국세청 서식')
    expect(tpl.cssClass).toBe('doc-interest')
    expect(tpl.meta).toContain('A4 1쪽')
    expect(tpl.overlay).toEqual(INTEREST_OVERLAY)
    expect(tpl.overlay.showStamp).toBe(true)
    expect(tpl.overlay.stamps[0].x).toBeGreaterThan(0)
    expect(tpl.overlay.stamps[0].y).toBeGreaterThan(0)
    expect(normalizeWatermark(tpl.overlay.watermark).mode).toBe('tiled')
    expect(tpl.overlay.watermark.text).toBe('소득자 보관용')
  })

  it('?template=interest-dividend-withholding 으로 열면 목록 없이 그 문서부터 연다', async () => {
    const { root, app } = await mountApp('/?template=interest-dividend-withholding')

    expect(root.querySelector('.report-list')).toBeFalsy()
    const pm = root.querySelector('.ProseMirror')
    expect(pm).toBeTruthy()
    expect(pm.closest('.doc-interest')).toBeTruthy()
    expect(pm.textContent).toContain('이자·배당소득 원천징수영수증')
    expect(pm.textContent).toContain('㉚')
    expect(root.querySelector('.template-select').value).toBe('interest-dividend-withholding')
    expect(window.location.search).toBe('?template=interest-dividend-withholding')

    const rows = Array.from(root.querySelectorAll('.field-value-row'))
    const rowByName = (name) =>
      rows.find((row) => row.querySelector('.field-value-row__name')?.textContent.trim() === name)
    expect(rowByName('(6)성명상호')?.querySelector('.text-input')?.value).toBe('홍길동')

    // 미리보기에서 값이 그대로 채워진다
    const previewBtn = Array.from(root.querySelectorAll('.mode-switch button')).find((b) =>
      b.textContent.includes('미리보기'),
    )
    previewBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    await sleep(40)

    const preview = root.querySelector('.preview-content')
    expect(preview.classList.contains('doc-interest')).toBe(true)
    expect(preview.textContent).toContain('이자·배당소득 원천징수영수증')
    expect(preview.querySelector('input[data-pf-field="(24)지급액_1"]')?.getAttribute('value')).toBe('1000000')
    expect(preview.querySelector('input[data-pf-field="(30)계_2"]')?.getAttribute('value')).toBe('77000')
    expect(preview.textContent).not.toContain('{{')

    app.unmount()
  })
})
