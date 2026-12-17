/**
 * 인사잇 데이터 항목 10종 — 자동으로 채워지는 읽기 전용 항목.
 * 왼쪽 목록에서는 이름으로 보이고, 문서에는 {{변수}} 로 들어갑니다.
 */
import { canUseIssueNo } from './docKinds'

export const INSAIT_DATA_ITEMS = [
  { key: '성명', label: '성명', description: '직원 이름', sample: '김인사', format: 'string', rule: null },
  { key: '회사명', label: '회사명', description: '회사 이름', sample: '주식회사 인사잇', format: 'string', rule: null },
  { key: '대표자', label: '대표자', description: '대표자 이름', sample: '박대표', format: 'string', rule: null },
  {
    key: '회사주소',
    label: '회사 주소',
    description: '회사 소재지',
    sample: '서울시 강남구 테헤란로 123',
    format: 'string',
    rule: null,
  },
  { key: '부서', label: '부서', description: '소속 부서', sample: '인사팀', format: 'string', rule: null },
  { key: '직위', label: '직위', description: '직위', sample: '대리', format: 'string', rule: null },
  { key: '입사일', label: '입사일', description: '입사 날짜', sample: '2022.03.02', format: 'YYYY.MM.DD', rule: null },
  { key: '퇴직일', label: '퇴직일', description: '퇴직 날짜 (재직 중이면 빈 값)', sample: '', format: 'YYYY.MM.DD', rule: null },
  { key: '발급일자', label: '발급일자', description: '발급 시점 날짜', sample: '2026.12.17', format: 'YYYY.MM.DD', rule: null },
  {
    key: '발급번호',
    label: '발급 번호',
    description: '발급 · 수락 때 붙는 번호',
    sample: 'CERT-2026-0001',
    format: 'string',
    rule: 'issueNo',
  },
]

export const INSAIT_DATA_KEYS = INSAIT_DATA_ITEMS.map((item) => item.key)

export const INSAIT_SAMPLE_DATA = INSAIT_DATA_ITEMS.reduce((acc, item) => {
  acc[item.key] = item.sample
  return acc
}, {})

export const INSAIT_STAMP_ITEM = {
  id: 'insait-stamp',
  label: '회사 직인',
  description: '자동으로 찍히는 법인 직인',
  icon: '⊚',
  action: 'stamp',
}

export function isDataItemAvailable(item, kind) {
  if (item.rule === 'issueNo') return canUseIssueNo(kind)
  return true
}

/** 문서에서 실제로 쓰인 인사잇 변수 이름(중복 제거, 등장 순서 유지) */
export function usedDataKeys(text) {
  const source = String(text || '')
  const used = []
  INSAIT_DATA_ITEMS.forEach((item) => {
    if (source.includes(`{{${item.key}}}`) && !used.includes(item.key)) used.push(item.key)
  })
  const pattern = /\{\{\s*([^{}]+?)\s*\}\}/g
  let match = pattern.exec(source)
  while (match) {
    const key = match[1].trim()
    if (INSAIT_DATA_KEYS.includes(key) && !used.includes(key)) used.push(key)
    match = pattern.exec(source)
  }
  return used
}
