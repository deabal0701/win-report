/**
 * 문서 종류(서식 · 증명서 · 계약서)별 규칙.
 *
 * AGENTS.md 의 표를 그대로 옮깁니다.
 *   첨부파일 칸      — 계약서에서만
 *   발급 번호 칸     — 증명서 · 계약서에서만
 *   입력 담당 고르기 — 계약서에서만
 */

export const DOC_KINDS = {
  form: {
    id: 'form',
    label: '서식',
    tone: 'info',
    description: '견적서 · 지출결의서처럼 회사가 발급하는 일반 서식',
    allowAttachment: false,
    allowIssueNo: false,
    ownerSelectable: false,
    ruleText: '모든 칸을 받는 사람이 채웁니다. 첨부파일 · 발급 번호 칸은 쓸 수 없습니다.',
  },
  certificate: {
    id: 'certificate',
    label: '증명서',
    tone: 'success',
    description: '재직 · 경력처럼 사실을 증명하는 문서',
    allowAttachment: false,
    allowIssueNo: true,
    ownerSelectable: false,
    ruleText: '발급 번호를 쓸 수 있습니다. 모든 칸을 받는 사람이 채웁니다.',
  },
  contract: {
    id: 'contract',
    label: '계약서',
    tone: 'warning',
    description: '근로 · 용역 계약처럼 서명과 첨부가 필요한 문서',
    allowAttachment: true,
    allowIssueNo: true,
    ownerSelectable: true,
    ruleText: '첨부파일 · 발급 번호를 쓸 수 있고, 칸마다 입력 담당(회사 / 받는 사람)을 고릅니다.',
  },
}

export const DOC_KIND_LIST = [DOC_KINDS.form, DOC_KINDS.certificate, DOC_KINDS.contract]

export const DOC_KIND_TABS = [{ id: 'all', label: '전체' }, ...DOC_KIND_LIST.map(({ id, label }) => ({ id, label }))]

export const KIND_REASONS = {
  attachment: '첨부파일은 계약서에서만 쓸 수 있습니다',
  issueNo: '발급 번호는 증명서·계약서에서만 쓸 수 있습니다',
  owner: '서식·증명서는 모든 칸을 받는 사람이 채웁니다',
}

export function isDocKind(kind) {
  return Object.prototype.hasOwnProperty.call(DOC_KINDS, kind)
}

export function getDocKind(kind) {
  return DOC_KINDS[kind] || DOC_KINDS.form
}

export function kindLabel(kind) {
  return getDocKind(kind).label
}

export function canUseAttachment(kind) {
  return getDocKind(kind).allowAttachment
}

export function canUseIssueNo(kind) {
  return getDocKind(kind).allowIssueNo
}

export function canSelectOwner(kind) {
  return getDocKind(kind).ownerSelectable
}

/** 항목을 쓸 수 없을 때 보여 줄 사유. 쓸 수 있으면 빈 문자열. */
export function reasonFor(rule, kind) {
  if (rule === 'attachment' && !canUseAttachment(kind)) return KIND_REASONS.attachment
  if (rule === 'issueNo' && !canUseIssueNo(kind)) return KIND_REASONS.issueNo
  if (rule === 'owner' && !canSelectOwner(kind)) return KIND_REASONS.owner
  return ''
}

/** 저장할 때 칸의 입력 담당을 문서 종류에 맞게 정리합니다. */
export function normalizeOwner(owner, kind) {
  if (!canSelectOwner(kind)) return 'recipient'
  return owner === 'company' ? 'company' : 'recipient'
}
