/**
 * 지출결의서 · 품의서 (다단 결재선)
 *
 * 상단 다단 결재선(기안/검토/팀장/부서장/대표이사) → 기안 정보 → 예산 대비 집행 비교
 * → 지출 내역 → 증빙서류 체크리스트 → 지급 확인 + 대표이사 직인.
 * `대외비` 워터마크가 대각선 바둑판으로 반복되고, 직인이 지급 확인란에 겹칩니다.
 */
import {
  LBL,
  SUM,
  HEAD_SOFT,
  title,
  subtitle,
  metaLine,
  cell,
  labelCell,
  headCell,
  row,
  table,
  textField,
  numberField,
  dateField,
  selectField,
  checkField,
  sectionHeading,
} from './templateKit'

/** 결재선 6칸: 결재(세로 병합) + 기안 · 검토 · 팀장 · 부서장 · 대표이사 */
const APPR = [64, 122, 122, 122, 122, 122]
const INFO = [86, 251, 86, 251]
const BUDGET = [174, 125, 125, 125, 125]
const SPEND = [90, 140, 246, 118, 80]
const PROOF = [135, 135, 135, 135, 134]
const PAY = [86, 251, 86, 251]

const ROLES = [
  ['기안', '결재일_기안'],
  ['검토', '결재일_검토'],
  ['팀장', '결재일_팀장'],
  ['부서장', '결재일_부서장'],
  ['대표이사', '결재일_대표이사'],
]

const APPROVAL_TABLE = table('approval', [
  row([
    cell(APPR, 0, 0, '결<br>재', { rowspan: 3, style: LBL, raw: true }),
    ...ROLES.map(([role], index) => headCell(APPR, index + 1, index + 1, role)),
  ]),
  row(
    ROLES.map((_, index) =>
      cell(APPR, index + 1, index + 1, '', { style: 'height: 54px; background-color: rgb(255, 255, 255)' }),
    ),
  ),
  row(ROLES.map(([, field], index) => cell(APPR, index + 1, index + 1, dateField(field, '100%')))),
])

const INFO_TABLE = table('info', [
  row([
    labelCell(INFO, 0, 0, '문서번호'),
    cell(INFO, 1, 1, textField('문서번호')),
    labelCell(INFO, 2, 2, '기안일'),
    cell(INFO, 3, 3, dateField('기안일')),
  ]),
  row([
    labelCell(INFO, 0, 0, '기안부서'),
    cell(INFO, 1, 1, textField('기안부서')),
    labelCell(INFO, 2, 2, '기안자'),
    cell(INFO, 3, 3, textField('기안자')),
  ]),
  row([
    labelCell(INFO, 0, 0, '예산과목'),
    cell(INFO, 1, 1, textField('예산과목')),
    labelCell(INFO, 2, 2, '집행구분'),
    cell(INFO, 3, 3, selectField('집행구분', ['예산 집행', '추경 예산', '예비비'], '집행구분')),
  ]),
  row([labelCell(INFO, 0, 0, '지출사유'), cell(INFO, 1, 3, textField('지출사유'))]),
])

const BUDGET_TABLE = table('budget', [
  row([
    headCell(BUDGET, 0, 0, '예산 항목'),
    headCell(BUDGET, 1, 1, '예산액(원)'),
    headCell(BUDGET, 2, 2, '집행액(원)'),
    headCell(BUDGET, 3, 3, '잔액(원)'),
    headCell(BUDGET, 4, 4, '집행률'),
  ]),
  row([
    cell(BUDGET, 0, 0, '2026년 4분기 운영비', { style: LBL, align: 'left' }),
    cell(BUDGET, 1, 1, numberField('예산액')),
    cell(BUDGET, 2, 2, numberField('집행액')),
    cell(BUDGET, 3, 3, '{{잔액}}', { style: SUM, align: 'right' }),
    cell(BUDGET, 4, 4, '{{집행률}}', { style: SUM, align: 'right' }),
  ]),
])

const SPEND_TABLE = table('spend', [
  row([
    headCell(SPEND, 0, 0, '일자'),
    headCell(SPEND, 1, 1, '지출처'),
    headCell(SPEND, 2, 2, '사용내역'),
    headCell(SPEND, 3, 3, '금액(원)'),
    headCell(SPEND, 4, 4, '증빙'),
  ]),
  ...[1, 2, 3, 4].map((no) =>
    row([
      cell(SPEND, 0, 0, dateField(`지출일${no}`)),
      cell(SPEND, 1, 1, textField(`지출처${no}`)),
      cell(SPEND, 2, 2, textField(`사용내역${no}`)),
      cell(SPEND, 3, 3, numberField(`지출금액${no}`)),
      cell(SPEND, 4, 4, selectField(`증빙${no}`, ['세금계산서', '영수증', '법인카드 전표', '계약서', '기타'], '증빙')),
    ]),
  ),
  row([
    cell(SPEND, 0, 2, '합계', { style: SUM, align: 'right' }),
    cell(SPEND, 3, 3, '<strong>{{지출합계}}</strong>', { style: SUM, align: 'right', raw: true }),
    cell(SPEND, 4, 4, '', { style: SUM }),
  ]),
])

const PROOF_TABLE = table('proof', [
  row([headCell(PROOF, 0, 4, '증빙서류 확인 (첨부한 항목을 체크)', { style: HEAD_SOFT })]),
  row([
    cell(PROOF, 0, 0, checkField('증빙_세금계산서', '세금계산서')),
    cell(PROOF, 1, 1, checkField('증빙_영수증', '영수증')),
    cell(PROOF, 2, 2, checkField('증빙_카드전표', '법인카드 전표')),
    cell(PROOF, 3, 3, checkField('증빙_계약서', '계약서 사본')),
    cell(PROOF, 4, 4, checkField('증빙_기타', '기타 첨부')),
  ]),
])

const PAY_TABLE = table('pay', [
  row([
    labelCell(PAY, 0, 0, '계좌번호'),
    cell(PAY, 1, 1, textField('계좌번호')),
    labelCell(PAY, 2, 2, '예금주'),
    cell(PAY, 3, 3, textField('예금주')),
  ]),
  row([
    labelCell(PAY, 0, 0, '지급일'),
    cell(PAY, 1, 1, dateField('지급일')),
    labelCell(PAY, 2, 2, '지급금액'),
    cell(PAY, 3, 3, numberField('지급금액')),
  ]),
  row([
    cell(PAY, 0, 1, '위 금액을 지급하였음을 확인합니다.', { raw: true, align: 'left' }),
    cell(
      PAY,
      2,
      3,
      '<p style="text-align: right">대표이사&nbsp;&nbsp;<strong><span style="color: rgb(185, 28, 28)">(인)</span></strong></p>',
      { raw: true, align: 'right' },
    ),
  ]),
])

export const EXPENSE_APPROVAL_TEMPLATE_HTML = [
  title('지 출 결 의 서'),
  subtitle('품의서 겸용 · 예산 집행 기록'),
  metaLine('문서번호 {{문서번호}} · 기안일 {{기안일}}'),
  APPROVAL_TABLE,
  INFO_TABLE,
  sectionHeading('1. 예산 대비 집행 현황'),
  BUDGET_TABLE,
  sectionHeading('2. 지출 내역'),
  SPEND_TABLE,
  PROOF_TABLE,
  sectionHeading('3. 지급 확인'),
  PAY_TABLE,
].join('\n')

export const EXPENSE_APPROVAL_DATA = {
  문서번호: 'EX-2026-1204',
  기안일: '2026-12-17',
  잔액: '6,140,000',
  집행률: '18.4%',
  지출합계: '3,860,000',
}

export const EXPENSE_APPROVAL_DATA_TEXT = JSON.stringify(EXPENSE_APPROVAL_DATA, null, 2)

export const EXPENSE_APPROVAL_FIELD_DEFAULTS = {
  결재일_기안: '2026-12-17',
  결재일_검토: '2026-12-17',
  결재일_팀장: '2026-12-18',
  결재일_부서장: '2026-12-18',
  결재일_대표이사: '2026-12-19',
  문서번호: 'EX-2026-1204',
  기안일: '2026-12-17',
  기안부서: '경영지원팀',
  기안자: '이영업',
  예산과목: '운영비-전산/장비 유지보수',
  집행구분: '예산 집행',
  지출사유: '3D 프린터 2대 설치 및 유지보수 계약금 지급 (발주 PO-2026-0012)',
  예산액: '10000000',
  집행액: '3860000',
  지출일1: '2026-12-15',
  지출처1: '한빛물산(주)',
  사용내역1: '산업용 3D 프린터 2대 설치비',
  지출금액1: '2200000',
  증빙1: '세금계산서',
  지출일2: '2026-12-16',
  지출처2: '대한물류',
  사용내역2: '장비 운송 및 설치 지원비',
  지출금액2: '660000',
  증빙2: '법인카드 전표',
  지출일3: '2026-12-16',
  지출처3: '한국기술교육원',
  사용내역3: '운영자 초도 교육 (4명)',
  지출금액3: '800000',
  증빙3: '세금계산서',
  지출일4: '2026-12-17',
  지출처4: '대한테크 소모품',
  사용내역4: '필라멘트·노즐 등 소모품',
  지출금액4: '200000',
  증빙4: '영수증',
  증빙_세금계산서: true,
  증빙_영수증: true,
  증빙_카드전표: true,
  증빙_계약서: true,
  증빙_기타: false,
  계좌번호: '하나은행 123-456789-01234',
  예금주: '(주)대한테크',
  지급일: '2026-12-22',
  지급금액: '3860000',
}

/** 지급 확인란 위 직인 + `대외비` 대각선 반복 워터마크 */
export const EXPENSE_APPROVAL_OVERLAY = {
  showStamp: true,
  showWatermark: true,
  stamps: [{ seal: 'corporate', name: '대표이사 직인', x: 75.4, y: 70, size: 40, opacity: 0.92, rotation: -8 }],
  watermark: { text: '대외비', mode: 'tiled', size: 54, opacity: 0.1, rotation: -30, color: '#b91c1c' },
}
