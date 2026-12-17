/**
 * 문서 양식 저장소 — localStorage(양식 HTML·필드·상태) + 첫 실행 데모 시드.
 * PDF 같은 큰 파일은 docFileStore(IndexedDB)에 따로 둡니다.
 *
 * 저장할 수 없는 환경(사생활 모드·용량 초과)이면 메모리 폴백으로 동작하고
 * `usingMemoryStorage()` 가 true 가 됩니다.
 */
import { getTemplate } from './templates'
import { DOC_KINDS, isDocKind } from './docKinds'
import { INSAIT_SAMPLE_DATA } from './insaitDataItems'
import { buildSampleDoc } from './docElements'

export const STORAGE_KEY = 'win-report.docMng.v1'
export const SEED_VERSION = 1

let memoryState = null
let memoryOnly = false

export function usingMemoryStorage() {
  return memoryOnly
}

function canUseStorage() {
  if (typeof window === 'undefined' || !window.localStorage) return false
  try {
    const probe = '__win_report_probe__'
    window.localStorage.setItem(probe, '1')
    window.localStorage.removeItem(probe)
    return true
  } catch {
    return false
  }
}

function emptyState() {
  return { version: 1, seedVersion: 0, docs: [] }
}

function readState() {
  if (memoryState && memoryOnly) return memoryState
  if (!canUseStorage()) {
    memoryOnly = true
    if (!memoryState) memoryState = emptyState()
    return memoryState
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      if (!memoryState) memoryState = emptyState()
      return memoryState
    }
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.docs)) {
      memoryState = emptyState()
      return memoryState
    }
    memoryState = {
      version: 1,
      seedVersion: Number(parsed.seedVersion) || 0,
      docs: parsed.docs.filter((doc) => doc && typeof doc === 'object' && doc.id),
    }
    return memoryState
  } catch {
    // 손상된 JSON 은 빈 저장소로 복구합니다.
    memoryState = emptyState()
    return memoryState
  }
}

function writeState(state) {
  memoryState = state
  if (memoryOnly || !canUseStorage()) {
    memoryOnly = true
    return
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    memoryOnly = true
  }
}

export function nextDocId() {
  const random = Math.random().toString(36).slice(2, 6)
  return `doc_${Date.now()}_${random}`
}

function nowIso() {
  return new Date().toISOString()
}

/** 새 양식 초안. id 를 미리 만들어 두어 PDF 파일 보관 키로도 씁니다. */
export function createDraft({ kind = 'form', name = '', html = '', id = null } = {}) {
  const stamp = nowIso()
  return {
    id: id || nextDocId(),
    kind: isDocKind(kind) ? kind : 'form',
    name,
    description: '',
    status: 'draft',
    editorType: 'direct',
    direct: {
      html: html || '<h1>새 문서</h1><p></p>',
      jsonData: { ...INSAIT_SAMPLE_DATA },
      fieldValues: {},
    },
    file: null,
    overlay: { showStamp: false, showWatermark: false, stamps: [], watermark: { text: '', opacity: 0.08, size: 72, color: '#0d9bdb', rotate: -30 } },
    createdAt: stamp,
    updatedAt: stamp,
    completedAt: null,
  }
}

/* --------------------------------- 시드 --------------------------------- */

function makeNameFactory() {
  const used = new Set()
  return (prefix) => {
    let index = 1
    while (used.has(`${prefix}${index}`)) index += 1
    used.add(`${prefix}${index}`)
    return `${prefix}${index}`
  }
}

function fromTemplate(templateId, { kind, name, description, createdAt }) {
  const tpl = getTemplate(templateId)
  if (!tpl) return null
  return {
    id: nextDocId(),
    kind,
    name,
    description,
    status: 'done',
    editorType: 'direct',
    direct: {
      html: tpl.html,
      jsonData: { ...INSAIT_SAMPLE_DATA, ...tpl.data },
      fieldValues: { ...(tpl.fieldDefaults || {}) },
    },
    file: null,
    overlay: tpl.overlay
      ? {
          showStamp: Boolean(tpl.overlay.showStamp),
          showWatermark: Boolean(tpl.overlay.showWatermark),
          stamps: (tpl.overlay.stamps || []).map((stamp) => ({ ...stamp })),
          watermark: { ...(tpl.overlay.watermark || {}) },
        }
      : createDraft().overlay,
    createdAt,
    updatedAt: createdAt,
    completedAt: createdAt,
  }
}

function buildSeeds() {
  const certificateHtml = buildSampleDoc('sample-employment-certificate', { makeName: makeNameFactory() })
  const seeds = [
    fromTemplate('quote', {
      kind: 'form',
      name: '견적서',
      description: '거래처에 보내는 견적 안내 서식',
      createdAt: '2026-12-15T01:10:00.000Z',
    }),
    fromTemplate('expense-approval', {
      kind: 'form',
      name: '지출결의서',
      description: '지출 품의와 결의를 한 장으로',
      createdAt: '2026-12-15T02:20:00.000Z',
    }),
    {
      ...createDraft({ kind: 'certificate', name: '재직증명서' }),
      status: 'done',
      description: '재직 사실을 증명하는 증명서',
      direct: { html: certificateHtml, jsonData: { ...INSAIT_SAMPLE_DATA }, fieldValues: {} },
      createdAt: '2026-12-16T00:40:00.000Z',
      updatedAt: '2026-12-16T00:40:00.000Z',
      completedAt: '2026-12-16T00:40:00.000Z',
    },
    fromTemplate('employment-contract', {
      kind: 'contract',
      name: '표준 근로계약서',
      description: '근로기준법 기준 표준 근로계약서',
      createdAt: '2026-12-16T05:30:00.000Z',
    }),
  ].filter(Boolean)
  return seeds
}

/** 저장소가 비어 있으면 데모 양식 4개를 한 번 넣습니다. */
export function initStore({ force = false } = {}) {
  const state = readState()
  if (!force && state.docs.length) return state.docs
  if (!force && state.seedVersion >= SEED_VERSION) return state.docs
  const seeds = buildSeeds()
  const next = { version: 1, seedVersion: SEED_VERSION, docs: seeds }
  writeState(next)
  return next.docs
}

/* --------------------------------- CRUD --------------------------------- */

export function listDocs({ kind = 'all', q = '' } = {}) {
  const state = readState()
  const keyword = String(q || '').trim().toLowerCase()
  return state.docs
    .filter((doc) => (kind && kind !== 'all' ? doc.kind === kind : true))
    .filter((doc) => {
      if (!keyword) return true
      return `${doc.name || ''} ${doc.description || ''}`.toLowerCase().includes(keyword)
    })
    .sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')))
}

export function countDocs() {
  const state = readState()
  const counts = { all: state.docs.length }
  Object.keys(DOC_KINDS).forEach((kind) => {
    counts[kind] = state.docs.filter((doc) => doc.kind === kind).length
  })
  return counts
}

export function getDoc(id) {
  if (!id) return null
  const found = readState().docs.find((doc) => doc.id === id)
  return found ? JSON.parse(JSON.stringify(found)) : null
}

export function isNameTaken(name, exceptId = null) {
  const target = String(name || '').trim()
  if (!target) return false
  return readState().docs.some((doc) => doc.name === target && doc.id !== exceptId)
}

/** 저장(없으면 추가)하고 저장된 사본을 돌려줍니다. */
export function saveDoc(doc) {
  const state = readState()
  const stamp = nowIso()
  const source = JSON.parse(JSON.stringify(doc || {}))
  const index = state.docs.findIndex((item) => item.id === source.id)
  const next = {
    ...source,
    id: source.id || nextDocId(),
    kind: isDocKind(source.kind) ? source.kind : 'form',
    name: String(source.name || '').trim(),
    updatedAt: stamp,
    createdAt: source.createdAt || stamp,
    completedAt: source.status === 'done' ? source.completedAt || stamp : null,
  }
  next.direct = next.direct || { html: '', jsonData: {}, fieldValues: {} }
  if (index >= 0) state.docs.splice(index, 1, next)
  else state.docs.push(next)
  writeState({ ...state, version: 1, docs: [...state.docs] })
  return JSON.parse(JSON.stringify(next))
}

export function removeDoc(id) {
  const state = readState()
  const index = state.docs.findIndex((doc) => doc.id === id)
  if (index < 0) return false
  state.docs.splice(index, 1)
  writeState({ ...state, docs: [...state.docs] })
  return true
}

/** 테스트·초기화용 — 저장소를 비웁니다. */
export function clearStore() {
  memoryState = emptyState()
  memoryOnly = false
  if (canUseStorage()) {
    try {
      window.localStorage.removeItem(STORAGE_KEY)
    } catch {
      memoryOnly = true
    }
  }
}

/** 시드 양식의 이름 목록(문서 참고용) */
export const SEED_NAMES = ['견적서', '지출결의서', '재직증명서', '표준 근로계약서']
