// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest'
import {
  STORAGE_KEY,
  clearStore,
  countDocs,
  createDraft,
  getDoc,
  initStore,
  isNameTaken,
  listDocs,
  nextDocId,
  removeDoc,
  saveDoc,
} from '../src/data/docMngStore'

beforeEach(() => {
  clearStore()
  window.localStorage.removeItem(STORAGE_KEY)
})

describe('문서 양식 저장소', () => {
  it('첫 실행에 데모 양식 4개를 한 번만 넣는다', () => {
    const seeds = initStore()
    expect(seeds).toHaveLength(4)
    expect(seeds.map((doc) => doc.name).sort()).toEqual(['견적서', '재직증명서', '지출결의서', '표준 근로계약서'].sort())
    expect(new Set(seeds.map((doc) => doc.kind))).toEqual(new Set(['form', 'certificate', 'contract']))

    initStore()
    expect(listDocs({})).toHaveLength(4)
  })

  it('종류별 개수와 이름·설명 검색을 지원한다', () => {
    initStore()
    const counts = countDocs()
    expect(counts.all).toBe(4)
    expect(counts.form).toBe(2)
    expect(counts.certificate).toBe(1)
    expect(counts.contract).toBe(1)

    expect(listDocs({ kind: 'certificate' })).toHaveLength(1)
    expect(listDocs({ q: '근로' }).map((doc) => doc.name)).toContain('표준 근로계약서')
    expect(listDocs({ q: '없는이름' })).toHaveLength(0)
  })

  it('새 양식을 저장하고 다시 읽고 고친다', () => {
    initStore()
    const draft = createDraft({ kind: 'contract', name: '용역 계약서' })
    const saved = saveDoc({ ...draft, description: '외주 용역 계약' })
    expect(saved.id).toBe(draft.id)
    expect(listDocs({})).toHaveLength(5)
    expect(isNameTaken('용역 계약서')).toBe(true)
    expect(isNameTaken('용역 계약서', saved.id)).toBe(false)

    const loaded = getDoc(saved.id)
    expect(loaded.name).toBe('용역 계약서')
    loaded.name = '바뀐 이름' // 사본이므로 저장소에는 영향 없음
    expect(getDoc(saved.id).name).toBe('용역 계약서')

    const updated = saveDoc({ ...getDoc(saved.id), status: 'done' })
    expect(updated.status).toBe('done')
    expect(updated.completedAt).toBeTruthy()
    expect(listDocs({})).toHaveLength(5)
  })

  it('양식을 삭제한다', () => {
    initStore()
    const target = listDocs({})[0]
    expect(removeDoc(target.id)).toBe(true)
    expect(listDocs({})).toHaveLength(3)
    expect(getDoc(target.id)).toBeNull()
    expect(removeDoc('없는id')).toBe(false)
  })

  it('손상된 저장 JSON 은 빈 저장소로 복구하고 다시 시드한다', () => {
    window.localStorage.setItem(STORAGE_KEY, '{oops')
    expect(listDocs({})).toEqual([])
    expect(initStore()).toHaveLength(4)
  })

  it('id 는 매번 새로 만든다', () => {
    const ids = new Set([nextDocId(), nextDocId(), nextDocId()])
    expect(ids.size).toBe(3)
    expect([...ids][0]).toMatch(/^doc_/)
  })

  it('시드 양식은 본문 HTML 과 인사잇 데이터를 갖춘다', () => {
    const seeds = initStore()
    seeds.forEach((doc) => {
      expect(doc.direct.html.length).toBeGreaterThan(20)
      expect(doc.direct.jsonData['회사명']).toBeTruthy()
      expect(doc.status).toBe('done')
    })
  })
})
