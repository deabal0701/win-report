import { describe, it, expect } from 'vitest'
import {
  DOC_KINDS,
  DOC_KIND_LIST,
  KIND_REASONS,
  canSelectOwner,
  canUseAttachment,
  canUseIssueNo,
  normalizeOwner,
  reasonFor,
} from '../src/data/docKinds'
import { buildPalette, flattenPalette } from '../src/data/elementCatalog'
import { INSAIT_DATA_ITEMS, isDataItemAvailable, usedDataKeys } from '../src/data/insaitDataItems'

describe('문서 종류별 규칙 매트릭스', () => {
  it('서식 · 증명서 · 계약서 세 종류가 있다', () => {
    expect(DOC_KIND_LIST.map((kind) => kind.label)).toEqual(['서식', '증명서', '계약서'])
    expect(Object.keys(DOC_KINDS)).toEqual(['form', 'certificate', 'contract'])
  })

  it('첨부파일은 계약서만, 발급 번호는 증명서·계약서만, 입력 담당은 계약서만', () => {
    expect([canUseAttachment('form'), canUseAttachment('certificate'), canUseAttachment('contract')]).toEqual([
      false,
      false,
      true,
    ])
    expect([canUseIssueNo('form'), canUseIssueNo('certificate'), canUseIssueNo('contract')]).toEqual([false, true, true])
    expect([canSelectOwner('form'), canSelectOwner('certificate'), canSelectOwner('contract')]).toEqual([
      false,
      false,
      true,
    ])
  })

  it('사유 문구를 한 곳에서 만든다', () => {
    expect(reasonFor('attachment', 'form')).toBe('첨부파일은 계약서에서만 쓸 수 있습니다')
    expect(reasonFor('attachment', 'contract')).toBe('')
    expect(reasonFor('issueNo', 'form')).toBe('발급 번호는 증명서·계약서에서만 쓸 수 있습니다')
    expect(reasonFor('owner', 'certificate')).toBe('서식·증명서는 모든 칸을 받는 사람이 채웁니다')
    expect(KIND_REASONS.attachment).toContain('계약서')
  })

  it('서식·증명서의 입력 담당은 받는 사람으로 정리된다', () => {
    expect(normalizeOwner('company', 'contract')).toBe('company')
    expect(normalizeOwner('company', 'form')).toBe('recipient')
    expect(normalizeOwner(undefined, 'certificate')).toBe('recipient')
  })
})

describe('인사잇 데이터 항목', () => {
  it('10종을 정의하고 발급 번호는 증명서·계약서에서만 쓸 수 있다', () => {
    expect(INSAIT_DATA_ITEMS).toHaveLength(10)
    expect(INSAIT_DATA_ITEMS.map((item) => item.key)).toContain('발급번호')
    const issueNo = INSAIT_DATA_ITEMS.find((item) => item.key === '발급번호')
    expect(isDataItemAvailable(issueNo, 'form')).toBe(false)
    expect(isDataItemAvailable(issueNo, 'certificate')).toBe(true)
    const name = INSAIT_DATA_ITEMS.find((item) => item.key === '성명')
    expect(isDataItemAvailable(name, 'form')).toBe(true)
  })

  it('문서에서 쓰인 변수만 골라 낸다', () => {
    expect(usedDataKeys('<p>{{성명}} / {{회사명}} / {{없는키}}</p>')).toEqual(['성명', '회사명'])
    expect(usedDataKeys('아무 변수 없음')).toEqual([])
  })
})

describe('왼쪽 요소 목록', () => {
  it('직접 작성 목록은 4묶음(기본 · 인사잇 · 문서 요소 · 샘플)이다', () => {
    const groups = buildPalette({ kind: 'contract', editorType: 'direct' })
    expect(groups.map((group) => group.label)).toEqual(['기본 항목', '인사잇 데이터 항목', '문서 요소', '샘플 문서'])
  })

  it('서식에서는 첨부파일·발급번호가 비활성이고 사유가 보인다', () => {
    const items = flattenPalette(buildPalette({ kind: 'form', editorType: 'direct' }))
    const attachment = items.find((item) => item.nodeName === 'formAttachment')
    expect(attachment.available).toBe(false)
    expect(attachment.reason).toBe(KIND_REASONS.attachment)
    const issueNo = items.find((item) => item.item === '발급번호' || item.id === 'data-발급번호')
    expect(issueNo.available).toBe(false)
    expect(issueNo.reason).toBe(KIND_REASONS.issueNo)
  })

  it('증명서는 첨부파일만, 계약서는 모두 활성이다', () => {
    const certificate = flattenPalette(buildPalette({ kind: 'certificate', editorType: 'direct' }))
    expect(certificate.find((item) => item.nodeName === 'formAttachment').available).toBe(false)
    expect(certificate.find((item) => item.id === 'data-발급번호').available).toBe(true)

    const contract = flattenPalette(buildPalette({ kind: 'contract', editorType: 'direct' }))
    expect(contract.find((item) => item.nodeName === 'formAttachment').available).toBe(true)
    expect(contract.find((item) => item.id === 'data-발급번호').available).toBe(true)
  })

  it('샘플 문서는 종류가 맞을 때만 활성이다', () => {
    const form = flattenPalette(buildPalette({ kind: 'form', editorType: 'direct' }))
    const certificateSample = form.find((item) => item.sampleId === 'sample-employment-certificate')
    expect(certificateSample.available).toBe(false)
    expect(certificateSample.reason).toContain('증명서')
    const delegation = form.find((item) => item.sampleId === 'sample-delegation')
    expect(delegation.available).toBe(true)
  })

  it('파일 불러오기 목록에는 고정 문구가 있고 표 · 쪽 나누기 · 샘플 문서는 없다', () => {
    const groups = buildPalette({ kind: 'contract', editorType: 'file' })
    expect(groups.map((group) => group.label)).toEqual(['기본 항목', '인사잇 데이터 항목', '고정 문구', '문서 요소'])
    const items = flattenPalette(groups)
    expect(items.some((item) => item.nodeName === 'fixedText')).toBe(true)
    expect(items.some((item) => item.id === 'action-insert-table')).toBe(false)
    expect(items.some((item) => item.nodeName === 'docPageBreak')).toBe(false)
    expect(items.some((item) => item.type === 'sample')).toBe(false)
    expect(items.some((item) => item.nodeName === 'docDivider')).toBe(true)
  })

  it('기본 항목 10종은 insait 입력 칸과 순서대로 맞물린다', () => {
    const basic = buildPalette({ kind: 'form', editorType: 'direct' })[0]
    expect(basic.items.map((item) => item.label)).toEqual([
      '텍스트',
      '숫자',
      '날짜',
      '드롭다운',
      '체크박스',
      '라디오',
      '여러 줄',
      '링크',
      '서명',
      '첨부파일',
    ])
  })
})
