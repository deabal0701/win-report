/**
 * 표준 근로계약서 (복합 조항 + 임금 구성표)
 *
 * 사업주/근로자 인적사항 → 계약기간·근무장소·업무 → 근로시간·휴게·휴일 → 임금 구성항목 상세
 * → 4대보험 확인 → 제1조~제8조 → 서명란.
 * 서명란에는 사업주 법인직인이 겹치고, `사본 (COPY)` 워터마크가 대각선으로 반복됩니다.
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
  checkField,
  sectionHeading,
} from './templateKit'

/** 인적사항 4칸 (라벨/값 × 2) */
const INFO = [96, 241, 96, 241]
/** 계약 조건 2칸 */
const TERMS = [120, 554]
/** 임금 구성 4칸 */
const WAGE = [170, 170, 170, 164]
/** 4대보험 4칸 */
const INS = [168, 169, 169, 168]
/** 서명 2칸 */
const SIGN = [337, 337]

const PARTY_TABLE = table('parties', [
  row([headCell(INFO, 0, 1, '사업주 (사용자)'), headCell(INFO, 2, 3, '근로자')]),
  row([
    labelCell(INFO, 0, 0, '성명'),
    cell(INFO, 1, 1, textField('사업주명')),
    labelCell(INFO, 2, 2, '성명'),
    cell(INFO, 3, 3, textField('근로자명')),
  ]),
  row([
    labelCell(INFO, 0, 0, '사업자등록번호'),
    cell(INFO, 1, 1, textField('사업자등록번호')),
    labelCell(INFO, 2, 2, '생년월일'),
    cell(INFO, 3, 3, dateField('생년월일')),
  ]),
  row([
    labelCell(INFO, 0, 0, '주소'),
    cell(INFO, 1, 1, textField('사업주주소')),
    labelCell(INFO, 2, 2, '주소'),
    cell(INFO, 3, 3, textField('근로자주소')),
  ]),
  row([
    labelCell(INFO, 0, 0, '연락처'),
    cell(INFO, 1, 1, textField('사업주연락처')),
    labelCell(INFO, 2, 2, '연락처'),
    cell(INFO, 3, 3, textField('근로자연락처')),
  ]),
])

const TERMS_TABLE = table('terms', [
  row([
    labelCell(TERMS, 0, 0, '계약기간'),
    cell(
      TERMS,
      1,
      1,
      `<p>${dateField('계약시작일', '150px')} 부터 &nbsp; ${dateField('계약종료일', '150px')} 까지</p>`,
      { raw: true, align: 'left' },
    ),
  ]),
  row([labelCell(TERMS, 0, 0, '근무장소'), cell(TERMS, 1, 1, textField('근무장소'))]),
  row([labelCell(TERMS, 0, 0, '업무내용'), cell(TERMS, 1, 1, textField('업무내용'))]),
  row([labelCell(TERMS, 0, 0, '소정근로시간'), cell(TERMS, 1, 1, textField('근로시간'))]),
  row([labelCell(TERMS, 0, 0, '휴게시간'), cell(TERMS, 1, 1, textField('휴게시간'))]),
  row([labelCell(TERMS, 0, 0, '휴일'), cell(TERMS, 1, 1, textField('휴일'))]),
])

const WAGE_TABLE = table('wage', [
  row([
    headCell(WAGE, 0, 0, '임금 항목'),
    headCell(WAGE, 1, 1, '금액(원)'),
    headCell(WAGE, 2, 2, '지급일'),
    headCell(WAGE, 3, 3, '비고'),
  ]),
  row([
    cell(WAGE, 0, 0, '기본급', { style: LBL, align: 'left' }),
    cell(WAGE, 1, 1, numberField('기본급')),
    cell(WAGE, 2, 2, '매월 25일'),
    cell(WAGE, 3, 3, '월 소정근로시간 기준'),
  ]),
  row([
    cell(WAGE, 0, 0, '식대', { style: LBL, align: 'left' }),
    cell(WAGE, 1, 1, numberField('식대')),
    cell(WAGE, 2, 2, '매월 25일'),
    cell(WAGE, 3, 3, '비과세 (월 20만원 한도)'),
  ]),
  row([
    cell(WAGE, 0, 0, '직책수당', { style: LBL, align: 'left' }),
    cell(WAGE, 1, 1, numberField('직책수당')),
    cell(WAGE, 2, 2, '매월 25일'),
    cell(WAGE, 3, 3, '팀장 직책 수행'),
  ]),
  row([
    cell(WAGE, 0, 0, '연장근로수당', { style: LBL, align: 'left' }),
    cell(WAGE, 1, 1, numberField('연장근로수당')),
    cell(WAGE, 2, 2, '매월 25일'),
    cell(WAGE, 3, 3, '통상시급 × 1.5, 월 12시간 기준'),
  ]),
  row([
    cell(WAGE, 0, 0, '기타수당', { style: LBL, align: 'left' }),
    cell(WAGE, 1, 1, numberField('기타수당')),
    cell(WAGE, 2, 2, '매월 25일'),
    cell(WAGE, 3, 3, '해당 시 지급'),
  ]),
  row([
    cell(WAGE, 0, 0, '월 합계', { style: SUM, align: 'left' }),
    cell(WAGE, 1, 1, '<strong>{{월급여합계}}</strong>', { style: SUM, align: 'right', raw: true }),
    cell(WAGE, 2, 2, '매월 25일', { style: SUM }),
    cell(WAGE, 3, 3, '4대보험 근로자 부담분 공제 후 지급', { style: SUM }),
  ]),
])

const INSURANCE_TABLE = table('insurance', [
  row([headCell(INS, 0, 3, '4대보험 가입 확인 (가입 항목 체크)', { style: HEAD_SOFT })]),
  row([
    cell(INS, 0, 0, checkField('국민연금', '국민연금')),
    cell(INS, 1, 1, checkField('건강보험', '건강보험')),
    cell(INS, 2, 2, checkField('고용보험', '고용보험')),
    cell(INS, 3, 3, checkField('산재보험', '산재보험')),
  ]),
])

const ARTICLES = [
  ['제1조 (목적)', '이 계약은 「근로기준법」 제17조에 따라 근로조건과 임금을 정함을 목적으로 한다.'],
  [
    '제2조 (근무장소·업무)',
    '근로자는 사업주가 지정한 근무장소에서 상단 표의 업무를 성실히 수행하며, 업무 변경 시 사업주는 근로자와 협의한다.',
  ],
  [
    '제3조 (근로시간)',
    '소정근로시간은 1일 8시간, 1주 40시간으로 한다. 연장근로는 근로자의 동의를 받아 실시하고 법정 수당을 지급한다.',
  ],
  ['제4조 (휴게·휴일)', '휴게시간은 근로시간 중 1시간으로 하며, 주휴일은 일요일로 한다.'],
  [
    '제5조 (임금)',
    '임금은 상단 임금 구성표와 같이 매월 25일에 지급한다. 지급일이 휴일인 경우 그 전일에 지급하며, 퇴직 시에는 퇴직일로부터 14일 이내에 정산한다.',
  ],
  [
    '제6조 (4대보험)',
    '사업주는 근로자를 국민연금·건강보험·고용보험·산재보험에 가입시키고, 법령이 정한 사업주 부담분을 부담한다.',
  ],
  [
    '제7조 (계약 해지)',
    '근로자 또는 사업주는 상대방에게 30일 전에 서면으로 통지하고 이 계약을 해지할 수 있다. 다만 「근로기준법」 제26조의 예외 사유가 있으면 그러하지 아니하다.',
  ],
  ['제8조 (기타)', '이 계약에 정하지 않은 사항은 「근로기준법」 및 관계 법령과 취업규칙에 따른다.'],
]

const ARTICLE_BLOCK = ARTICLES.map(
  ([head, body]) => `<p><strong>${head}</strong> ${body}</p>`,
).join('')

const SIGN_TABLE = table('sign', [
  row([
    cell(SIGN, 0, 1, `<p style="text-align: center">작성일 ${dateField('작성일', '150px')}</p>`, {
      raw: true,
    }),
  ]),
  row([
    cell(
      SIGN,
      0,
      0,
      '<p style="text-align: center">사업주&nbsp; (주)대한테크 대표이사 김대한&nbsp;&nbsp;<strong><span style="color: rgb(185, 28, 28)">(인)</span></strong></p>',
      { raw: true, align: 'center' },
    ),
    cell(SIGN, 1, 1, '<p>근로자&nbsp; 홍길동&nbsp;&nbsp;(서명 또는 인)</p>', { raw: true, align: 'center' }),
  ]),
])

export const EMPLOYMENT_CONTRACT_TEMPLATE_HTML = [
  title('표 준 근 로 계 약 서'),
  subtitle('(주)대한테크 · 기간의 정함이 있는 근로계약'),
  metaLine('계약번호 {{계약번호}} · 작성일 {{작성일}}'),
  PARTY_TABLE,
  TERMS_TABLE,
  sectionHeading('임금 구성 항목'),
  WAGE_TABLE,
  INSURANCE_TABLE,
  sectionHeading('계약 조항'),
  ARTICLE_BLOCK,
  SIGN_TABLE,
].join('\n')

export const EMPLOYMENT_CONTRACT_DATA = {
  계약번호: 'LC-2026-0031',
  작성일: '2026-12-17',
  월급여합계: '3,750,000',
}

export const EMPLOYMENT_CONTRACT_DATA_TEXT = JSON.stringify(EMPLOYMENT_CONTRACT_DATA, null, 2)

export const EMPLOYMENT_CONTRACT_FIELD_DEFAULTS = {
  사업주명: '(주)대한테크',
  근로자명: '홍길동',
  사업자등록번호: '123-45-67890',
  생년월일: '1990-01-01',
  사업주주소: '서울특별시 은평구 통일로 123, 4층',
  근로자주소: '서울특별시 은평구 수색로 100, 101동 1001호',
  사업주연락처: '02-1234-5678',
  근로자연락처: '010-2345-6789',
  계약시작일: '2027-01-01',
  계약종료일: '2027-12-31',
  근무장소: '서울특별시 은평구 통일로 123, 4층 (주)대한테크 본사',
  업무내용: '3D 프린팅 장비 유지보수 및 기술지원',
  근로시간: '1일 8시간 (09:00~18:00), 1주 40시간',
  휴게시간: '12:00~13:00 (1시간)',
  휴일: '매주 토·일요일, 근로자의 날',
  기본급: '3000000',
  식대: '200000',
  직책수당: '300000',
  연장근로수당: '250000',
  기타수당: '0',
  국민연금: true,
  건강보험: true,
  고용보험: true,
  산재보험: true,
  작성일: '2026-12-17',
}

/** 사업주 서명란 위 직인 + `사본 (COPY)` 대각선 반복 워터마크 */
export const EMPLOYMENT_CONTRACT_OVERLAY = {
  showStamp: true,
  showWatermark: true,
  stamps: [{ seal: 'personal', name: '사업주 인장', x: 20, y: 76.4, size: 36, opacity: 0.92, rotation: -9 }],
  watermark: { text: '사본 (COPY)', mode: 'tiled', size: 46, opacity: 0.09, rotation: -30, color: '#334155' },
}
