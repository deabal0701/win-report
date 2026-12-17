import { describe, it, expect } from 'vitest'
import { createDraft } from '../src/data/docMngStore'
import { collectFieldNames, normalizeDraft, validateDoc, validateDraftName } from '../src/utils/docValidation'

function draftWith(html, extra = {}) {
  return { ...createDraft({ kind: 'form', name: '테스트 양식' }), ...extra, direct: { html, jsonData: {}, fieldValues: {} } }
}

const TEXT_FIELD = '<p><input data-pf-node="formText" data-pf-field="텍스트1"></p>'

describe('저장 검증', () => {
  it('정상 양식은 통과한다', () => {
    const result = validateDoc(draftWith(`<h1>제목</h1>${TEXT_FIELD}`))
    expect(result.ok).toBe(true)
    expect(result.errors).toEqual([])
  })

  it('양식 이름이 비면 저장할 수 없다', () => {
    const result = validateDoc(draftWith(`<h1>제목</h1>`, { name: '  ' }))
    expect(result.ok).toBe(false)
    expect(result.errors).toContain('양식 이름을 입력하세요.')
  })

  it('이름 길이와 중복을 막는다', () => {
    const long = validateDoc(draftWith('<h1>제목</h1>', { name: 'ㄱ'.repeat(61) }))
    expect(long.errors).toContain('양식 이름은 60자 이내여야 합니다.')

    const duplicated = validateDoc(draftWith('<h1>제목</h1>', { id: 'doc_new', name: '견적서' }), {
      existingDocs: [{ id: 'doc_old', name: '견적서' }],
    })
    expect(duplicated.errors).toContain('같은 이름의 양식이 이미 있습니다.')
  })

  it('본문이 비어 있으면 막는다', () => {
    const result = validateDoc(draftWith('<p> </p>'))
    expect(result.errors).toContain('문서 내용이 비어 있습니다.')
  })

  it('서식·증명서의 첨부파일 칸은 저장할 수 없다', () => {
    const html = `<h1>제목</h1><label data-pf-node="formAttachment" data-pf-field="첨부파일1"></label>`
    const asForm = validateDoc(draftWith(html, { kind: 'form' }))
    expect(asForm.ok).toBe(false)
    expect(asForm.errors[0]).toContain('첨부파일 칸은 계약서에서만')

    const asContract = validateDoc(draftWith(html, { kind: 'contract' }))
    expect(asContract.ok).toBe(true)
  })

  it('서식의 발급 번호 사용을 막는다', () => {
    const html = '<h1>제목</h1><p>발급번호 {{발급번호}}</p>'
    const asForm = validateDoc(draftWith(html, { kind: 'form' }))
    expect(asForm.errors).toContain('발급 번호는 증명서·계약서에서만 쓸 수 있습니다.')
    const asCertificate = validateDoc(draftWith(html, { kind: 'certificate' }))
    expect(asCertificate.ok).toBe(true)
  })

  it('서식·증명서의 회사 담당은 오류 대신 정규화 안내를 남긴다', () => {
    const html = '<h1>제목</h1><p><input data-pf-node="formText" data-pf-field="텍스트1" data-pf-owner="company"></p>'
    const result = validateDoc(draftWith(html, { kind: 'certificate' }))
    expect(result.ok).toBe(true)
    expect(result.notices).toContain('서식·증명서는 모든 칸을 받는 사람이 채웁니다')

    const { draft, changed } = normalizeDraft(draftWith(html, { kind: 'certificate' }))
    expect(changed).toBe(true)
    expect(draft.direct.html).not.toContain('data-pf-owner="company"')
  })

  it('필드 이름 중복과 빈 옵션을 잡는다', () => {
    const duplicate = validateDoc(
      draftWith(`<h1>제목</h1>${TEXT_FIELD}${TEXT_FIELD}`),
    )
    expect(duplicate.errors.some((message) => message.includes("'텍스트1'"))).toBe(true)

    const emptyField = validateDoc(draftWith('<h1>제목</h1><p><input data-pf-node="formText" data-pf-field=""></p>'))
    expect(emptyField.errors).toContain('모든 입력 칸에 필드 이름이 필요합니다.')

    const radio = validateDoc(
      draftWith(`<h1>제목</h1><p><span data-pf-node="formRadio" data-pf-field="라디오1" data-pf-options=""></span></p>`),
    )
    expect(radio.errors).toContain('옵션을 한 개 이상 입력하세요.')
  })

  it('파일 불러오기 양식은 배경 파일이 있어야 한다', () => {
    const noFile = validateDoc({ ...createDraft({ kind: 'contract', name: '계약서' }), editorType: 'file', file: null })
    expect(noFile.errors).toContain('불러온 파일이 없습니다. [파일 불러오기]로 PDF를 올려 주세요.')

    const withFile = validateDoc({
      ...createDraft({ kind: 'contract', name: '계약서' }),
      editorType: 'file',
      file: { background: { name: 'a.pdf', size: 10, type: 'application/pdf' }, fields: [], fixed: [] },
    })
    expect(withFile.ok).toBe(true)
  })

  it('임시저장은 양식 이름만 확인한다', () => {
    expect(validateDraftName({ name: '' }).ok).toBe(false)
    expect(validateDraftName({ name: '견적서' }).ok).toBe(true)
  })

  it('필드 이름을 본문과 파일 칸에서 모은다', () => {
    expect(collectFieldNames(draftWith(`<h1>제목</h1>${TEXT_FIELD}`))).toEqual(['텍스트1'])
    expect(
      collectFieldNames({
        editorType: 'file',
        file: { fields: [{ type: 'formText', attrs: { field: '텍스트1' } }, { type: 'fixedText', attrs: {} }] },
      }),
    ).toEqual(['텍스트1'])
  })
})
