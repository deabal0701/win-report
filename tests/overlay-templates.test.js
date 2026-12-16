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
import { TEMPLATES, getTemplate } from '../src/data/templates'
import { renderReportHtml, buildStandaloneHtml, parseJsonData } from '../src/utils/reportHtml'
import {
  createStamp,
  normalizeWatermark,
  buildStampLayerHtml,
  buildWatermarkLayerHtml,
  buildOverlayLayersHtml,
  OVERLAY_BOX,
  WATERMARK_TILES,
} from '../src/utils/overlay'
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

const COMPLEX_IDS = ['purchase-order', 'expense-approval', 'employment-contract', 'inspection-report']

/** 표마다 열 수·줄 수·겹침을 계산합니다. (rowspan/colspan 이 교차하면 overlaps 에 찍힘) */
function tableShape(ed) {
  const tables = []
  ed.state.doc.forEach((table) => {
    if (table.type.name !== 'table') return
    const taken = new Set()
    const overlaps = []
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
            if (taken.has(key)) overlaps.push(key)
            taken.add(key)
          }
        }
        col += colspan
      })
      ncols = Math.max(ncols, col)
    })
    tables.push({ variant: table.attrs.variant, ncols, rows, overlaps })
  })
  return tables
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

const styleValue = (el, prop) => {
  const match = (el.getAttribute('style') || '').match(new RegExp(`${prop}:\\s*([-\\d.]+)`))
  return match ? Number.parseFloat(match[1]) : null
}

/* ============================== 복합 서식 4종 ============================== */

describe('복합 실무 서식 4종', () => {
  it('모두 리포트 목록에 있고, 편집기에서 표가 겹치지 않고 열린다', () => {
    const expected = {
      'purchase-order': ['parties', 'items', 'note', 'sign'],
      'expense-approval': ['approval', 'info', 'budget', 'spend', 'proof', 'pay'],
      'employment-contract': ['parties', 'terms', 'wage', 'insurance', 'sign'],
      'inspection-report': ['overview', 'matrix', 'issue', 'summary', 'sign'],
    }
    const expectedRows = {
      'purchase-order': [9, 7, 1, 3],
      'expense-approval': [3, 4, 2, 6, 2, 3],
      'employment-contract': [5, 6, 7, 2, 2],
      'inspection-report': [3, 6, 4, 4, 3],
    }
    const expectedCols = {
      'purchase-order': [4, 9, 1, 4],
      'expense-approval': [6, 4, 5, 5, 5, 4],
      'employment-contract': [4, 2, 4, 4, 2],
      'inspection-report': [4, 6, 6, 2, 4],
    }

    COMPLEX_IDS.forEach((id) => {
      const tpl = getTemplate(id)
      expect(tpl).toBeTruthy()
      const ed = createEditor(tpl.html)
      const tables = tableShape(ed)

      expect(tables.map((t) => t.variant)).toEqual(expected[id])
      expect(tables.map((t) => t.rows)).toEqual(expectedRows[id])
      expect(tables.map((t) => t.ncols)).toEqual(expectedCols[id])
      // colspan · rowspan 이 겹치는 칸이 하나도 없다
      tables.forEach((t) => expect(t.overlaps).toEqual([]))

      // 본문 폭은 A4 한 장(674px) 그대로
      expect(ed.getHTML()).toContain('width: 674px')
      editor.destroy()
      editor = null
    })
  })

  it('본문의 {{변수}}·폼 필드가 샘플 JSON·기본값과 맞물린다', () => {
    TEMPLATES.forEach((tpl) => {
      const data = parseJsonData(tpl.dataText)
      expect(data.ok).toBe(true)
      expect(data.value).toEqual(tpl.data)

      const variables = [...tpl.html.matchAll(/\{\{\s*([^{}]+?)\s*\}\}/g)].map((m) => m[1].trim())
      variables.forEach((key) => {
        expect(Object.prototype.hasOwnProperty.call(tpl.data, key)).toBe(true)
      })

      const fieldNames = [...tpl.html.matchAll(/data-pf-field="([^"]+)"/g)].map((m) => m[1])
      expect([...new Set(fieldNames)].length).toBe(fieldNames.length)
      expect(Object.keys(tpl.fieldDefaults).sort()).toEqual([...new Set(fieldNames)].sort())
    })
  })

  it('편집기에서 폼 컴포넌트가 모두 살아 있고 미리보기 값이 채워진다', () => {
    COMPLEX_IDS.forEach((id) => {
      const tpl = getTemplate(id)
      const ed = createEditor(tpl.html)
      const names = collectFormNodes(ed.state.doc).map((field) => field.attrs.field)
      expect(names.length).toBe(Object.keys(tpl.fieldDefaults).length)

      const rendered = renderReportHtml(ed.getHTML(), {
        jsonData: tpl.data,
        fieldValues: tpl.fieldDefaults,
      })
      expect(rendered).not.toContain('{{')
      expect(rendered).toContain('data-pf-node="formText"')

      editor.destroy()
      editor = null
    })
  })

  it('서식마다 직인·워터마크 기본값이 A4 본문 상자 안의 좌표로 준비돼 있다', () => {
    COMPLEX_IDS.forEach((id) => {
      const preset = getTemplate(id).overlay
      expect(preset.showStamp).toBe(true)
      expect(preset.showWatermark).toBe(true)
      preset.stamps.forEach((stamp) => {
        expect(stamp.x).toBeGreaterThanOrEqual(0)
        expect(stamp.x).toBeLessThanOrEqual(100)
        expect(stamp.y).toBeGreaterThanOrEqual(0)
        expect(stamp.y).toBeLessThanOrEqual(100)
      })
      const wm = normalizeWatermark(preset.watermark)
      expect(wm.text.trim().length).toBeGreaterThan(0)
      expect(['single', 'tiled']).toContain(wm.mode)
    })
    expect(OVERLAY_BOX).toEqual({ width: 180, height: 267 })
  })
})

/* ============================ 도장·워터마크 레이어 ============================ */

describe('도장 · 워터마크 레이어', () => {
  it('도장은 위치·크기·투명도·회전을 인라인 스타일로 갖고, 편집 모드에서만 손잡이가 붙는다', () => {
    const stamp = createStamp({ seal: 'corporate', x: 64, y: 80, size: 42, opacity: 0.9, rotation: -8 })

    const plain = buildStampLayerHtml({ showStamp: true, stamps: [stamp] }, { editable: false })
    expect(plain).toContain('doc-stamp')
    expect(plain).toContain('data-stamp-id="' + stamp.id + '"')
    expect(plain).toContain('left: 64%')
    expect(plain).toContain('top: 80%')
    expect(plain).toContain('width: 42mm')
    expect(plain).toContain('opacity: 0.9')
    expect(plain).toContain('rotate(-8deg)')
    expect(plain).toContain('<svg')
    expect(plain).not.toContain('doc-stamp__handle')
    expect(plain).not.toContain('is-selected')

    const editing = buildStampLayerHtml({ showStamp: true, stamps: [stamp] }, { editable: true, selectedId: stamp.id })
    expect(editing).toContain('doc-stamp__handle')
    expect(editing).toContain('is-selected')

    // 끄면 아무것도 그리지 않는다
    expect(buildStampLayerHtml({ showStamp: false, stamps: [stamp] })).toBe('')
  })

  it('워터마크는 중앙 1개 / 대각선 바둑판 18개로 그려지고 색·투명도를 따른다', () => {
    const single = buildWatermarkLayerHtml({
      text: '검수용',
      mode: 'single',
      size: 120,
      opacity: 0.12,
      rotation: -24,
      color: '#0f766e',
    })
    expect(single).toContain('doc-watermark--single')
    expect(single).toContain('검수용')
    expect(single).toContain('font-size: 120px')
    expect(single).toContain('#0f766e')
    expect((single.match(/doc-watermark__text/g) || []).length).toBe(1)

    const tiled = buildWatermarkLayerHtml({
      text: '대외비',
      mode: 'tiled',
      size: 54,
      opacity: 0.1,
      rotation: -30,
      color: '#b91c1c',
    })
    expect(tiled).toContain('doc-watermark--tiled')
    expect((tiled.match(/doc-watermark__text/g) || []).length).toBe(WATERMARK_TILES)
    expect(tiled).toContain('rotate(-30deg)')

    // 빈 문구는 레이어를 만들지 않는다
    expect(buildWatermarkLayerHtml({ text: '   ' })).toBe('')
  })

  it('독립 실행형 HTML 에 도장·워터마크·인쇄 색상 보정이 함께 들어간다', () => {
    const tpl = getTemplate('expense-approval')
    const ed = createEditor(tpl.html)
    const overlay = {
      showStamp: true,
      showWatermark: true,
      stamps: tpl.overlay.stamps.map((s) => createStamp(s)),
      watermark: normalizeWatermark(tpl.overlay.watermark),
    }

    const standalone = buildStandaloneHtml({
      rawHtml: ed.getHTML(),
      jsonData: tpl.data,
      fieldValues: tpl.fieldDefaults,
      docClass: tpl.cssClass,
      overlay,
    })

    expect(standalone).toContain('<main class="report-page report-content doc-form doc-expense">')
    expect(standalone).toContain('doc-stamp-layer')
    expect(standalone).toContain('doc-stamp__svg')
    expect(standalone).toContain('doc-watermark-layer')
    expect(standalone).toContain('doc-watermark--tiled')
    expect(standalone).toContain('대외비')
    expect(standalone).toContain('print-color-adjust: exact')
    expect(standalone).toContain('.doc-stamp')
    expect(standalone).toContain('--doc-inset')
    // 레이어는 본문 뒤에 붙는다 (본문 → 워터마크 → 도장)
    const mainStart = standalone.indexOf('<main')
    const bodyText = standalone.indexOf('예산 대비 집행', mainStart)
    const wmIndex = standalone.indexOf('doc-watermark-layer', mainStart)
    const stampIndex = standalone.indexOf('doc-stamp-layer', mainStart)
    expect(bodyText).toBeGreaterThan(-1)
    expect(wmIndex).toBeGreaterThan(bodyText)
    expect(stampIndex).toBeGreaterThan(wmIndex)

    // 레이어를 넘기지 않으면 예전과 똑같이 본문만 나간다
    const plain = buildStandaloneHtml({ rawHtml: ed.getHTML(), jsonData: tpl.data, fieldValues: tpl.fieldDefaults })
    expect(plain).not.toContain('<div class="doc-stamp-layer">')
    expect(plain).not.toContain('<div class="doc-watermark-layer">')

    editor.destroy()
    editor = null
  })
})

/* ================================= 앱 화면 ================================= */

describe('편집 화면의 도장 · 워터마크', () => {
  it('지출결의서를 열면 결재선 5단과 함께 직인·대외비 워터마크가 바로 겹쳐 보인다', async () => {
    const { root, app } = await mountApp('/?template=expense-approval')

    const pm = root.querySelector('.ProseMirror')
    expect(pm).toBeTruthy()
    expect(pm.closest('.doc-expense')).toBeTruthy()
    // 다단 결재선
    expect(pm.textContent).toContain('결재')
    expect(pm.textContent).toContain('대표이사')
    expect(pm.textContent).toContain('예산 대비 집행 현황')

    // 편집 모드 — 도장(손잡이 포함) + 워터마크
    const stamp = root.querySelector('.a4-sheet .doc-stamp-layer .doc-stamp')
    expect(stamp).toBeTruthy()
    expect(root.querySelector('.a4-sheet .doc-stamp__handle')).toBeTruthy()
    expect(stamp.getAttribute('style')).toContain('rotate(-8deg)')
    const watermark = root.querySelector('.a4-sheet .doc-watermark-layer .doc-watermark--tiled')
    expect(watermark).toBeTruthy()
    expect(watermark.textContent).toContain('대외비')

    // 인쇄용 문서에도 같은 레이어가 들어간다
    const printDoc = root.querySelector('.print-only')
    expect(printDoc.querySelector('.doc-stamp')).toBeTruthy()
    expect(printDoc.querySelector('.doc-watermark--tiled')).toBeTruthy()
    expect(printDoc.querySelector('.doc-stamp__handle')).toBeFalsy()

    // 미리보기 · 작성 모드 — 도장은 남고 손잡이·테두리만 사라진다
    const previewBtn = Array.from(root.querySelectorAll('.mode-switch button')).find((b) =>
      b.textContent.includes('미리보기'),
    )
    previewBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    await sleep(40)
    await nextTick()

    const preview = root.querySelector('.preview-content')
    expect(preview).toBeTruthy()
    const previewStamp = root.querySelector('.a4-sheet .doc-stamp-layer .doc-stamp')
    expect(previewStamp).toBeTruthy()
    expect(root.querySelector('.a4-sheet .doc-stamp__handle')).toBeFalsy()
    expect(root.querySelector('.a4-sheet .doc-stamp-layer').classList.contains('is-editable')).toBe(false)
    expect(root.querySelector('.a4-sheet .doc-watermark-layer .doc-watermark--tiled')).toBeTruthy()

    // 미리보기의 입력값은 인쇄용 문서에 반영된다 (기존 기능 유지)
    const reason = preview.querySelector('input[data-pf-field="지출사유"]')
    expect(reason).toBeTruthy()
    reason.value = '수정된 지출사유'
    reason.dispatchEvent(new Event('input', { bubbles: true }))
    await nextTick()
    expect(root.querySelector('.print-only').innerHTML).toContain('수정된 지출사유')

    app.unmount()
  })

  it('도장을 끌어 옮기면 좌표가 바뀌고, 패널에서 크기·투명도·위치를 조절한다', async () => {
    const { root, app } = await mountApp('/?template=expense-approval')
    await nextTick()

    const before = root.querySelector('.a4-sheet .doc-stamp')
    const startX = styleValue(before, 'left')
    expect(startX).toBeGreaterThan(0)

    // 끌어 옮기기 (jsdom 은 크기를 0으로 주므로 680×1009 상자로 계산)
    before.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, cancelable: true, clientX: 300, clientY: 700 }))
    window.dispatchEvent(new MouseEvent('pointermove', { clientX: 232, clientY: 700 }))
    window.dispatchEvent(new MouseEvent('pointerup', { clientX: 232, clientY: 700 }))
    await nextTick()
    await sleep(20)
    await nextTick()

    const after = root.querySelector('.a4-sheet .doc-stamp')
    const movedX = styleValue(after, 'left')
    expect(movedX).toBeLessThan(startX)
    expect(after.classList.contains('is-selected')).toBe(true)

    // 오른쪽 패널 → 도장 · 워터마크 탭
    const tabs = Array.from(root.querySelectorAll('.panel-tabs button'))
    expect(tabs.length).toBe(2)
    tabs[1].dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()

    const panel = root.querySelector('.overlay-panel')
    expect(panel).toBeTruthy()
    expect(panel.querySelector('.panel-title').textContent).toContain('도장')
    expect(panel.textContent).toContain('배경 워터마크')
    expect(panel.textContent).toContain('원본 위치로')

    // 크기 슬라이더
    const range = panel.querySelector('input[type="range"]')
    range.value = '60'
    range.dispatchEvent(new Event('input', { bubbles: true }))
    await nextTick()
    expect(root.querySelector('.a4-sheet .doc-stamp').getAttribute('style')).toContain('width: 60mm')

    // 도장 표시 끄기
    const stampToggle = panel.querySelector('.toggle-row input[type="checkbox"]')
    stampToggle.checked = false
    stampToggle.dispatchEvent(new Event('change', { bubbles: true }))
    await nextTick()
    expect(root.querySelector('.a4-sheet .doc-stamp')).toBeFalsy()
    expect(root.querySelector('.a4-sheet .doc-watermark--tiled')).toBeTruthy()

    // 워터마크 끄기
    const toggles = panel.querySelectorAll('.toggle-row input[type="checkbox"]')
    toggles[1].checked = false
    toggles[1].dispatchEvent(new Event('change', { bubbles: true }))
    await nextTick()
    expect(root.querySelector('.a4-sheet .doc-watermark')).toBeFalsy()

    // 다시 켜고 도장 추가 → 두 개
    stampToggle.checked = true
    stampToggle.dispatchEvent(new Event('change', { bubbles: true }))
    toggles[1].checked = true
    toggles[1].dispatchEvent(new Event('change', { bubbles: true }))
    await nextTick()
    const addBtn = Array.from(panel.querySelectorAll('button')).find((b) => b.textContent.includes('도장 추가'))
    addBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    expect(root.querySelectorAll('.a4-sheet .doc-stamp').length).toBe(2)

    app.unmount()
  })

  it('템플릿을 바꾸면 도장·워터마크도 그 서식의 기본값으로 함께 바뀐다', async () => {
    const { root, app } = await mountApp('/?template=inspection-report')
    expect(root.querySelector('.a4-sheet .doc-stamp')).toBeTruthy()
    expect(root.querySelector('.a4-sheet .doc-watermark--single').textContent).toContain('검수용')

    const select = root.querySelector('.template-select')
    select.value = 'quote'
    select.dispatchEvent(new Event('change', { bubbles: true }))
    await nextTick()
    await sleep(80)
    await nextTick()

    expect(root.querySelector('.ProseMirror').textContent).toContain('견 적 서')
    expect(root.querySelector('.a4-sheet .doc-stamp')).toBeFalsy()
    expect(root.querySelector('.a4-sheet .doc-watermark')).toBeFalsy()

    // 다시 복합 서식으로 돌아오면 기본 직인·워터마크가 되살아난다
    select.value = 'employment-contract'
    select.dispatchEvent(new Event('change', { bubbles: true }))
    await nextTick()
    await sleep(80)
    await nextTick()

    expect(root.querySelector('.a4-sheet .doc-stamp__svg')).toBeTruthy()
    expect(root.querySelector('.a4-sheet .doc-watermark--tiled').textContent).toContain('사본 (COPY)')

    app.unmount()
  })
})
