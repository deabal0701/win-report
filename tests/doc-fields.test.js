// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest'
import { Editor } from '@tiptap/core'
import { createEditorExtensions } from '../src/editor/createEditorExtensions'
import { renderReportHtml } from '../src/utils/reportHtml'

let editor = null

function createEditor(content = '<p></p>') {
  editor = new Editor({ extensions: createEditorExtensions(), content })
  return editor
}

afterEach(() => {
  editor?.destroy()
  editor = null
})

function parseNodes(html) {
  const ed = createEditor(html)
  const found = []
  ed.state.doc.descendants((node) => {
    if (node.type.name.startsWith('form') || node.type.name === 'fixedText') found.push(node)
    return true
  })
  return { ed, found }
}

describe('신규 입력 칸 6종', () => {
  it('서명 · 라디오 · 여러 줄 · 링크 · 첨부파일 · 고정 문구를 직렬화한다', () => {
    const ed = createEditor()
    ed.commands.insertContent({ type: 'formSignature', attrs: { field: '서명1', label: '서명', width: '160px', height: '56px' } })
    ed.commands.insertContent({ type: 'formRadio', attrs: { field: '라디오1', options: ['남성', '여성'] } })
    ed.commands.insertContent({ type: 'formTextarea', attrs: { field: '여러줄1', rows: 3 } })
    ed.commands.insertContent({ type: 'formLink', attrs: { field: '링크1' } })
    ed.commands.insertContent({ type: 'formAttachment', attrs: { field: '첨부파일1' } })
    ed.commands.insertContent({ type: 'fixedText', attrs: { field: '고정문구1', text: '{{회사명}} 대표이사' } })

    const html = ed.getHTML()
    expect(html).toContain('data-pf-node="formSignature"')
    expect(html).toContain('data-pf-node="formRadio"')
    expect(html).toContain('data-pf-options="남성|여성"')
    expect(html).toContain('data-pf-node="formTextarea"')
    expect(html).toContain('data-pf-node="formLink"')
    expect(html).toContain('data-pf-node="formAttachment"')
    expect(html).toContain('data-pf-node="fixedText"')
    expect(html).toContain('{{회사명}} 대표이사')
  })

  it('직렬화한 HTML 을 다시 파싱해도 속성이 남는다', () => {
    const ed = createEditor()
    ed.commands.insertContent({ type: 'formSignature', attrs: { field: '서명1', label: '서명자', width: '150px', height: '50px' } })
    ed.commands.insertContent({ type: 'formRadio', attrs: { field: '라디오1', options: ['A', 'B', 'C'], direction: 'vertical' } })
    ed.commands.insertContent({ type: 'formTextarea', attrs: { field: '여러줄1', placeholder: '비고', rows: 5, width: '300px' } })
    ed.commands.insertContent({ type: 'formLink', attrs: { field: '링크1', placeholder: 'http://' } })
    ed.commands.insertContent({ type: 'formAttachment', attrs: { field: '첨부파일1', accept: '.pdf', maxCount: 3 } })
    ed.commands.insertContent({ type: 'fixedText', attrs: { field: '고정문구1', text: '고정 글자', fontSize: '12pt', bold: true, align: 'center' } })

    const html = ed.getHTML()
    const { found } = parseNodes(html)
    const byType = Object.fromEntries(found.map((node) => [node.type.name, node.attrs]))
    expect(byType.formSignature).toMatchObject({ field: '서명1', label: '서명자', width: '150px', height: '50px' })
    expect(byType.formRadio.options).toEqual(['A', 'B', 'C'])
    expect(byType.formRadio.direction).toBe('vertical')
    expect(byType.formTextarea).toMatchObject({ placeholder: '비고', rows: 5, width: '300px' })
    expect(byType.formLink.placeholder).toBe('http://')
    expect(byType.formAttachment).toMatchObject({ accept: '.pdf', maxCount: 3 })
    expect(byType.fixedText).toMatchObject({ text: '고정 글자', fontSize: '12pt', bold: true, align: 'center' })
  })

  it('필수 · 입력 담당은 기본값이면 생략하고 값이 있으면 직렬화한다', () => {
    const ed = createEditor()
    ed.commands.insertContent({ type: 'formText', attrs: { field: '텍스트1', required: true, owner: 'company' } })
    ed.commands.insertContent({ type: 'formText', attrs: { field: '텍스트2' } })
    const html = ed.getHTML()
    expect(html).toContain('data-pf-required="true"')
    expect(html).toContain('data-pf-owner="company"')
    expect((html.match(/data-pf-required/g) || []).length).toBe(1)
    expect((html.match(/data-pf-owner/g) || []).length).toBe(1)

    const { found } = parseNodes(html)
    const second = found.find((node) => node.attrs.field === '텍스트2')
    expect(second.attrs.required).toBe(false)
    expect(second.attrs.owner).toBe('recipient')
  })

  it('쪽 나누기 · 가로 구분선 블록 노드를 넣고 다시 읽는다', () => {
    const ed = createEditor('<p>앞</p><p>뒤</p>')
    ed.commands.insertContent({ type: 'docPageBreak' })
    ed.commands.insertContent({ type: 'docDivider' })
    const html = ed.getHTML()
    expect(html).toContain('data-doc-node="pageBreak"')
    expect(html).toContain('data-doc-node="divider"')

    const parsed = parseNodes(html)
    const names = []
    parsed.ed.state.doc.descendants((node) => {
      if (node.type.name === 'docPageBreak' || node.type.name === 'docDivider') names.push(node.type.name)
      return true
    })
    expect(names).toEqual(['docPageBreak', 'docDivider'])
  })
})

describe('값 반영 (미리보기 · 인쇄 · 내보내기)', () => {
  it('라디오는 한 옵션만 checked, 서명은 이미지, 첨부파일은 파일 이름', () => {
    const ed = createEditor()
    ed.commands.insertContent({ type: 'formRadio', attrs: { field: '라디오1', options: ['남성', '여성'] } })
    ed.commands.insertContent({ type: 'formSignature', attrs: { field: '서명1' } })
    ed.commands.insertContent({ type: 'formAttachment', attrs: { field: '첨부파일1' } })
    ed.commands.insertContent({ type: 'formTextarea', attrs: { field: '여러줄1' } })

    const rendered = renderReportHtml(ed.getHTML(), {
      jsonData: {},
      fieldValues: {
        라디오1: '여성',
        서명1: 'data:image/png;base64,AAAA',
        첨부파일1: [{ name: '계약서.pdf', size: 10, type: 'application/pdf' }],
        여러줄1: '여러 줄\n내용',
      },
    })

    expect((rendered.match(/checked/g) || []).length).toBe(1)
    expect(rendered).toMatch(/value="여성"[^>]*checked/)
    expect(rendered).toContain('pf-signature__img')
    expect(rendered).toContain('data:image/png;base64,AAAA')
    expect(rendered).toContain('계약서.pdf')
    expect(rendered).toContain('여러 줄')
  })

  it('아무것도 고르지 않은 라디오·첨부파일은 빈 상태로 둔다', () => {
    const ed = createEditor()
    ed.commands.insertContent({ type: 'formRadio', attrs: { field: '라디오1', options: ['A', 'B'] } })
    ed.commands.insertContent({ type: 'formAttachment', attrs: { field: '첨부파일1' } })
    const rendered = renderReportHtml(ed.getHTML(), { jsonData: {}, fieldValues: {} })
    expect(rendered).not.toContain('checked')
    expect(rendered).toContain('선택된 파일 없음')
  })

  it('고정 문구의 {{변수}} 도 치환된다', () => {
    const ed = createEditor()
    ed.commands.insertContent({ type: 'fixedText', attrs: { field: '고정문구1', text: '{{회사명}} 대표이사' } })
    const rendered = renderReportHtml(ed.getHTML(), { jsonData: { 회사명: '주식회사 인사잇' }, fieldValues: {} })
    expect(rendered).toContain('주식회사 인사잇 대표이사')
    expect(rendered).not.toContain('>{{회사명}}')
  })

  it('링크 칸은 입력한 주소를 value 로 채운다', () => {
    const ed = createEditor()
    ed.commands.insertContent({ type: 'formLink', attrs: { field: '링크1' } })
    const rendered = renderReportHtml(ed.getHTML(), {
      jsonData: {},
      fieldValues: { 링크1: 'https://insa-it.com' },
    })
    expect(rendered).toContain('value="https://insa-it.com"')
  })
})
