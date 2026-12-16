/**
 * 발주서 · 거래명세서 (복합)
 *
 * 공급자/수주자 2단 정보표 → 납기·결제조건 → 다중 품목표(규격·단위·수량·단가·공급가액·세액·비고)
 * → 합계 → 특기사항 → 검수 확인 + 공급자 날인란.
 * 날인란 위에는 법인직인 오버레이가, 종이 전체에는 `원본` 워터마크가 미리 얹혀 있습니다.
 */
import {
  A4_WIDTH,
  LBL,
  SUM,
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
} from './templateKit'

/** 2단 정보표 · 서명표 (라벨/값 × 2) */
const INFO = [86, 251, 86, 251]
/** 품목표 9칸: No · 품명 · 규격 · 단위 · 수량 · 단가 · 공급가액 · 세액 · 비고 */
const ITEM = [34, 96, 96, 34, 40, 78, 96, 88, 112]
const NOTE = [A4_WIDTH]

const ITEM_ROWS = [1, 2, 3, 4].map((no) =>
  row([
    cell(ITEM, 0, 0, String(no), { style: SUM }),
    cell(ITEM, 1, 1, textField(`품명${no}`)),
    cell(ITEM, 2, 2, textField(`규격${no}`)),
    cell(ITEM, 3, 3, selectField(`단위${no}`, ['EA', 'SET', 'BOX', 'M', 'KG'], '단위')),
    cell(ITEM, 4, 4, numberField(`수량${no}`)),
    cell(ITEM, 5, 5, numberField(`단가${no}`)),
    cell(ITEM, 6, 6, numberField(`공급가액${no}`)),
    cell(ITEM, 7, 7, numberField(`세액${no}`)),
    cell(ITEM, 8, 8, textField(`비고${no}`)),
  ]),
)

const ITEM_TABLE = table('items', [
  row([
    headCell(ITEM, 0, 0, 'No.'),
    headCell(ITEM, 1, 1, '품명'),
    headCell(ITEM, 2, 2, '규격'),
    headCell(ITEM, 3, 3, '단위'),
    headCell(ITEM, 4, 4, '수량'),
    headCell(ITEM, 5, 5, '단가(원)'),
    headCell(ITEM, 6, 6, '공급가액(원)'),
    headCell(ITEM, 7, 7, '세액(원)'),
    headCell(ITEM, 8, 8, '비고'),
  ]),
  ...ITEM_ROWS,
  row([
    cell(ITEM, 0, 5, '공급가액 계', { style: SUM, align: 'right' }),
    cell(ITEM, 6, 6, '{{공급가액합계}}', { style: SUM, align: 'right' }),
    cell(ITEM, 7, 7, '{{세액합계}}', { style: SUM, align: 'right' }),
    cell(ITEM, 8, 8, 'VAT 포함', { style: SUM }),
  ]),
  row([
    cell(ITEM, 0, 3, '합계금액 (원)', { style: 'background-color: rgb(30, 58, 138); color: rgb(255, 255, 255)' }),
    cell(ITEM, 4, 8, `<strong>{{합계금액}}</strong>`, {
      style: 'background-color: rgb(30, 58, 138); color: rgb(255, 255, 255)',
      align: 'right',
      raw: true,
    }),
  ]),
])

const PARTY_TABLE = table('parties', [
  row([headCell(INFO, 0, 1, '공급자 (공급책임자)'), headCell(INFO, 2, 3, '수주자 · 발주처')]),
  row([
    labelCell(INFO, 0, 0, '상호'),
    cell(INFO, 1, 1, textField('공급자상호')),
    labelCell(INFO, 2, 2, '상호'),
    cell(INFO, 3, 3, textField('수주자상호')),
  ]),
  row([
    labelCell(INFO, 0, 0, '대표자'),
    cell(INFO, 1, 1, textField('공급자대표자')),
    labelCell(INFO, 2, 2, '대표자'),
    cell(INFO, 3, 3, textField('수주자대표자')),
  ]),
  row([
    labelCell(INFO, 0, 0, '사업자등록번호'),
    cell(INFO, 1, 1, textField('공급자사업자번호')),
    labelCell(INFO, 2, 2, '사업자등록번호'),
    cell(INFO, 3, 3, textField('수주자사업자번호')),
  ]),
  row([
    labelCell(INFO, 0, 0, '주소'),
    cell(INFO, 1, 1, textField('공급자주소')),
    labelCell(INFO, 2, 2, '주소'),
    cell(INFO, 3, 3, textField('수주자주소')),
  ]),
  row([
    labelCell(INFO, 0, 0, '담당자'),
    cell(INFO, 1, 1, textField('공급자담당자')),
    labelCell(INFO, 2, 2, '담당자'),
    cell(INFO, 3, 3, textField('수주자담당자')),
  ]),
  row([
    labelCell(INFO, 0, 0, '연락처'),
    cell(INFO, 1, 1, textField('공급자연락처')),
    labelCell(INFO, 2, 2, '연락처'),
    cell(INFO, 3, 3, textField('수주자연락처')),
  ]),
  row([
    labelCell(INFO, 0, 0, '납기일'),
    cell(INFO, 1, 1, dateField('납기일')),
    labelCell(INFO, 2, 2, '결제조건'),
    cell(INFO, 3, 3, selectField('결제조건', ['현금 즉시', '계좌이체 30일', '어음 60일', '카드 결제'], '결제조건')),
  ]),
  row([
    labelCell(INFO, 0, 0, '납품장소'),
    cell(INFO, 1, 1, textField('납품장소')),
    labelCell(INFO, 2, 2, '인도조건'),
    cell(INFO, 3, 3, selectField('인도조건', ['현장 도착도', '지정 장소 인도', '택배 발송'], '인도조건')),
  ]),
])

const NOTE_TABLE = table('note', [
  row([
    cell(
      NOTE,
      0,
      0,
      `<p style="text-align: left"><strong>특기사항</strong></p>` +
        `<p style="text-align: left">1. 상기 품목의 규격·수량은 발주처와 협의 후 변경할 수 있습니다.</p>` +
        `<p style="text-align: left">2. 대금은 검수 완료 후 결제조건에 따라 지급하며, 세금계산서는 납품일 기준으로 발행합니다.</p>` +
        `<p style="text-align: left">3. 납품·설치·검수 일정은 발주처 담당자와 사전 협의합니다.</p>` +
        `<p style="text-align: left">4. 기타: ${textField('특기사항')}</p>`,
      { raw: true, style: LBL },
    ),
  ]),
])

const SIGN_TABLE = table('sign', [
  row([
    labelCell(INFO, 0, 0, '검수자'),
    cell(INFO, 1, 1, textField('검수자')),
    labelCell(INFO, 2, 2, '검수일'),
    cell(INFO, 3, 3, dateField('검수일')),
  ]),
  row([
    labelCell(INFO, 0, 0, '검수결과'),
    cell(INFO, 1, 1, selectField('검수결과', ['적합', '조건부 적합', '부적합'], '판정')),
    labelCell(INFO, 2, 2, '검수확인'),
    cell(INFO, 3, 3, checkField('검수완료', '검수 완료')),
  ]),
  row([
    labelCell(INFO, 0, 0, '공급자 날인'),
    cell(INFO, 1, 3, `<p style="text-align: right">(주)대한테크 대표이사&nbsp;&nbsp;<strong><span style="color: rgb(185, 28, 28)">(인)</span></strong></p>`, {
      raw: true,
      align: 'right',
    }),
  ]),
])

export const PURCHASE_ORDER_TEMPLATE_HTML = [
  title('발 주 서'),
  subtitle('거래명세서 겸용 · 공급자 보관용'),
  metaLine('발주번호 {{발주번호}} · 발주일 {{발주일}}'),
  PARTY_TABLE,
  ITEM_TABLE,
  NOTE_TABLE,
  SIGN_TABLE,
].join('\n')

export const PURCHASE_ORDER_DATA = {
  발주번호: 'PO-2026-0012',
  발주일: '2026-12-17',
  공급가액합계: '12,400,000',
  세액합계: '1,240,000',
  합계금액: '₩ 13,640,000 (VAT 포함)',
}

export const PURCHASE_ORDER_DATA_TEXT = JSON.stringify(PURCHASE_ORDER_DATA, null, 2)

export const PURCHASE_ORDER_FIELD_DEFAULTS = {
  공급자상호: '(주)대한테크',
  공급자대표자: '김대한',
  공급자사업자번호: '123-45-67890',
  공급자주소: '서울특별시 은평구 통일로 123, 4층',
  공급자담당자: '이영업',
  공급자연락처: '02-1234-5678',
  수주자상호: '한빛물산(주)',
  수주자대표자: '박한빛',
  수주자사업자번호: '987-65-43210',
  수주자주소: '경기도 성남시 분당구 판교로 45',
  수주자담당자: '정구매',
  수주자연락처: '031-456-7890',
  납기일: '2027-01-15',
  결제조건: '계좌이체 30일',
  납품장소: '경기도 성남시 분당구 판교로 45 한빛물산 물류센터',
  인도조건: '현장 도착도',
  품명1: '산업용 3D 프린터',
  규격1: '400×400×400mm',
  단위1: 'EA',
  수량1: '2',
  단가1: '4250000',
  공급가액1: '8500000',
  세액1: '850000',
  비고1: '납기 내 설치',
  품명2: '필라멘트 PLA 1kg',
  규격2: '1.75mm',
  단위2: 'BOX',
  수량2: '20',
  단가2: '60000',
  공급가액2: '1200000',
  세액2: '120000',
  비고2: '20색 혼합',
  품명3: '세척·경화 장비',
  규격3: 'Wash & Cure 2',
  단위3: 'SET',
  수량3: '2',
  단가3: '450000',
  공급가액3: '900000',
  세액3: '90000',
  비고3: '',
  품명4: '유지보수 (1년)',
  규격4: '방문 정비 연 4회',
  단위4: 'SET',
  수량4: '1',
  단가4: '1800000',
  공급가액4: '1800000',
  세액4: '180000',
  비고4: '초도 교육 포함',
  특기사항: '설치 및 초도 교육 포함, 하자보수 1년',
  검수자: '정구매',
  검수일: '2027-01-16',
  검수결과: '적합',
  검수완료: true,
}

/** 이 서식을 열면 바로 보이는 도장 · 워터마크 (공급자 날인란 위 + 원본 워터마크) */
export const PURCHASE_ORDER_OVERLAY = {
  showStamp: true,
  showWatermark: true,
  stamps: [{ seal: 'corporate', name: '공급자 법인직인', x: 75.4, y: 67.3, size: 40, opacity: 0.93, rotation: -7 }],
  watermark: { text: '원본', mode: 'single', size: 150, opacity: 0.1, rotation: -28, color: '#c8102e' },
}
