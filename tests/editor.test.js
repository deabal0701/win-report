// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest'
import { Editor } from '@tiptap/core'
import { NodeSelection } from '@tiptap/pm/state'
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
import { SAMPLE_TEMPLATE_HTML, SAMPLE_DATA, SAMPLE_DATA_TEXT } from '../src/data/sampleTemplate'
import { renderReportHtml, buildStandaloneHtml, parseJsonData } from '../src/utils/reportHtml'
import { placeFormNode, findValidInlinePos } from '../src/utils/editorComponents'

let editor = null

function createEditor(content = SAMPLE_TEMPLATE_HTML) {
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

describe('샘플 템플릿', () => {
  it('표 색상·테두리 스타일·정렬·{{변수}}를 그대로 파싱한다', () => {
    const ed = createEditor()
    const html = ed.getHTML()
    expect(html).toMatch(/background-color:\s*rgb\(30, 58, 138\)/)
    expect(html).toMatch(/border:\s*1px dashed/)
    expect(html).toMatch(/border:\s*1px dotted/)
    expect(html).toMatch(/border:\s*2px solid/)
    expect(html).toMatch(/text-align:\s*center/)
    expect(html).toContain('{{회사명}}')
    expect(html).toContain('{{합계금액}}')
  })
})

describe('폼 컴포넌트 삽입', () => {
  it('표 셀 안 좌표로 드롭하면 셀 문단 안에 삽입되고 선택된다', () => {
    const ed = createEditor()
    let cellPos = null
    ed.state.doc.descendants((node, pos) => {
      if (node.type.name === 'tableCell' && cellPos === null) cellPos = pos
    })
    ed.view.posAtCoords = () => ({ pos: cellPos + 2, inside: cellPos + 1 })

    const placed = placeFormNode(ed.view, 'formText', { left: 120, top: 240 }, [])
    expect(placed.attrs.field).toBe('텍스트1')
    expect(ed.state.selection).toBeInstanceOf(NodeSelection)
    expect(ed.state.doc.nodeAt(placed.pos).type.name).toBe('formText')

    const $pos = ed.state.doc.resolve(placed.pos)
    let insideTableCell = false
    for (let depth = $pos.depth; depth > 0; depth -= 1) {
      if ($pos.node(depth).type.name === 'tableCell') insideTableCell = true
    }
    expect(insideTableCell).toBe(true)

    const second = placeFormNode(ed.view, 'formText', null, [])
    expect(second.attrs.field).toBe('텍스트2')
  })

  it('문단 밖 좌표는 가장 가까운 문단 안으로 보정한다', () => {
    const ed = createEditor()
    let cellPos = null
    ed.state.doc.descendants((node, pos) => {
      if (node.type.name === 'tableCell' && cellPos === null) cellPos = pos
    })
    const fixed = findValidInlinePos(ed.state.doc, cellPos)
    expect(ed.state.doc.resolve(fixed).parent.type.name).toBe('paragraph')
  })

  it('5종 컴포넌트를 직렬화하고 HTML로 다시 파싱해도 속성이 유지된다', () => {
    const ed = createEditor('<p></p>')
    ed.commands.insertContent({ type: 'formText', attrs: { field: '텍스트1', placeholder: '이름', width: '160px' } })
    ed.commands.insertContent({
      type: 'formSelect',
      attrs: { field: '콤보1', placeholder: '선택하세요', options: ['A', 'B'], width: '150px' },
    })
    ed.commands.insertContent({ type: 'formCheckbox', attrs: { field: '동의1', label: '동의합니다' } })
    ed.commands.insertContent({ type: 'formNumber', attrs: { field: '숫자1', placeholder: '0', width: '110px' } })
    ed.commands.insertContent({ type: 'formDate', attrs: { field: '날짜1', width: '150px' } })

    const html = ed.getHTML()
    expect(html).toContain('data-pf-node="formText"')
    expect(html).toContain('<option value="A">A</option>')
    expect(html).toContain('data-pf-check="동의1"')
    expect(html).toContain('type="number"')
    expect(html).toContain('type="date"')

    ed.commands.setContent(html)
    const parsed = []
    ed.state.doc.descendants((node) => {
      if (node.type.name.startsWith('form')) parsed.push(node)
    })
    expect(parsed.map((node) => node.type.name)).toEqual([
      'formText',
      'formSelect',
      'formCheckbox',
      'formNumber',
      'formDate',
    ])
    expect(parsed[1].attrs.options).toEqual(['A', 'B'])
    expect(parsed[0].attrs.placeholder).toBe('이름')
    expect(parsed[2].attrs.label).toBe('동의합니다')
  })
})

describe('표 셀 서식', () => {
  it('선택한 셀에 배경색·테두리 색/굵기/스타일을 적용한다', () => {
    const ed = createEditor()
    let cellPos = null
    ed.state.doc.descendants((node, pos) => {
      if (node.type.name === 'tableCell' && cellPos === null) cellPos = pos
    })
    ed.commands.setTextSelection(cellPos + 2)
    const ok = ed
      .chain()
      .focus()
      .setCellAttribute('backgroundColor', '#ff0000')
      .setCellAttribute('borderStyle', 'dashed')
      .setCellAttribute('borderWidth', '2px')
      .setCellAttribute('borderColor', '#0000ff')
      .run()
    expect(ok).toBe(true)
    const html = ed.getHTML()
    expect(html).toMatch(/background-color:\s*rgb\(255, 0, 0\)/)
    expect(html).toMatch(/border:\s*2px dashed rgb\(0, 0, 255\)/)
  })

  it('표 삽입과 행/열 편집 명령이 동작한다', () => {
    const ed = createEditor('<p></p>')
    expect(ed.commands.insertTable({ rows: 3, cols: 3, withHeaderRow: true })).toBe(true)
    expect(ed.chain().focus().addRowAfter().run()).toBe(true)
    expect(ed.chain().focus().addColumnAfter().run()).toBe(true)
    expect(ed.chain().focus().deleteRow().run()).toBe(true)
    expect(ed.chain().focus().deleteTable().run()).toBe(true)
  })
})

describe('데이터 바인딩 · 내보내기', () => {
  it('{{변수}} 치환과 폼 컴포넌트 값 반영을 함께 처리한다', () => {
    const ed = createEditor('<p>{{회사명}} — {{작성일}}</p><p></p>')
    ed.commands.insertContent({ type: 'formText', attrs: { field: '텍스트1', placeholder: '이름', width: '160px' } })
    ed.commands.insertContent({
      type: 'formSelect',
      attrs: { field: '콤보1', placeholder: '선택하세요', options: ['A', 'B'], width: '150px' },
    })
    ed.commands.insertContent({ type: 'formCheckbox', attrs: { field: '동의1', label: '동의합니다' } })

    const rendered = renderReportHtml(ed.getHTML(), {
      jsonData: SAMPLE_DATA,
      fieldValues: { 텍스트1: '홍길동', 콤보1: 'B', 동의1: true },
    })

    expect(rendered).toContain('(주)대한테크')
    expect(rendered).not.toContain('{{회사명}}')
    expect(rendered).toMatch(/value="홍길동"/)
    expect(rendered).toMatch(/<option value="B" selected/)
    expect(rendered).toMatch(/data-pf-check="동의1"[^>]*checked/)
  })

  it('독립 실행형 HTML에 A4 인쇄 CSS와 치환된 내용이 들어간다', () => {
    const ed = createEditor()
    const standalone = buildStandaloneHtml({
      rawHtml: ed.getHTML(),
      jsonData: SAMPLE_DATA,
      fieldValues: {},
    })
    expect(standalone.startsWith('<!doctype html>')).toBe(true)
    expect(standalone).toContain('@page { size: A4; margin: 15mm; }')
    expect(standalone).toContain('<main class="report-page report-content">')
    expect(standalone).toContain('(주)대한테크')
    expect(standalone).not.toContain('{{회사명}}')
  })

  it('JSON 데이터 형식을 검증한다', () => {
    expect(parseJsonData(SAMPLE_DATA_TEXT).ok).toBe(true)
    expect(parseJsonData('{oops').ok).toBe(false)
    expect(parseJsonData('[1,2]').ok).toBe(false)
  })
})
