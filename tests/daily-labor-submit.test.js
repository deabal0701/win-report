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
  DAILY_SUBMIT_TEMPLATE_HTML,
  DAILY_SUBMIT_DATA,
  DAILY_SUBMIT_FIELD_DEFAULTS,
  DAILY_SUBMIT_OVERLAY,
} from '../src/data/dailyLaborSubmitTemplate'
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

describe('일용근로소득 지급명세서(지급자제출용) (별지 제24호서식(4)) 서식', () => {
  it('공식 서식의 구역 11개와 소득자 10줄을 그대로 갖는다', () => {
    const ed = createEditor(DAILY_SUBMIT_TEMPLATE_HTML)
    const html = ed.getHTML()
    const variants = [...html.matchAll(/<table[^>]*data-variant="([^"]+)"/g)].map((m) => m[1])
    expect(variants).toEqual([
      'note',
      'head',
      'parties',
      'sect1',
      'period',
      'totals',
      'sect2',
      'people',
      'footer',
      'caution',
      'spec',
    ])
    // 1 + 1 + 3 + 1 + 1 + 3 + 1 + 22(머리 2줄 + 소득자 10명 × 2줄) + 3 + 1 + 1
    expect((html.match(/<tr/g) || []).length).toBe(38)
    expect(html).toMatch(/<colgroup>/)
  })

  it('표마다 열 구조가 겹치지 않고, 열 폭의 합이 본문 폭 644px 이다', () => {
    const ed = createEditor(DAILY_SUBMIT_TEMPLATE_HTML)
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
    // 서식번호 2칸 / 제목 1칸 / 지급자 7칸 / ➊ 1칸 / 귀속연도·지급월 4칸 / 합계 6칸
    // / ➋ 1칸 / 인적사항 11칸 / 제출문 4칸 / 안내 1칸 / 규격 1칸
    expect(widths).toEqual([2, 1, 7, 1, 4, 6, 1, 11, 4, 1, 1])
    expect(rows).toEqual([1, 1, 3, 1, 1, 3, 1, 22, 3, 1, 1])
    expect(columnTotals).toEqual([644, 644, 644, 644, 644, 644, 644, 644, 644, 644, 644])
  })

  it('1쪽의 항목 번호와 이름을 하나도 빠뜨리지 않는다', () => {
    const text = DAILY_SUBMIT_TEMPLATE_HTML
    ;[
      '[별지 제24호서식(4)]',
      '개정 2023. 3. 20.',
      '（4쪽 중 제1쪽)',
      '일용근로소득 지급명세서(지급자제출용)',
      '[일용근로소득 지급명세서(원천징수영수증) 월별 제출집계표]',
      '지<br>급<br>자',
      '① 상&nbsp;&nbsp;호',
      '(법인명)',
      '② 성&nbsp;&nbsp;명',
      '(대표자)',
      '③ 사&nbsp;업&nbsp;자',
      '등록번호',
      '④ 주민(법인)',
      '⑤ 소재지',
      '(주&nbsp;&nbsp;소)',
      '⑥ 전화번호',
      '⑦ 전자우편주소',
      '➊ 월별 원천징수 집계현황',
      '⑧&nbsp;귀속연도',
      '⑨ 지급월',
      '(해당 월에 “○”)',
      '(9)지급월_1',
      '(9)지급월_7',
      '(9)지급월_12',
      '⑩ 일용근로자수',
      '⑪ 제출자료건수',
      '⑫ 과세소득 합계',
      '⑬ 비과세소득 합계',
      '원천징수세액 합계',
      '⑭ 소득세',
      '⑮ 지방소득세',
      '➋ 소득자 인적사항 및 일용근로소득 지급내용',
      '[일용근로소득 지급명세서(원천징수영수증)에 작성한 내용과 동일하게 작성합니다]',
      '⑯<br>번<br>호',
      '⑰ 성명',
      '⑱ 전화번호',
      '⑲<br>외국인<br>여부',
      '(외국인 “○”)',
      '⑳<br>주민등록<br>번호',
      '귀&nbsp;&nbsp;&nbsp;속',
      '㉑<br>근무<br>월',
      '㉒<br>근무<br>일수',
      '㉓<br>최종<br>근무일',
      '㉔ 과세소득',
      '㉕ 비과세소득',
      '㉖ 소득세',
      '㉗ 지방소득세',
      '위와 같이 제출합니다.',
      '징수의무자(지급자)',
      '(서명 또는 인)',
      '※ 서식작성에 관한 설명은 제2~3쪽의 작성방법을 참고하시기 바랍니다.',
      '210mm×297mm[백상지80g/㎡ 또는 중질지80g/㎡]',
    ].forEach((label) => expect(text).toContain(label))

    // 합계 ⑫~⑮는 계산되어 들어가는 {{변수}} 칸이다
    ;['{{과세소득합계}}', '{{비과세소득합계}}', '{{소득세합계}}', '{{지방소득세합계}}'].forEach((variable) =>
      expect(text).toContain(variable),
    )

    // 소득자 번호 1~10이 그대로 적혀 있다
    for (let n = 1; n <= 10; n += 1) {
      expect(text).toMatch(new RegExp(`<td [^>]*><p style="text-align: center">${n}</p></td>`))
    }
  })

  it('값 칸마다 항목 번호가 붙은 폼 컴포넌트가 매핑되어 있다', () => {
    const ed = createEditor(DAILY_SUBMIT_TEMPLATE_HTML)
    const names = collectFormNodes(ed.state.doc).map((field) => field.attrs.field)

    ;[
      '(1)상호',
      '(2)성명',
      '(3)사업자등록번호',
      '(4)주민등록번호',
      '(5)소재지',
      '(6)전화번호',
      '(7)전자우편주소',
      '(8)귀속연도',
      '(9)지급월_1',
      '(9)지급월_12',
      '(10)일용근로자수',
      '(11)제출자료건수',
      '(17)성명_1',
      '(18)전화번호_1',
      '(19)외국인여부_1',
      '(20)주민등록번호_1_앞',
      '(20)주민등록번호_1_뒤',
      '(21)근무월_1',
      '(22)근무일수_1',
      '(23)최종근무일_1',
      '(24)과세소득_1',
      '(25)비과세소득_1',
      '(26)소득세_1',
      '(27)지방소득세_1',
      '(17)성명_10',
      '(20)주민등록번호_10_앞',
      '(27)지방소득세_10',
      '작성일',
    ].forEach((name) => expect(names).toContain(name))

    // 지급자 7 + ⑧ 1 + ⑨ 12 + ⑩·⑪ 2 + 소득자 10명 × 12칸 + 작성일 1
    expect(names.length).toBe(143)
    expect(new Set(names).size).toBe(143)

    // HTML로 다시 직렬화해도 필드·표 종류가 그대로 유지된다
    const again = createEditor(ed.getHTML())
    const reparsed = collectFormNodes(again.state.doc).map((field) => field.attrs.field)
    expect(reparsed).toEqual(names)
    expect(again.getHTML()).toContain('data-variant="people"')
  })

  it('미리보기에서 12월 지급 일용근로자 3명 예시가 그대로 보인다', () => {
    const ed = createEditor(DAILY_SUBMIT_TEMPLATE_HTML)
    const rendered = renderReportHtml(ed.getHTML(), {
      jsonData: DAILY_SUBMIT_DATA,
      fieldValues: DAILY_SUBMIT_FIELD_DEFAULTS,
    })
    expect(rendered).not.toContain('{{')
    expect(rendered).toContain('(주)대한건설')
    expect(rendered).toContain('5,650,000')
    expect(rendered).toContain('39,150')
    expect(rendered).toMatch(/value="2026"/)
    expect(rendered).toMatch(/value="3"/)
    expect(rendered).toMatch(/value="홍길동"/)
    expect(rendered).toMatch(/value="710918"/)
    expect(rendered).toMatch(/value="1\*\*\*\*\*\*"/)
    expect(rendered).toMatch(/value="1600000"/)
    expect(rendered).toMatch(/value="10800"/)
    expect(rendered).toMatch(/value="20250"/)
    expect(rendered).toMatch(/data-pf-check="\(9\)지급월_12"[^>]*checked/)
    expect(rendered).not.toMatch(/data-pf-check="\(9\)지급월_11"[^>]*checked/)
    expect(rendered).not.toMatch(/data-pf-check="\(19\)외국인여부_1"[^>]*checked/)
    expect(rendered).toMatch(/data-pf-check="\(19\)외국인여부_4"/)

    const standalone = buildStandaloneHtml({
      rawHtml: ed.getHTML(),
      jsonData: DAILY_SUBMIT_DATA,
      fieldValues: DAILY_SUBMIT_FIELD_DEFAULTS,
      docClass: 'doc-daily-submit',
    })
    expect(standalone).toContain('<main class="report-page report-content doc-daily-submit">')
    expect(standalone).toContain("table[data-variant='people']")
    expect(standalone).toContain('일용근로소득 지급명세서(지급자제출용)')
    expect(standalone).toContain('(주)대한건설')
  })

  it('템플릿 목록에 국세청 서식으로 등록되고 직인·워터마크 기본값이 있다', () => {
    const tpl = getTemplate('daily-labor-submit')
    expect(tpl).toBeTruthy()
    expect(tpl.label).toBe('일용근로소득 지급명세서 · 지급자제출용 (1쪽)')
    expect(tpl.badge).toBe('국세청 서식')
    expect(tpl.cssClass).toBe('doc-daily-submit')
    expect(tpl.meta).toContain('A4 1쪽')
    expect(tpl.overlay).toEqual(DAILY_SUBMIT_OVERLAY)
    expect(tpl.overlay.showStamp).toBe(true)
    expect(tpl.overlay.stamps[0].x).toBeGreaterThan(0)
    expect(tpl.overlay.stamps[0].y).toBeGreaterThan(0)
    expect(normalizeWatermark(tpl.overlay.watermark).mode).toBe('tiled')
    expect(tpl.overlay.watermark.text).toBe('세무서 제출용')

    // 폼 기본값은 본문의 필드 이름과 정확히 일치한다
    const fieldNames = [...DAILY_SUBMIT_TEMPLATE_HTML.matchAll(/data-pf-field="([^"]+)"/g)].map((m) => m[1])
    expect(Object.keys(DAILY_SUBMIT_FIELD_DEFAULTS).sort()).toEqual([...new Set(fieldNames)].sort())
  })

  it('?template=daily-labor-submit 으로 열면 목록 없이 그 문서부터 연다', async () => {
    const { root, app } = await mountApp('/?template=daily-labor-submit')

    expect(root.querySelector('.report-list')).toBeFalsy()
    const pm = root.querySelector('.ProseMirror')
    expect(pm).toBeTruthy()
    expect(pm.closest('.doc-daily-submit')).toBeTruthy()
    expect(pm.textContent).toContain('일용근로소득 지급명세서(지급자제출용)')
    expect(pm.textContent).toContain('㉗')
    expect(root.querySelector('.template-select').value).toBe('daily-labor-submit')
    expect(window.location.search).toBe('?template=daily-labor-submit')

    const rows = Array.from(root.querySelectorAll('.field-value-row'))
    const rowByName = (name) =>
      rows.find((row) => row.querySelector('.field-value-row__name')?.textContent.trim() === name)
    expect(rowByName('(1)상호')?.querySelector('.text-input')?.value).toBe('(주)대한건설')

    // 미리보기에서 값이 그대로 채워진다
    const previewBtn = Array.from(root.querySelectorAll('.mode-switch button')).find((b) =>
      b.textContent.includes('미리보기'),
    )
    previewBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    await sleep(40)

    const preview = root.querySelector('.preview-content')
    expect(preview.classList.contains('doc-daily-submit')).toBe(true)
    expect(preview.textContent).toContain('일용근로소득 지급명세서(지급자제출용)')
    expect(preview.querySelector('input[data-pf-field="(24)과세소득_1"]')?.getAttribute('value')).toBe('1600000')
    expect(preview.querySelector('input[data-pf-field="(26)소득세_2"]')?.getAttribute('value')).toBe('20250')
    expect(preview.textContent).not.toContain('{{')

    app.unmount()
  })
})
