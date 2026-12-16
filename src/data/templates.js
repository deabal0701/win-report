/**
 * 앱에서 여는 문서 템플릿 목록.
 * 메인 화면(`/`)의 리포트 목록 카드와 편집기 헤더의 템플릿 선택기가 이 목록을 함께 씁니다.
 * 새 템플릿을 추가하려면 여기에 한 항목만 추가하면 됩니다.
 *
 * - id            : 주소의 `?template=<id>`
 * - label         : 문서 이름
 * - badge         : 목록 카드의 분류 배지 (비즈니스 / 국세청 서식 …)
 * - description   : 목록 카드의 한 줄 설명
 * - meta          : 목록 카드의 보조 정보 (용지·쪽수 등)
 * - html          : 편집기에 들어가는 본문 HTML (표 · {{변수}} · 폼 컴포넌트)
 * - data/dataText : {{변수}}에 연결되는 샘플 JSON
 * - fieldDefaults : 폼 컴포넌트에 미리 채워 둘 값
 * - cssClass      : 문서 전용 스타일 클래스 (style.css / exportCss.js 의 같은 이름 규칙)
 * - overlay       : 이 서식을 열 때 함께 얹히는 도장(직인) · 배경 워터마크 기본값
 */
import { SAMPLE_TEMPLATE_HTML, SAMPLE_DATA, SAMPLE_DATA_TEXT } from './sampleTemplate'
import {
  WITHHOLDING_TEMPLATE_HTML,
  WITHHOLDING_DATA,
  WITHHOLDING_DATA_TEXT,
  WITHHOLDING_FIELD_DEFAULTS,
} from './withholdingTemplate'
import {
  RETIREMENT_TEMPLATE_HTML,
  RETIREMENT_DATA,
  RETIREMENT_DATA_TEXT,
  RETIREMENT_FIELD_DEFAULTS,
  RETIREMENT_OVERLAY,
} from './retirementWithholdingTemplate'
import {
  BUSINESS_TEMPLATE_HTML,
  BUSINESS_DATA,
  BUSINESS_DATA_TEXT,
  BUSINESS_FIELD_DEFAULTS,
  BUSINESS_OVERLAY,
} from './businessWithholdingTemplate'
import {
  OTHER_TEMPLATE_HTML,
  OTHER_DATA,
  OTHER_DATA_TEXT,
  OTHER_FIELD_DEFAULTS,
  OTHER_OVERLAY,
} from './otherWithholdingTemplate'
import {
  INTEREST_TEMPLATE_HTML,
  INTEREST_DATA,
  INTEREST_DATA_TEXT,
  INTEREST_FIELD_DEFAULTS,
  INTEREST_OVERLAY,
} from './interestDividendWithholdingTemplate'
import {
  DAILY_TEMPLATE_HTML,
  DAILY_DATA,
  DAILY_DATA_TEXT,
  DAILY_FIELD_DEFAULTS,
  DAILY_OVERLAY,
} from './dailyLaborWithholdingTemplate'
import {
  DAILY_SUBMIT_TEMPLATE_HTML,
  DAILY_SUBMIT_DATA,
  DAILY_SUBMIT_DATA_TEXT,
  DAILY_SUBMIT_FIELD_DEFAULTS,
  DAILY_SUBMIT_OVERLAY,
} from './dailyLaborSubmitTemplate'
import {
  PURCHASE_ORDER_TEMPLATE_HTML,
  PURCHASE_ORDER_DATA,
  PURCHASE_ORDER_DATA_TEXT,
  PURCHASE_ORDER_FIELD_DEFAULTS,
  PURCHASE_ORDER_OVERLAY,
} from './purchaseOrderTemplate'
import {
  EXPENSE_APPROVAL_TEMPLATE_HTML,
  EXPENSE_APPROVAL_DATA,
  EXPENSE_APPROVAL_DATA_TEXT,
  EXPENSE_APPROVAL_FIELD_DEFAULTS,
  EXPENSE_APPROVAL_OVERLAY,
} from './expenseApprovalTemplate'
import {
  EMPLOYMENT_CONTRACT_TEMPLATE_HTML,
  EMPLOYMENT_CONTRACT_DATA,
  EMPLOYMENT_CONTRACT_DATA_TEXT,
  EMPLOYMENT_CONTRACT_FIELD_DEFAULTS,
  EMPLOYMENT_CONTRACT_OVERLAY,
} from './employmentContractTemplate'
import {
  INSPECTION_REPORT_TEMPLATE_HTML,
  INSPECTION_REPORT_DATA,
  INSPECTION_REPORT_DATA_TEXT,
  INSPECTION_REPORT_FIELD_DEFAULTS,
  INSPECTION_REPORT_OVERLAY,
} from './inspectionReportTemplate'

export const BLANK_TEMPLATE_HTML = `
<h1 style="text-align: center">새 문서</h1>
<p>여기에 내용을 입력하세요. 왼쪽 팔레트의 입력 컴포넌트를 끌어다 놓으면 값이 들어갈 자리를 만들 수 있습니다.</p>
<p></p>
`.trim()

export const TEMPLATES = [
  {
    id: 'quote',
    label: '견적서',
    badge: '비즈니스',
    description: '색상 표 머리글 · 항목/합계 · {{변수}} 바인딩 예시',
    meta: 'A4 1쪽 · 변수 16개',
    cssClass: '',
    html: SAMPLE_TEMPLATE_HTML,
    data: SAMPLE_DATA,
    dataText: SAMPLE_DATA_TEXT,
    fieldDefaults: {},
  },
  {
    id: 'withholding',
    label: '근로소득 원천징수영수증 (1쪽)',
    badge: '국세청 서식',
    description: '국세청 [별지 제24호서식(1)] 1쪽 — 표제부 · Ⅰ 근무처별 소득명세 · Ⅱ 비과세 및 감면소득 · Ⅲ 세액명세',
    meta: 'A4 1쪽 · 항목 번호대로 매핑된 값 칸 54개',
    cssClass: 'doc-withholding',
    html: WITHHOLDING_TEMPLATE_HTML,
    data: WITHHOLDING_DATA,
    dataText: WITHHOLDING_DATA_TEXT,
    fieldDefaults: WITHHOLDING_FIELD_DEFAULTS,
  },
  {
    id: 'retirement-withholding',
    label: '퇴직소득 원천징수영수증 (1쪽)',
    badge: '국세청 서식',
    description:
      '국세청 [별지 제24호서식(2)] 앞쪽 — 표제부 · 퇴직급여현황 ⑬~⑱ · 근속연수 ⑲~㉗ · 과세표준·세액계산 ㉘~㊲ · 이연퇴직소득세액 ㊳~㊷ · 납부명세 ㊸~㊻',
    meta: 'A4 1쪽 · 항목 번호대로 매핑된 값 칸 92개',
    cssClass: 'doc-retirement',
    html: RETIREMENT_TEMPLATE_HTML,
    data: RETIREMENT_DATA,
    dataText: RETIREMENT_DATA_TEXT,
    fieldDefaults: RETIREMENT_FIELD_DEFAULTS,
    overlay: RETIREMENT_OVERLAY,
  },
  {
    id: 'business-withholding',
    label: '거주자의 사업소득 원천징수영수증 (1쪽)',
    badge: '국세청 서식',
    description:
      '국세청 [별지 제23호서식(2)] <개정 2026. 3. 20.> — 표제부 · 징수의무자/소득자 ①~⑪ · 업종구분 ⑫ · 지급명세 ⑬~⑲ 14줄(3.3% 원천징수)',
    meta: 'A4 1쪽 · 지급 14줄 · 값 칸 161개',
    cssClass: 'doc-business',
    html: BUSINESS_TEMPLATE_HTML,
    data: BUSINESS_DATA,
    dataText: BUSINESS_DATA_TEXT,
    fieldDefaults: BUSINESS_FIELD_DEFAULTS,
    overlay: BUSINESS_OVERLAY,
  },
  {
    id: 'other-withholding',
    label: '거주자의 기타소득 원천징수영수증 (1쪽)',
    badge: '국세청 서식',
    description:
      '국세청 [별지 제23호서식(4)] <개정 2026. 3. 20.> — 표제부 · 징수의무자/소득자 ①~⑧ · 소득구분코드 ⑨ 체크 · 지급내역 ⑩~⑳ 16줄(필요경비 60%·세율 20%)',
    meta: 'A4 1쪽 · 지급 16줄 · 값 칸 257개',
    cssClass: 'doc-other',
    html: OTHER_TEMPLATE_HTML,
    data: OTHER_DATA,
    dataText: OTHER_DATA_TEXT,
    fieldDefaults: OTHER_FIELD_DEFAULTS,
    overlay: OTHER_OVERLAY,
  },
  {
    id: 'interest-dividend-withholding',
    label: '이자·배당소득 원천징수영수증 (1쪽)',
    badge: '국세청 서식',
    description:
      '국세청 [별지 제23호서식(1)] <개정 2026. 5. 22.> — 표제부 · 징수의무자 ①~⑤ / 소득자 ⑥~⑬ · 지급명세 ⑭~㉚ 9줄(이자 15.4% 원천징수)',
    meta: 'A4 1쪽 · 지급 9줄 · 값 칸 204개',
    cssClass: 'doc-interest',
    html: INTEREST_TEMPLATE_HTML,
    data: INTEREST_DATA,
    dataText: INTEREST_DATA_TEXT,
    fieldDefaults: INTEREST_FIELD_DEFAULTS,
    overlay: INTEREST_OVERLAY,
  },
  {
    id: 'daily-labor-withholding',
    label: '일용근로소득 지급명세서 (1쪽)',
    badge: '국세청 서식',
    description:
      '국세청 [별지 제24호서식(3)] <개정 2023. 3. 20.> — 원천징수의무자 ①~⑥ / 소득자 ⑦~⑩ · ⑪ 귀속연도 · ⑫ 지급월 12칸 · 근무내역 ⑬~⑲ 16줄(일 15만원 공제 후 2.7% 원천징수)',
    meta: 'A4 1쪽 · 근무 16줄 · 값 칸 140개',
    cssClass: 'doc-daily',
    html: DAILY_TEMPLATE_HTML,
    data: DAILY_DATA,
    dataText: DAILY_DATA_TEXT,
    fieldDefaults: DAILY_FIELD_DEFAULTS,
    overlay: DAILY_OVERLAY,
  },
  {
    id: 'daily-labor-submit',
    label: '일용근로소득 지급명세서 · 지급자제출용 (1쪽)',
    badge: '국세청 서식',
    description:
      '국세청 [별지 제24호서식(4)] <개정 2023. 3. 20.> — 지급자 ①~⑦ · ➊ 월별 원천징수 집계현황 ⑧~⑮ · ➋ 소득자 인적사항 및 지급내용 ⑯~㉗ 10줄',
    meta: 'A4 1쪽 · 소득자 10줄 · 값 칸 143개',
    cssClass: 'doc-daily-submit',
    html: DAILY_SUBMIT_TEMPLATE_HTML,
    data: DAILY_SUBMIT_DATA,
    dataText: DAILY_SUBMIT_DATA_TEXT,
    fieldDefaults: DAILY_SUBMIT_FIELD_DEFAULTS,
    overlay: DAILY_SUBMIT_OVERLAY,
  },
  {
    id: 'purchase-order',
    label: '발주서 · 거래명세서',
    badge: '비즈니스',
    description: '공급자/수주자 2단 정보 · 다중 품목표(규격·단위·수량·단가·세액) · 검수 확인 · 공급자 직인',
    meta: 'A4 1쪽 · 품목 4행 · 직인 + 원본 워터마크',
    cssClass: 'doc-form doc-purchase',
    html: PURCHASE_ORDER_TEMPLATE_HTML,
    data: PURCHASE_ORDER_DATA,
    dataText: PURCHASE_ORDER_DATA_TEXT,
    fieldDefaults: PURCHASE_ORDER_FIELD_DEFAULTS,
    overlay: PURCHASE_ORDER_OVERLAY,
  },
  {
    id: 'expense-approval',
    label: '지출결의서 · 품의서',
    badge: '비즈니스',
    description: '5단 결재선 · 예산 대비 집행 비교 · 지출 내역 · 증빙 체크리스트 · 지급 확인 직인',
    meta: 'A4 1쪽 · 결재선 5단 · 대외비 워터마크',
    cssClass: 'doc-form doc-expense',
    html: EXPENSE_APPROVAL_TEMPLATE_HTML,
    data: EXPENSE_APPROVAL_DATA,
    dataText: EXPENSE_APPROVAL_DATA_TEXT,
    fieldDefaults: EXPENSE_APPROVAL_FIELD_DEFAULTS,
    overlay: EXPENSE_APPROVAL_OVERLAY,
  },
  {
    id: 'employment-contract',
    label: '표준 근로계약서',
    badge: '인사 서식',
    description: '인적사항 · 근로조건 · 임금 구성항목 상세 · 4대보험 · 제1~8조 · 사업주 직인',
    meta: 'A4 1쪽 · 조항 8개 · 사본 워터마크',
    cssClass: 'doc-form doc-contract',
    html: EMPLOYMENT_CONTRACT_TEMPLATE_HTML,
    data: EMPLOYMENT_CONTRACT_DATA,
    dataText: EMPLOYMENT_CONTRACT_DATA_TEXT,
    fieldDefaults: EMPLOYMENT_CONTRACT_FIELD_DEFAULTS,
    overlay: EMPLOYMENT_CONTRACT_OVERLAY,
  },
  {
    id: 'inspection-report',
    label: '프로젝트 검수확인서',
    badge: '프로젝트',
    description: '프로젝트 개요 · 단계별 산출물 검수 매트릭스 · 이슈/리스크 · 종합 판정 · 검수기관 직인',
    meta: 'A4 1쪽 · 검수 5단계 · 검수용 워터마크',
    cssClass: 'doc-form doc-inspection',
    html: INSPECTION_REPORT_TEMPLATE_HTML,
    data: INSPECTION_REPORT_DATA,
    dataText: INSPECTION_REPORT_DATA_TEXT,
    fieldDefaults: INSPECTION_REPORT_FIELD_DEFAULTS,
    overlay: INSPECTION_REPORT_OVERLAY,
  },
  {
    id: 'blank',
    label: '새 빈 문서',
    badge: '빈 문서',
    description: '서식 없이 A4 한 장에서 시작합니다.',
    meta: 'A4 1쪽',
    cssClass: '',
    html: BLANK_TEMPLATE_HTML,
    data: {},
    dataText: '{}',
    fieldDefaults: {},
  },
]

export const DEFAULT_TEMPLATE_ID = 'quote'

export function getTemplate(id) {
  return TEMPLATES.find((template) => template.id === id) || null
}
