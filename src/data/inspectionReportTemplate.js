/**
 * 프로젝트 검수확인서 · 월간 보고서 (복합 매트릭스)
 *
 * 프로젝트 개요 → 단계별 산출물 검수 매트릭스(목표·실적·달성률·판정·비고)
 * → 이슈/리스크 표 → 종합 판정·검수 의견 → 서명란.
 * 검수기관 직인이 서명란에 겹치고 `검수용` 워터마크가 깔립니다.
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
  sectionHeading,
} from './templateKit'

/** 개요 4칸 */
const OVERVIEW = [120, 217, 120, 217]
/** 검수 매트릭스 6칸 */
const MATRIX = [150, 118, 118, 66, 80, 142]
/** 이슈/리스크 6칸 */
const ISSUE = [40, 90, 250, 90, 140, 64]
/** 종합 판정 2칸 */
const SUMMARY = [120, 554]
/** 서명 4칸 */
const SIGN = [86, 251, 86, 251]

const STAGES = ['요구사항 정의서', '상세 설계서', '구현 결과물', '통합 테스트', '납품·이관']

const OVERVIEW_TABLE = table('overview', [
  row([
    labelCell(OVERVIEW, 0, 0, '프로젝트명'),
    cell(OVERVIEW, 1, 1, textField('프로젝트명')),
    labelCell(OVERVIEW, 2, 2, '발주처'),
    cell(OVERVIEW, 3, 3, textField('발주처')),
  ]),
  row([
    labelCell(OVERVIEW, 0, 0, '수행기관'),
    cell(OVERVIEW, 1, 1, textField('수행기관')),
    labelCell(OVERVIEW, 2, 2, '계약금액'),
    cell(OVERVIEW, 3, 3, textField('계약금액')),
  ]),
  row([
    labelCell(OVERVIEW, 0, 0, '사업기간'),
    cell(OVERVIEW, 1, 1, textField('사업기간')),
    labelCell(OVERVIEW, 2, 2, '검수일'),
    cell(OVERVIEW, 3, 3, dateField('검수일')),
  ]),
])

const MATRIX_TABLE = table('matrix', [
  row([
    headCell(MATRIX, 0, 0, '검수 항목'),
    headCell(MATRIX, 1, 1, '목표'),
    headCell(MATRIX, 2, 2, '실적'),
    headCell(MATRIX, 3, 3, '달성률'),
    headCell(MATRIX, 4, 4, '판정'),
    headCell(MATRIX, 5, 5, '비고'),
  ]),
  ...STAGES.map((stage, index) => {
    const no = index + 1
    return row([
      cell(MATRIX, 0, 0, stage, { style: LBL, align: 'left' }),
      cell(MATRIX, 1, 1, textField(`목표${no}`)),
      cell(MATRIX, 2, 2, textField(`실적${no}`)),
      cell(MATRIX, 3, 3, numberField(`달성률${no}`, '100%', '0')),
      cell(MATRIX, 4, 4, selectField(`판정${no}`, ['적합', '보완 필요', '부적합'], '판정')),
      cell(MATRIX, 5, 5, textField(`비고${no}`)),
    ])
  }),
])

const ISSUE_TABLE = table('issue', [
  row([
    headCell(ISSUE, 0, 0, 'No'),
    headCell(ISSUE, 1, 1, '구분'),
    headCell(ISSUE, 2, 2, '내용'),
    headCell(ISSUE, 3, 3, '영향도'),
    headCell(ISSUE, 4, 4, '조치 계획'),
    headCell(ISSUE, 5, 5, '상태'),
  ]),
  ...[1, 2, 3].map((no) =>
    row([
      cell(ISSUE, 0, 0, String(no), { style: SUM }),
      cell(ISSUE, 1, 1, selectField(`리스크구분${no}`, ['일정', '품질', '범위', '기타'], '구분')),
      cell(ISSUE, 2, 2, textField(`리스크내용${no}`)),
      cell(ISSUE, 3, 3, selectField(`영향도${no}`, ['상', '중', '하'], '영향도')),
      cell(ISSUE, 4, 4, textField(`조치${no}`)),
      cell(ISSUE, 5, 5, selectField(`리스크상태${no}`, ['완료', '진행 중', '미해결'], '상태')),
    ]),
  ),
])

const SUMMARY_TABLE = table('summary', [
  row([
    labelCell(SUMMARY, 0, 0, '평균 달성률'),
    cell(SUMMARY, 1, 1, '{{달성률평균}}', { style: SUM, align: 'right' }),
  ]),
  row([
    labelCell(SUMMARY, 0, 0, '종합 판정'),
    cell(SUMMARY, 1, 1, selectField('종합판정', ['적합', '조건부 적합', '부적합'], '종합 판정 선택')),
  ]),
  row([labelCell(SUMMARY, 0, 0, '검수 의견'), cell(SUMMARY, 1, 1, textField('검수의견'))]),
  row([labelCell(SUMMARY, 0, 0, '특이사항'), cell(SUMMARY, 1, 1, textField('특이사항'))]),
])

const SIGN_TABLE = table('sign', [
  row([
    labelCell(SIGN, 0, 0, '검수자'),
    cell(SIGN, 1, 1, textField('검수자')),
    labelCell(SIGN, 2, 2, '소속·직위'),
    cell(SIGN, 3, 3, textField('소속직위')),
  ]),
  row([
    labelCell(SIGN, 0, 0, '검수일'),
    cell(SIGN, 1, 1, dateField('검수확인일')),
    labelCell(SIGN, 2, 2, '검수기관'),
    cell(SIGN, 3, 3, textField('검수기관')),
  ]),
  row([
    labelCell(SIGN, 0, 0, '기관 확인'),
    cell(
      SIGN,
      1,
      3,
      '<p style="text-align: right">(주)대한테크 검수위원회&nbsp;&nbsp;<strong><span style="color: rgb(185, 28, 28)">(인)</span></strong></p>',
      { raw: true, align: 'right' },
    ),
  ]),
])

export const INSPECTION_REPORT_TEMPLATE_HTML = [
  title('프로젝트 검수확인서'),
  subtitle('월간 수행 보고 겸용 · 산출물 단계별 검수'),
  metaLine('검수번호 {{검수번호}} · 보고 기준일 {{보고일}}'),
  OVERVIEW_TABLE,
  sectionHeading('1. 단계별 산출물 검수 매트릭스'),
  MATRIX_TABLE,
  sectionHeading('2. 이슈 · 리스크'),
  ISSUE_TABLE,
  sectionHeading('3. 종합 판정'),
  SUMMARY_TABLE,
  SIGN_TABLE,
].join('\n')

export const INSPECTION_REPORT_DATA = {
  검수번호: 'IR-2026-045',
  보고일: '2026-12-17',
  달성률평균: '96%',
}

export const INSPECTION_REPORT_DATA_TEXT = JSON.stringify(INSPECTION_REPORT_DATA, null, 2)

export const INSPECTION_REPORT_FIELD_DEFAULTS = {
  프로젝트명: '스마트 팩토리 3D 프린팅 라인 구축',
  발주처: '한빛물산(주)',
  수행기관: '(주)대한테크',
  계약금액: '₩ 148,000,000 (VAT 별도)',
  사업기간: '2026-07-01 ~ 2026-12-31',
  검수일: '2026-12-17',
  목표1: '요구사항 100% 정의',
  실적1: '요구사항 42건 정의',
  달성률1: '100',
  판정1: '적합',
  비고1: '발주처 확인 완료',
  목표2: '설계 검토 승인',
  실적2: '설계 3차 승인',
  달성률2: '100',
  판정2: '적합',
  비고2: '',
  목표3: '라인 2개 라인 가동',
  실적3: '2개 라인 가동',
  달성률3: '100',
  판정3: '적합',
  비고3: '현장 설치 완료',
  목표4: '테스트 통과율 95%',
  실적4: '통과율 97.4%',
  달성률4: '102',
  판정4: '적합',
  비고4: '결함 3건 조치 완료',
  목표5: '납품·이관 완료',
  실적5: '문서 이관 완료',
  달성률5: '90',
  판정5: '보완 필요',
  비고5: '운영 매뉴얼 보완 중',
  리스크구분1: '일정',
  리스크내용1: '센서 모듈 입고 지연 (5일)',
  영향도1: '중',
  조치1: '대체 부품으로 선시공 후 교체',
  리스크상태1: '완료',
  리스크구분2: '품질',
  리스크내용2: '프린터 2호기 출력 편차 발생',
  영향도2: '상',
  조치2: '캘리브레이션 재수행 및 펌웨어 업데이트',
  리스크상태2: '진행 중',
  리스크구분3: '범위',
  리스크내용3: '운영 매뉴얼 한글화 범위 확대 요청',
  영향도3: '하',
  조치3: '추가 견적 후 협의',
  리스크상태3: '미해결',
  종합판정: '조건부 적합',
  검수의견: '산출물 전반 적합. 납품 문서(운영 매뉴얼) 보완 후 최종 승인',
  특이사항: '보완 기한 2026-12-31, 미이행 시 하자보수 기간 연장',
  검수자: '정검수',
  소속직위: '품질보증팀 수석',
  검수확인일: '2026-12-18',
  검수기관: '(주)대한테크 검수위원회',
}

/** 검수기관 확인란 위 직인 + `검수용` 워터마크 */
export const INSPECTION_REPORT_OVERLAY = {
  showStamp: true,
  showWatermark: true,
  stamps: [{ seal: 'square', name: '검수기관 직인', x: 73.5, y: 76, size: 38, opacity: 0.92, rotation: -6 }],
  watermark: { text: '검수용', mode: 'single', size: 128, opacity: 0.11, rotation: -24, color: '#0f766e' },
}
