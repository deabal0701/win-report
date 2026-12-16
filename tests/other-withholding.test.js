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
  OTHER_TEMPLATE_HTML,
  OTHER_DATA,
  OTHER_FIELD_DEFAULTS,
  OTHER_OVERLAY,
} from '../src/data/otherWithholdingTemplate'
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

describe('거주자의 기타소득 원천징수영수증 (별지 제23호서식(4)) 서식', () => {
  it('공식 서식의 구역 8개와 16줄 지급내역 표를 그대로 갖는다', () => {
    const ed = createEditor(OTHER_TEMPLATE_HTML)
    const html = ed.getHTML()
    const variants = [...html.matchAll(/<table[^>]*data-variant="([^"]+)"/g)].map((m) => m[1])
    expect(variants).toEqual(['note', 'hdr', 'parties', 'codes', 'ledger', 'footer', 'guide', 'spec'])
    expect((html.match(/<tr/g) || []).length).toBe(37)
    expect(html).toMatch(/<colgroup>/)
  })

  it('표마다 열 구조가 겹치지 않는다 (rowspan/colspan 교차 없음)', () => {
    const ed = createEditor(OTHER_TEMPLATE_HTML)
    const widths = []
    const rows = []
    const overlaps = []
    ed.state.doc.forEach((table, tableIndex) => {
      if (table.type.name !== 'table') return
      const taken = new Set()
      let ncols = 0
      let nrows = 0
      table.forEach((row, r) => {
        nrows += 1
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
      rows.push(nrows)
    })
    expect(overlaps).toEqual([])
    // 쪽 정보 2칸 / 표제부 5칸 / 징수의무자·소득자 4칸 / 소득구분코드 2칸 / 지급내역 14칸 / 영수 3칸 / 작성방법 1칸 / 규격 1칸
    expect(widths).toEqual([2, 5, 4, 2, 14, 3, 1, 1])
    expect(rows).toEqual([1, 6, 4, 1, 18, 4, 2, 1])
  })

  it('1쪽의 항목 번호와 이름을 하나도 빠뜨리지 않는다', () => {
    const text = OTHER_TEMPLATE_HTML
    ;[
      '[별지 제23호서식(4)]',
      '개정 2026. 3. 20.',
      '(5쪽 중 제5쪽)',
      '거주자의 기타소득 원천징수영수증',
      '거주자의 기타소득 지급명세서',
      '소득자 보관용',
      '발행자 보관용',
      '귀속',
      '연도',
      '소득자 구분',
      '내·외국인',
      '내국인1',
      '외국인9',
      '① 사 업 자 등 록 번 호',
      '② 법인명 또는 상호',
      '③ 성명',
      '④ 주민(법인) 등록번호',
      '⑤ 소재지 또는 주소',
      '⑥ 성',
      '⑦ 주민(사업자)등록번호',
      '⑧ 주',
      '⑨소득구분코드',
      '해당코드에 √ 표시',
      '비과세 기타소득',
      '분리과세 기타소득',
      '소기업소상공인공제부금 해지 소득',
      '필요경비 없는 기타소득(61, 63, 65, 78 제외)',
      '주식매수선택권 행사이익',
      '서화·골동품 양도소득',
      '직무발명보상금',
      '상금 및 부상',
      '광업권 등',
      '지역권등',
      '주택입주지체상금',
      '원고료등',
      '강연료등',
      '종교인소득',
      '사례금',
      '자문료등',
      '통신판매 대여소득',
      '그 밖에 필요경비 있는 기타소득(64, 68, 69, 71 ~ 77, 79, 80 제외)',
      '⑩ 지',
      '⑪ 귀',
      '⑫',
      '⑬',
      '⑭',
      '⑮',
      '⑯',
      '원 천 징 수 세 액',
      '⑰ 소득세',
      '⑱ 지방소득세',
      '⑲ 농어촌특별세',
      '⑳ 계',
      '위의 원천징수세액(수입금액)을 정히 영수(지급)합니다.',
      '징수(보고)의무자',
      '(서명 또는 인)',
      '귀하',
      '작 성 방 법',
      '주민(법인)등록번호는 소득자 보관용에는 적지 않습니다.',
      '210mm× 297mm(백상지 80g/㎡)',
    ].forEach((label) => expect(text).toContain(label))
  })

  it('값 칸마다 항목 번호가 붙은 폼 컴포넌트가 매핑되어 있다', () => {
    const ed = createEditor(OTHER_TEMPLATE_HTML)
    const names = collectFormNodes(ed.state.doc).map((field) => field.attrs.field)

    ;[
      '귀속연도',
      '원천징수영수증',
      '지급명세서',
      '소득자보관용',
      '발행자보관용',
      '내외국인',
      '(1)사업자등록번호',
      '(4)주민법인등록번호',
      '(5)소재지또는주소',
      '(8)주소',
      '(9)소득구분코드_68',
      '(9)소득구분코드_76',
      '(9)소득구분코드_62',
      '(10)지급연_1',
      '(11)귀속월_1',
      '(12)지급총액_1',
      '(13)비과세소득_1',
      '(14)필요경비_1',
      '(15)소득금액_1',
      '(16)세율_1',
      '(17)소득세_1',
      '(18)지방소득세_1',
      '(19)농어촌특별세_1',
      '(20)계_1',
      '(20)계_16',
      '작성일',
    ].forEach((name) => expect(names).toContain(name))

    expect(names.length).toBe(257)
    expect(new Set(names).size).toBe(names.length)

    // HTML로 다시 직렬화해도 필드·표 종류가 그대로 유지된다
    const again = createEditor(ed.getHTML())
    const reparsed = collectFormNodes(again.state.doc).map((field) => field.attrs.field)
    expect(reparsed).toEqual(names)
    expect(again.getHTML()).toContain('data-variant="ledger"')
  })

  it('미리보기에서 샘플 값이 채워지고 강연료 원천징수 예시가 그대로 보인다', () => {
    const ed = createEditor(OTHER_TEMPLATE_HTML)
    const rendered = renderReportHtml(ed.getHTML(), {
      jsonData: OTHER_DATA,
      fieldValues: OTHER_FIELD_DEFAULTS,
    })
    expect(rendered).not.toContain('{{')
    expect(rendered).toContain('(주)대한테크')
    expect(rendered).toContain('홍길동')
    expect(rendered).toMatch(/value="1000000"/)
    expect(rendered).toMatch(/value="600000"/)
    expect(rendered).toMatch(/value="400000"/)
    expect(rendered).toMatch(/value="88000"/)
    expect(rendered).toMatch(/data-pf-check="원천징수영수증"[^>]*checked/)
    expect(rendered).toMatch(/data-pf-check="소득자보관용"[^>]*checked/)
    expect(rendered).toMatch(/data-pf-check="\(9\)소득구분코드_76"[^>]*checked/)

    const standalone = buildStandaloneHtml({
      rawHtml: ed.getHTML(),
      jsonData: OTHER_DATA,
      fieldValues: OTHER_FIELD_DEFAULTS,
      docClass: 'doc-other',
    })
    expect(standalone).toContain('<main class="report-page report-content doc-other">')
    expect(standalone).toContain("table[data-variant='ledger']")
    expect(standalone).toContain('거주자의 기타소득 원천징수영수증')
    expect(standalone).toContain('(주)대한테크')
  })

  it('템플릿 목록에 국세청 서식으로 등록되고 직인·워터마크 기본값이 있다', () => {
    const tpl = getTemplate('other-withholding')
    expect(tpl).toBeTruthy()
    expect(tpl.label).toBe('거주자의 기타소득 원천징수영수증 (1쪽)')
    expect(tpl.badge).toBe('국세청 서식')
    expect(tpl.cssClass).toBe('doc-other')
    expect(tpl.meta).toContain('A4 1쪽')
    expect(tpl.overlay).toEqual(OTHER_OVERLAY)
    expect(tpl.overlay.showStamp).toBe(true)
    expect(tpl.overlay.stamps[0].x).toBeGreaterThan(0)
    expect(tpl.overlay.stamps[0].y).toBeGreaterThan(0)
    expect(normalizeWatermark(tpl.overlay.watermark).mode).toBe('tiled')
    expect(tpl.overlay.watermark.text).toBe('소득자 보관용')
  })

  it('?template=other-withholding 으로 열면 목록 없이 그 문서부터 연다', async () => {
    const { root, app } = await mountApp('/?template=other-withholding')

    expect(root.querySelector('.report-list')).toBeFalsy()
    const pm = root.querySelector('.ProseMirror')
    expect(pm).toBeTruthy()
    expect(pm.closest('.doc-other')).toBeTruthy()
    expect(pm.textContent).toContain('거주자의 기타소득 원천징수영수증')
    expect(pm.textContent).toContain('⑳ 계')
    expect(root.querySelector('.template-select').value).toBe('other-withholding')
    expect(window.location.search).toBe('?template=other-withholding')

    const rows = Array.from(root.querySelectorAll('.field-value-row'))
    const rowByName = (name) =>
      rows.find((row) => row.querySelector('.field-value-row__name')?.textContent.trim() === name)
    expect(rowByName('귀속연도')?.querySelector('.text-input')?.value).toBe('2026')
    expect(rowByName('(6)성명')?.querySelector('.text-input')?.value).toBe('홍길동')

    // 미리보기에서 값이 그대로 채워진다
    const previewBtn = Array.from(root.querySelectorAll('.mode-switch button')).find((b) =>
      b.textContent.includes('미리보기'),
    )
    previewBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    await sleep(40)

    const preview = root.querySelector('.preview-content')
    expect(preview.classList.contains('doc-other')).toBe(true)
    expect(preview.textContent).toContain('거주자의 기타소득 원천징수영수증')
    expect(preview.querySelector('input[data-pf-field="(12)지급총액_1"]')?.getAttribute('value')).toBe('1000000')
    expect(preview.querySelector('input[data-pf-field="(20)계_2"]')?.getAttribute('value')).toBe('176000')
    expect(preview.textContent).not.toContain('{{')

    app.unmount()
  })
})
