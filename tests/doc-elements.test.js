// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest'
import { Editor } from '@tiptap/core'
import { createEditorExtensions } from '../src/editor/createEditorExtensions'
import { PRESET_BUILDERS, PRESET_LIST, SAMPLE_DOCS, buildPreset, buildSampleDoc } from '../src/data/docElements'

let editor = null

function createEditor(content = '<p></p>') {
  editor = new Editor({ extensions: createEditorExtensions(), content })
  return editor
}

function namer() {
  let index = 0
  return (prefix) => {
    index += 1
    return `${prefix}${index}`
  }
}

function countNodes(ed, name) {
  let count = 0
  ed.state.doc.descendants((node) => {
    if (node.type.name === name) count += 1
    return true
  })
  return count
}

afterEach(() => {
  editor?.destroy()
  editor = null
})

describe('문서 요소 프리셋', () => {
  it('제목과 본문 · 문서 정보 · 서명란 · 결재란을 만든다', () => {
    expect(Object.keys(PRESET_BUILDERS).sort()).toEqual([
      'approval-block',
      'document-info',
      'signature-block',
      'title-body',
    ])
    expect(PRESET_LIST.map((preset) => preset.label)).toEqual(['제목과 본문', '문서 정보', '서명란', '결재란'])
  })

  it('제목과 본문은 제목 · 부제 · 본문 문단을 넣는다', () => {
    const html = buildPreset('title-body')
    expect(html).toContain('<h1>제목을 입력하세요</h1>')
    expect(html.match(/<p>/g).length).toBeGreaterThanOrEqual(2)
  })

  it('문서 정보 표는 인사잇 변수(발급번호 · 발급일자 · 부서 · 성명)를 쓴다', () => {
    const html = buildPreset('document-info')
    expect(html).toContain('{{발급번호}}')
    expect(html).toContain('{{발급일자}}')
    expect(html).toContain('{{부서}}')
    expect(html).toContain('{{성명}}')
    expect(html).toContain('<table>')
  })

  it('서명란은 서명 칸 1개, 결재란은 5개를 넣는다', () => {
    const ed = createEditor('<p>앞</p>')
    ed.commands.insertContent(buildPreset('signature-block', { makeName: namer() }))
    expect(countNodes(ed, 'formSignature')).toBe(1)

    const ed2 = createEditor('<p>앞</p>')
    ed2.commands.insertContent(buildPreset('approval-block', { makeName: namer() }))
    expect(countNodes(ed2, 'formSignature')).toBe(5)
    expect(ed2.getHTML()).toContain('대표이사')
  })

  it('프리셋의 서명 칸은 이름이 겹치지 않는다', () => {
    const ed = createEditor('<p>앞</p>')
    const makeName = namer()
    ed.commands.insertContent(buildPreset('approval-block', { makeName }))
    ed.commands.insertContent(buildPreset('signature-block', { makeName }))
    const names = []
    ed.state.doc.descendants((node) => {
      if (node.type.name === 'formSignature') names.push(node.attrs.field)
      return true
    })
    expect(new Set(names).size).toBe(names.length)
    expect(names).toHaveLength(6)
  })
})

describe('샘플 문서', () => {
  it('종류별 샘플 3종을 제공한다', () => {
    expect(SAMPLE_DOCS.map((sample) => sample.label)).toEqual(['재직증명서', '위임장', '표준 근로계약서'])
    expect(SAMPLE_DOCS.map((sample) => sample.kind)).toEqual(['certificate', 'form', 'contract'])
  })

  it('재직증명서는 증명서 변수를 담는다', () => {
    const html = buildSampleDoc('sample-employment-certificate', { makeName: namer() })
    expect(html).toContain('재 직 증 명 서')
    expect(html).toContain('{{성명}}')
    expect(html).toContain('{{발급번호}}')
    expect(html).toContain('{{퇴직일}}'.length ? '{{입사일}}' : '')
  })

  it('표준 근로계약서는 회사 · 근로자 서명 칸을 넣는다', () => {
    const ed = createEditor('<p>앞</p>')
    ed.commands.insertContent(buildSampleDoc('sample-labor-contract', { makeName: namer() }))
    const html = ed.getHTML()
    expect(html).toContain('표 준 근 로 계 약 서')
    expect(html).toContain('{{회사명}}')
    expect(countNodes(ed, 'formSignature')).toBe(2)
  })

  it('없는 샘플 id 는 빈 문자열', () => {
    expect(buildSampleDoc('없는샘플')).toBe('')
    expect(buildPreset('없는프리셋')).toBe('')
  })
})
