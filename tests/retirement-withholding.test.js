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
  RETIREMENT_TEMPLATE_HTML,
  RETIREMENT_DATA,
  RETIREMENT_FIELD_DEFAULTS,
  RETIREMENT_OVERLAY,
} from '../src/data/retirementWithholdingTemplate'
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

describe('퇴직소득 원천징수영수증 (별지 제24호서식(2)) 서식', () => {
  it('원본 표의 구역 10개를 그대로 갖는다', () => {
    const ed = createEditor(RETIREMENT_TEMPLATE_HTML)
    const html = ed.getHTML()
    const variants = [...html.matchAll(/<table[^>]*data-variant="([^"]+)"/g)].map((m) => m[1])
    expect(variants).toEqual([
      'note',
      'hdr',
      'parties',
      'pay',
      'tenure',
      'base',
      'taxcal',
      'defer',
      'payment',
      'footer',
    ])
    expect((html.match(/<tr/g) || []).length).toBe(50)
    expect(html).toMatch(/<colgroup>/)
  })

  it('표마다 열 구조가 겹치지 않는다 (rowspan/colspan 교차 없음)', () => {
    const ed = createEditor(RETIREMENT_TEMPLATE_HTML)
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
    // 안내 줄 2칸 / 표제부 6칸 / 징수의무자 10칸 / 퇴직급여현황 5칸 / 근속연수 11칸 /
    // 과세표준·세액계산 3칸 / 이연 9칸 / 납부명세 7칸 / 영수 3칸
    expect(widths).toEqual([2, 6, 10, 5, 11, 3, 3, 9, 7, 3])
    expect(rows).toEqual([1, 5, 6, 7, 4, 6, 6, 5, 5, 5])
  })

  it('1쪽의 항목 번호와 이름을 하나도 빠뜨리지 않는다', () => {
    const text = RETIREMENT_TEMPLATE_HTML
    // 머리글 · 표제
    ;['[별지 제24호서식(2)]', '개정 2026. 5. 22.', '(앞쪽)', '퇴직소득원천징수영수증/지급명세서', '소득자 보관용', '발행자 보고용'].forEach(
      (label) => expect(text).toContain(label),
    )
    // 표 오른쪽 분류 칸
    ;['거주구분', '내ㆍ외국인', '종교관련종사자 여부', '거주지국', '거주지국코드', '징수의무자 구분'].forEach((label) =>
      expect(text).toContain(label),
    )
    // 징수의무자 · 소득자 · 귀속연도
    ;[
      '① 사업자등록번호',
      '② 법인명(상호)',
      '③ 대표자(성명)',
      '④ 법인(주민)등록번호',
      '⑤ 소재지(주소)',
      '⑥ 성명',
      '⑦ 주민등록번호',
      '⑧ 주소',
      '⑨ 임원 여부',
      '⑩ 확정급여형 퇴직연금제도 가입일',
      '⑪ 2011.12.31.퇴직금',
      '⑫ 퇴직사유',
      '정년퇴직',
      '정리해고',
      '자발적 퇴직',
      '임원퇴직',
      '중간정산',
      '기 타',
    ].forEach((label) => expect(text).toContain(label))
    // 퇴직급여현황 ⑬~⑱
    ;[
      '⑬ 근무처명',
      '⑭ 사업자등록번호',
      '⑮ 퇴직급여',
      '⑯ 비과세 퇴직급여',
      '⑰ 과세대상 퇴직급여(⑮-⑯)',
      '⑱ 과세이연 여부',
      '중간지급 등',
      '최종',
      '정산',
    ].forEach((label) => expect(text).toContain(label))
    // 근속연수 ⑲~㉗
    ;[
      '⑲ 입사일',
      '⑳ 기산일',
      '㉑ 퇴사일',
      '㉒ 지급일',
      '㉓ 근속월수',
      '㉔ 제외월수',
      '㉕ 가산월수',
      '㉖ 중복월수',
      '㉗ 근속연수',
      '중간지급 근속연수',
      '최종 근속연수',
      '정산 근속연수',
    ].forEach((label) => expect(text).toContain(label))
    // 과세표준 · 세액 계산 ㉘~㊲
    ;[
      '㉘ 퇴직소득(⑰)',
      '㉙ 근속연수공제',
      '㉚ 환산급여[(㉘-㉙)× 12배/정산근속연수]',
      '㉛ 환산급여별공제',
      '㉜ 퇴직소득과세표준(㉚-㉛)',
      '㉝ 환산산출세액(㉜× 세율)',
      '㉞ 퇴직소득 산출세액(㉝× 정산근속연수/12배)',
      '㉟ 세액공제',
      '㊱ 기납부(또는 기과세이연)세액',
      '㊲ 신고대상세액(㉞-㉟-㊱)',
    ].forEach((label) => expect(text).toContain(label))
    // 이연퇴직소득세액 ㊳~㊷
    ;[
      '㊳ 신고대상세액(㊲)',
      '연금계좌 입금명세',
      '연금계좌취급자',
      '사업자등록번호',
      '계좌번호',
      '입금일',
      '㊴ 계좌입금금액',
      '㊵ 퇴직급여(⑰)',
      '㊶ 이연퇴직소득세',
      '㊷ 합   계',
    ].forEach((label) => expect(text).toContain(label))
    // 납부명세 ㊸~㊻
    ;[
      '㊸ 신고대상세액(㊲)',
      '㊹ 이연퇴직소득세(㊶)',
      '㊺ 기납부원천징수세액',
      '㊻ 차감원천징수세액',
      '소득세',
      '지방소득세',
      '농어촌특별세',
      '부표 작성 여부',
    ].forEach((label) => expect(text).toContain(label))
    // 하단 영수 · 서명
    expect(text).toContain('위의 원천징수세액(퇴직소득)을 정히 영수(지급)합니다.')
    expect(text).toContain('징수(보고)의무자')
    expect(text).toContain('(서명 또는 인)')
    expect(text).toContain('세 무 서 장')
    expect(text).toContain('귀하')
  })

  it('값 칸마다 항목 번호가 붙은 폼 컴포넌트가 매핑되어 있다', () => {
    const ed = createEditor(RETIREMENT_TEMPLATE_HTML)
    const names = collectFormNodes(ed.state.doc).map((field) => field.attrs.field)

    ;[
      '관리번호',
      '거주구분',
      '내외국인',
      '종교관련종사자',
      '징수의무자구분',
      '(1)사업자등록번호',
      '(5)소재지',
      '(8)주소',
      '(9)임원여부',
      '(10)퇴직연금가입일',
      '퇴직사유_자발적퇴직',
      '(15)퇴직급여_최종',
      '(17)과세대상퇴직급여_정산',
      '과세이연여부_해당',
      '(19)입사일_최종',
      '(23)근속월수_최종',
      '(27)근속연수_정산',
      '(28)퇴직소득',
      '(32)퇴직소득과세표준',
      '(37)신고대상세액',
      '(38)신고대상세액',
      '(39)계좌입금금액_1',
      '(41)이연퇴직소득세',
      '(43)신고대상세액_지방소득세',
      '(46)차감원천징수세액_소득세',
      '부표작성여부',
      '작성일',
    ].forEach((name) => expect(names).toContain(name))

    expect(names.length).toBe(92)
    expect(new Set(names).size).toBe(names.length)

    // HTML로 다시 직렬화해도 필드·표 종류가 그대로 유지된다
    const again = createEditor(ed.getHTML())
    const reparsed = collectFormNodes(again.state.doc).map((field) => field.attrs.field)
    expect(reparsed).toEqual(names)
    expect(again.getHTML()).toContain('data-variant="tenure"')
  })

  it('미리보기에서 샘플 JSON·폼 값이 채워지고 합계 {{변수}}가 바뀐다', () => {
    const ed = createEditor(RETIREMENT_TEMPLATE_HTML)
    const rendered = renderReportHtml(ed.getHTML(), {
      jsonData: RETIREMENT_DATA,
      fieldValues: RETIREMENT_FIELD_DEFAULTS,
    })
    expect(rendered).not.toContain('{{')
    expect(rendered).toContain('(주)대한테크')
    expect(rendered).toContain('홍길동')
    expect(rendered).toContain('100,000,000') // ㊷ 합계 (변수)
    expect(rendered).toContain('1,993,750') // ㊻ 차감원천징수세액 계 (변수)
    expect(rendered).toMatch(/value="150000000"/)
    expect(rendered).toMatch(/data-pf-check="소득자보관용"[^>]*checked/)
    expect(rendered).toMatch(/data-pf-check="과세이연여부_해당"[^>]*checked/)

    const standalone = buildStandaloneHtml({
      rawHtml: ed.getHTML(),
      jsonData: RETIREMENT_DATA,
      fieldValues: RETIREMENT_FIELD_DEFAULTS,
      docClass: 'doc-retirement',
    })
    expect(standalone).toContain('<main class="report-page report-content doc-retirement">')
    expect(standalone).toContain("table[data-variant='tenure']")
    expect(standalone).toContain('퇴직소득원천징수영수증/지급명세서')
    expect(standalone).toContain('(주)대한테크')
  })

  it('템플릿 목록에 국세청 서식으로 등록되고 직인·워터마크 기본값이 있다', () => {
    const tpl = getTemplate('retirement-withholding')
    expect(tpl).toBeTruthy()
    expect(tpl.label).toBe('퇴직소득 원천징수영수증 (1쪽)')
    expect(tpl.badge).toBe('국세청 서식')
    expect(tpl.cssClass).toBe('doc-retirement')
    expect(tpl.meta).toContain('A4 1쪽')
    expect(tpl.overlay).toEqual(RETIREMENT_OVERLAY)
    expect(tpl.overlay.showStamp).toBe(true)
    expect(tpl.overlay.stamps[0].x).toBeGreaterThan(0)
    expect(tpl.overlay.stamps[0].y).toBeGreaterThan(0)
    expect(normalizeWatermark(tpl.overlay.watermark).mode).toBe('tiled')
  })

  it('?template=retirement-withholding 으로 열면 목록 없이 그 문서부터 연다', async () => {
    const { root, app } = await mountApp('/?template=retirement-withholding')

    expect(root.querySelector('.report-list')).toBeFalsy()
    const pm = root.querySelector('.ProseMirror')
    expect(pm).toBeTruthy()
    expect(pm.closest('.doc-retirement')).toBeTruthy()
    expect(pm.textContent).toContain('퇴직소득원천징수영수증/지급명세서')
    expect(pm.textContent).toContain('㊻ 차감원천징수세액')
    expect(root.querySelector('.template-select').value).toBe('retirement-withholding')
    expect(window.location.search).toBe('?template=retirement-withholding')

    expect(root.querySelector('.json-editor').value).toContain('차감원천징수세액계')
    const rows = Array.from(root.querySelectorAll('.field-value-row'))
    const rowByName = (name) =>
      rows.find((row) => row.querySelector('.field-value-row__name')?.textContent.trim() === name)
    expect(rowByName('관리번호')?.querySelector('.text-input')?.value).toBe('2026-0001')
    expect(rowByName('(6)성명')?.querySelector('.text-input')?.value).toBe('홍길동')

    // 미리보기 · 작성 모드에서 값이 그대로 채워진다
    const previewBtn = Array.from(root.querySelectorAll('.mode-switch button')).find((b) =>
      b.textContent.includes('미리보기'),
    )
    previewBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    await sleep(40)

    const preview = root.querySelector('.preview-content')
    expect(preview.classList.contains('doc-retirement')).toBe(true)
    expect(preview.textContent).toContain('퇴직소득원천징수영수증/지급명세서')
    expect(preview.querySelector('input[data-pf-field="(17)과세대상퇴직급여_정산"]')?.getAttribute('value')).toBe(
      '150000000',
    )
    expect(preview.textContent).toContain('1,993,750')
    expect(preview.textContent).not.toContain('{{')

    app.unmount()
  })
})
