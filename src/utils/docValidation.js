/**
 * 문서 양식 저장 검증.
 *   [임시저장] — 양식 이름만 확인
 *   [저장 후 완료] — validateDoc 의 ok 일 때만
 */
import { canUseAttachment, canUseIssueNo, canSelectOwner, KIND_REASONS } from '../data/docKinds'

function stripTags(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function fieldNamesFromHtml(html) {
  const names = []
  const pattern = /data-pf-field="([^"]*)"/g
  let match = pattern.exec(String(html || ''))
  while (match) {
    names.push(match[1])
    match = pattern.exec(String(html || ''))
  }
  return names
}

function boxFieldNames(draft) {
  const boxes = draft?.file?.fields || []
  return boxes.filter((box) => box.type !== 'fixedText').map((box) => box.attrs?.field || '')
}

export function collectFieldNames(draft) {
  if (draft?.editorType === 'file') return boxFieldNames(draft)
  return fieldNamesFromHtml(draft?.direct?.html)
}

/** 직접 작성 HTML 의 입력 칸 수 (고정 문구 제외) */
export function countInputs(draft) {
  return collectFieldNames(draft).length
}

/** 문서 종류에 맞게 입력 담당을 정리한 HTML 을 돌려줍니다(서식·증명서는 모두 받는 사람). */
export function normalizeDraft(draft) {
  const next = JSON.parse(JSON.stringify(draft || {}))
  next.direct = next.direct || { html: '', jsonData: {}, fieldValues: {} }
  let changed = false
  if (next.kind !== 'contract') {
    const before = String(next.direct.html || '')
    const after = before.replace(/\sdata-pf-owner="company"/g, '')
    if (after !== before) {
      next.direct.html = after
      changed = true
    }
    if (Array.isArray(next.file?.fields)) {
      next.file.fields.forEach((box) => {
        if (box.attrs && box.attrs.owner === 'company') {
          box.attrs.owner = 'recipient'
          changed = true
        }
      })
    }
  }
  return { draft: next, changed }
}

/**
 * @param {object} draft 편집 중인 양식
 * @param {{existingDocs?: Array, isNameTaken?: (name:string, id:string|null)=>boolean}} options
 */
export function validateDoc(draft, options = {}) {
  const errors = []
  const warnings = []
  const notices = []
  const doc = draft || {}
  const name = String(doc.name || '').trim()
  const kind = doc.kind || 'form'
  const editorType = doc.editorType || 'direct'

  if (!name) errors.push('양식 이름을 입력하세요.')
  if (name.length > 60) errors.push('양식 이름은 60자 이내여야 합니다.')

  const taken =
    typeof options.isNameTaken === 'function'
      ? options.isNameTaken(name, doc.id || null)
      : (options.existingDocs || []).some((item) => item.name === name && item.id !== doc.id)
  if (name && taken) errors.push('같은 이름의 양식이 이미 있습니다.')

  if (editorType === 'file') {
    if (!doc.file || !doc.file.background) {
      errors.push('불러온 파일이 없습니다. [파일 불러오기]로 PDF를 올려 주세요.')
    }
  } else {
    const text = stripTags(doc.direct?.html || '')
    const hasInputs = collectFieldNames(doc).length > 0
    if (!text && !hasInputs) errors.push('문서 내용이 비어 있습니다.')
  }

  const html = String(doc.direct?.html || '')
  const hasAttachmentNode = html.includes('data-pf-node="formAttachment"')
  const hasAttachmentBox = (doc.file?.fields || []).some((box) => box.type === 'formAttachment')
  if (!canUseAttachment(kind) && (hasAttachmentNode || hasAttachmentBox)) {
    errors.push(
      '첨부파일 칸은 계약서에서만 쓸 수 있습니다. 양식을 계약서로 바꾸거나 칸을 삭제하세요.',
    )
  }

  if (!canUseIssueNo(kind) && html.includes('{{발급번호}}')) {
    errors.push('발급 번호는 증명서·계약서에서만 쓸 수 있습니다.')
  }

  if (!canSelectOwner(kind)) {
    const hasCompanyOwner = /data-pf-owner="company"/.test(html)
    const boxCompany = (doc.file?.fields || []).some((box) => box.attrs?.owner === 'company')
    if (hasCompanyOwner || boxCompany) notices.push(KIND_REASONS.owner)
  }

  const names = collectFieldNames(doc)
  if (names.some((value) => !String(value || '').trim())) {
    errors.push('모든 입력 칸에 필드 이름이 필요합니다.')
  }
  const seen = new Set()
  const duplicated = new Set()
  names.forEach((value) => {
    if (!value) return
    if (seen.has(value)) duplicated.add(value)
    seen.add(value)
  })
  duplicated.forEach((value) => errors.push(`필드 이름 '${value}'이(가) 중복되었습니다.`))

  if (/data-pf-node="formRadio"[^>]*data-pf-options=""/.test(html)) {
    errors.push('옵션을 한 개 이상 입력하세요.')
  }

  if (editorType !== 'file' && !String(doc.direct?.html || '').includes('data-pf-field') && names.length) {
    warnings.push('입력 칸 정보를 읽지 못했습니다.')
  }

  return { ok: errors.length === 0, errors, warnings, notices }
}

/** [임시저장] 용 — 이름만 확인합니다. */
export function validateDraftName(draft) {
  const name = String(draft?.name || '').trim()
  const errors = []
  if (!name) errors.push('양식 이름을 입력하세요.')
  if (name.length > 60) errors.push('양식 이름은 60자 이내여야 합니다.')
  return { ok: errors.length === 0, errors }
}

/** 문서 종류 규칙 위반 칸 목록(왼쪽 목록 사유·저장 차단 공통) */
export function ruleViolations(draft) {
  const html = String(draft?.direct?.html || '')
  const list = []
  if (!canUseAttachment(draft?.kind) && html.includes('data-pf-node="formAttachment"')) list.push('attachment')
  if (!canUseIssueNo(draft?.kind) && html.includes('{{발급번호}}')) list.push('issueNo')
  return list
}
