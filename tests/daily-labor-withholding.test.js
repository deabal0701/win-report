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
  DAILY_TEMPLATE_HTML,
  DAILY_DATA,
  DAILY_FIELD_DEFAULTS,
  DAILY_OVERLAY,
} from '../src/data/dailyLaborWithholdingTemplate'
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

describe('일용근로소득 지급명세서 (별지 제24호서식(3)) 서식', () => {
  it('공식 서식의 구역 8개와 근무내역 16줄을 그대로 갖는다', () => {
    const ed = createEditor(DAILY_TEMPLATE_HTML)
    const html = ed.getHTML()
    const variants = [...html.matchAll(/<table[^>]*data-variant="([^"]+)"/g)].map((m) => m[1])
    expect(variants).toEqual(['note', 'head', 'parties', 'period', 'ledger', 'footer', 'caution', 'spec'])
    expect((html.match(/<tr/g) || []).length).toBe(35)
    expect(html).toMatch(/<colgroup>/)
  })

  it('표마다 열 구조가 겹치지 않고, 열 폭의 합이 본문 폭 644px 이다', () => {
    const ed = createEditor(DAILY_TEMPLATE_HTML)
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
    // 서식 번호 2칸 / 제목+외국인 2칸 / 의무자·소득자 5칸 / 귀속연도·지급월 4칸 / 근무내역 7칸 / 영수 4칸 / 안내 1칸 / 규격 1칸
    expect(widths).toEqual([2, 2, 5, 4, 7, 4, 1, 1])
    expect(rows).toEqual([1, 4, 5, 1, 18, 4, 1, 1])
    expect(columnTotals).toEqual([644, 644, 644, 644, 644, 644, 644, 644])
  })

  it('1쪽의 항목 번호와 이름을 하나도 빠뜨리지 않는다', () => {
    const text = DAILY_TEMPLATE_HTML
    ;[
      '[별지 제24호서식(3)]',
      '개정 2023. 3. 20.',
      '(3쪽 중 제1쪽)',
      '일용근로소득 지급명세서(원천징수영수증)',
      '소득자 보관용',
      '지급자 보관용',
      '외국인 여부',
      '(외국인여부)예',
      '(외국인여부)아니오',
      '원천징수',
      '의무자',
      '(지급자)',
      '① 상 호',
      '(법인명)',
      '② 성 명',
      '(대표자)',
      '③ 사업자등록번호',
      '④ 주민등록번호',
      '(법인등록번호)',
      '⑤ 소재지',
      '(주&nbsp;소)',
      '⑥ 전화번호',
      '소득자',
      '⑦ 성&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;명',
      '⑧ 주민등록번호',
      '⑨ 주&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;소',
      '⑩ 전화번호',
      '⑪&nbsp;귀속연도',
      '⑫&nbsp;지급월',
      '(해당 월에 “○”)',
      '(12)지급월_1',
      '(12)지급월_6',
      '(12)지급월_7',
      '(12)지급월_12',
      '귀&nbsp;&nbsp;&nbsp;&nbsp;속',
      '⑬<br>근무월',
      '⑭<br>근무일수',
      '⑮<br>최종근무일',
      '⑯ 과세소득',
      '⑰ 비과세소득',
      '원&nbsp;천&nbsp;징&nbsp;수&nbsp;세&nbsp;액',
      '⑱ 소득세',
      '⑲ 지방소득세',
      '위의 일용근로소득(원천징수세액)을 지급(영수)합니다.',
      '징수의무자(지급자)',
      '(서명 또는 인)',
      '※ 서식작성에 관한 설명은 제2~3쪽의 작성방법을 참고하시기 바랍니다.',
      '210mm×297mm[백상지80g/㎡ 또는 중질지80g/㎡]',
    ].forEach((label) => expect(text).toContain(label))
  })

  it('값 칸마다 항목 번호가 붙은 폼 컴포넌트가 매핑되어 있다', () => {
    const ed = createEditor(DAILY_TEMPLATE_HTML)
    const names = collectFormNodes(ed.state.doc).map((field) => field.attrs.field)

    ;[
      '소득자보관용',
      '지급자보관용',
      '(외국인여부)예',
      '(외국인여부)아니오',
      '(1)상호',
      '(2)성명',
      '(3)사업자등록번호',
      '(4)주민등록번호',
      '(5)소재지',
      '(6)전화번호',
      '(7)성명',
      '(8)주민등록번호',
      '(9)주소',
      '(10)전화번호',
      '(11)귀속연도',
      '(12)지급월_1',
      '(12)지급월_12',
      '(13)근무월_1',
      '(14)근무일수_1',
      '(15)최종근무일_1',
      '(16)과세소득_1',
      '(17)비과세소득_1',
      '(18)소득세_1',
      '(19)지방소득세_1',
      '(13)근무월_16',
      '(19)지방소득세_16',
      '작성일',
    ].forEach((name) => expect(names).toContain(name))

    // 제목·보관용 2 + 외국인 2 + ①~⑩ 10 + ⑪ 1 + ⑫ 12 + 근무내역 16줄 × 7칸 + 작성일 1
    expect(names.length).toBe(140)
    expect(new Set(names).size).toBe(140)

    // HTML로 다시 직렬화해도 필드·표 종류가 그대로 유지된다
    const again = createEditor(ed.getHTML())
    const reparsed = collectFormNodes(again.state.doc).map((field) => field.attrs.field)
    expect(reparsed).toEqual(names)
    expect(again.getHTML()).toContain('data-variant="ledger"')
  })

  it('미리보기에서 일당 20만원 일용근로 예시가 그대로 보인다', () => {
    const ed = createEditor(DAILY_TEMPLATE_HTML)
    const rendered = renderReportHtml(ed.getHTML(), {
      jsonData: DAILY_DATA,
      fieldValues: DAILY_FIELD_DEFAULTS,
    })
    expect(rendered).not.toContain('{{')
    expect(rendered).toContain('(주)대한건설')
    expect(rendered).toContain('홍길동')
    expect(rendered).toMatch(/value="2026"/)
    expect(rendered).toMatch(/value="2000000"/)
    expect(rendered).toMatch(/value="13500"/)
    expect(rendered).toMatch(/value="1350"/)
    expect(rendered).toMatch(/value="12960"/)
    expect(rendered).toMatch(/data-pf-check="소득자보관용"[^>]*checked/)
    expect(rendered).not.toMatch(/data-pf-check="지급자보관용"[^>]*checked/)
    expect(rendered).toMatch(/data-pf-check="\(외국인여부\)아니오"[^>]*checked/)
    expect(rendered).toMatch(/data-pf-check="\(12\)지급월_12"[^>]*checked/)
    expect(rendered).not.toMatch(/data-pf-check="\(12\)지급월_11"[^>]*checked/)

    const standalone = buildStandaloneHtml({
      rawHtml: ed.getHTML(),
      jsonData: DAILY_DATA,
      fieldValues: DAILY_FIELD_DEFAULTS,
      docClass: 'doc-daily',
    })
    expect(standalone).toContain('<main class="report-page report-content doc-daily">')
    expect(standalone).toContain("table[data-variant='ledger']")
    expect(standalone).toContain('일용근로소득 지급명세서(원천징수영수증)')
    expect(standalone).toContain('(주)대한건설')
  })

  it('템플릿 목록에 국세청 서식으로 등록되고 직인·워터마크 기본값이 있다', () => {
    const tpl = getTemplate('daily-labor-withholding')
    expect(tpl).toBeTruthy()
    expect(tpl.label).toBe('일용근로소득 지급명세서 (1쪽)')
    expect(tpl.badge).toBe('국세청 서식')
    expect(tpl.cssClass).toBe('doc-daily')
    expect(tpl.meta).toContain('A4 1쪽')
    expect(tpl.overlay).toEqual(DAILY_OVERLAY)
    expect(tpl.overlay.showStamp).toBe(true)
    expect(tpl.overlay.stamps[0].x).toBeGreaterThan(0)
    expect(tpl.overlay.stamps[0].y).toBeGreaterThan(0)
    expect(normalizeWatermark(tpl.overlay.watermark).mode).toBe('tiled')
    expect(tpl.overlay.watermark.text).toBe('소득자 보관용')

    // 폼 기본값은 본문의 필드 이름과 정확히 일치한다
    const fieldNames = [...DAILY_TEMPLATE_HTML.matchAll(/data-pf-field="([^"]+)"/g)].map((m) => m[1])
    expect(Object.keys(DAILY_FIELD_DEFAULTS).sort()).toEqual([...new Set(fieldNames)].sort())
  })

  it('?template=daily-labor-withholding 으로 열면 목록 없이 그 문서부터 연다', async () => {
    const { root, app } = await mountApp('/?template=daily-labor-withholding')

    expect(root.querySelector('.report-list')).toBeFalsy()
    const pm = root.querySelector('.ProseMirror')
    expect(pm).toBeTruthy()
    expect(pm.closest('.doc-daily')).toBeTruthy()
    expect(pm.textContent).toContain('일용근로소득 지급명세서(원천징수영수증)')
    expect(pm.textContent).toContain('⑲')
    expect(root.querySelector('.template-select').value).toBe('daily-labor-withholding')
    expect(window.location.search).toBe('?template=daily-labor-withholding')

    const rows = Array.from(root.querySelectorAll('.field-value-row'))
    const rowByName = (name) =>
      rows.find((row) => row.querySelector('.field-value-row__name')?.textContent.trim() === name)
    expect(rowByName('(7)성명')?.querySelector('.text-input')?.value).toBe('홍길동')

    // 미리보기에서 값이 그대로 채워진다
    const previewBtn = Array.from(root.querySelectorAll('.mode-switch button')).find((b) =>
      b.textContent.includes('미리보기'),
    )
    previewBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    await sleep(40)

    const preview = root.querySelector('.preview-content')
    expect(preview.classList.contains('doc-daily')).toBe(true)
    expect(preview.textContent).toContain('일용근로소득 지급명세서(원천징수영수증)')
    expect(preview.querySelector('input[data-pf-field="(16)과세소득_1"]')?.getAttribute('value')).toBe('2000000')
    expect(preview.querySelector('input[data-pf-field="(18)소득세_2"]')?.getAttribute('value')).toBe('12960')
    expect(preview.textContent).not.toContain('{{')

    app.unmount()
  })
})
