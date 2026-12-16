/**
 * 국세청 소득세법 시행규칙 [별지 제24호서식(3)] <개정 2023. 3. 20.>
 * 「일용근로소득 지급명세서(원천징수영수증)」 (3쪽 중 제1쪽) 서식.
 *
 * ─ 원본 : 국세청 주요서식 게시판 (소득자료 제출 안내 > 주요서식 5번)
 *        「일용근로소득 지급명세서(원천징수영수증, 지급자제출용).hwp」 → downloads/nts-forms/daily_labor_2026.hwp
 *   · 이 한글 파일 안에 두 서식이 들어 있습니다.
 *       제1~3쪽 : [별지 제24호서식(3)] 일용근로소득 지급명세서(원천징수영수증)  ← 이 템플릿
 *       제4~7쪽 : [별지 제24호서식(4)] 일용근로소득 지급명세서(지급자제출용)  (월별 제출집계표 + 부표)
 *     원천징수영수증(소득자·지급자 보관용)은 제24호서식(3)이고, (4)는 지급자가 세무서에 내는 집계표입니다.
 *     제24호서식(3)·(4)의 최신 개정은 2023. 3. 20. 이며, 2026년 개정(3.20 / 5.22)은 24호(2)·(6) 등에만 있습니다.
 *   · rhwp dump 로 읽은 표 격자(33행×15열, 셀 161개, 531.63pt × 739.62pt)와
 *     셀별 폭·높이(HWPUNIT, 100 HU = 1pt)를 644px 폭에 비례 배치했습니다(배율 644/531.63 = 1.2114).
 *   · 구역을 8개 표로 나눠 각 구역의 열 경계를 원본 좌표 그대로 잡았습니다.
 *        note(서식 번호·쪽 정보) · head(제목 2줄 + 외국인 여부 상자) · parties(원천징수 의무자 ①~⑥ / 소득자 ⑦~⑩)
 *        · period(⑪ 귀속연도 · ⑫ 지급월) · ledger(⑬~⑲ 근무내역 16줄) · footer(영수·작성일·서명)
 *        · caution(안내) · spec(용지 규격)
 *   · 원본에는 합계 줄이 없으므로 임의의 합계 행을 넣지 않았습니다(참고 합계는 DAILY_DATA에만).
 *   · 원본 괘선: 표 바깥 좌·우 세로선이 없고, ①·② 칸은 이름 칸과 기재 칸 사이에 세로선이 없습니다.
 *
 * ─ 라벨(고정 서식 글자)과 값을 분리했습니다.
 *   · 라벨 칸 : 옅은 회색 배경 + 항목 번호(①, ⑬ …)가 붙은 고정 글자
 *   · 값 칸   : formText · formNumber · formDate · formCheckbox
 *   필드 이름은 서식의 항목 번호를 그대로 붙여 (1)상호, (18)소득세_1 처럼 씁니다.
 *
 * ─ 원본 작성방법(제2~3쪽) 중 이 서식에 반영한 것
 *   · ⑯ 과세소득 = 월급여액 월별 합계(근로소득공제 1일 15만원을 빼고 적지 않음)
 *   · ⑱ 소득세 = {[일급여액 - 150,000] × 6%} × 45% 의 월별 합계 (1일 1,350원 = 2.7% 약식)
 *   · ⑲ 지방소득세 = ⑱ 소득세의 10%
 *   · ⑱이 1,000원 미만이면 소액 부징수로 적지 않고 ⑯·⑰만 적습니다.
 *   · ④ 주민등록번호(법인등록번호)는 소득자 보관용에 적지 않습니다(작성방법 2-가).
 */

/* ------------------------------- 칸 폭 (px) ------------------------------- */
const COLS = {
  // 서식 번호 줄 / 쪽 정보
  note: [380, 264],
  // 제목 2줄(①~⑪ 칸 전체) + 외국인 여부 상자
  head: [539, 105],
  // 원천징수 의무자·소득자 — 이름 칸 / 기재 칸 / ②·④·⑥·⑧·⑩ 이름 칸 / 기재 칸
  parties: [95, 114, 204, 113, 118],
  // ⑪ 귀속연도 | (기재) | ⑫ 지급월 | 1~12월
  period: [95, 95, 82, 372],
  // ⑬ 근무월 | ⑭ 근무일수 | ⑮ 최종근무일 | ⑯ 과세소득 | ⑰ 비과세소득 | ⑱ 소득세 | ⑲ 지방소득세
  // (원본 15열 중 늘 붙어 있는 칸을 합쳐 7열로 세웠습니다: c1–2 · c4–6 · c7–8 · c9–10 · c11–14)
  ledger: [63, 63, 63, 113, 111, 120, 111],
  footer: [160, 220, 120, 144],
  caution: [644],
  spec: [644],
}

/* ------------------------------ 칸 배경색 ------------------------------ */
const LBL = 'background-color: rgb(241, 245, 249)' // 항목 이름 칸

/* ------------------------------- 값 컴포넌트 ------------------------------- */
const textField = (field, width = '100%') =>
  `<input data-pf-node="formText" data-pf-field="${field}" placeholder="${field}" class="pf-control pf-text" style="width: ${width}">`

const numberField = (field, width = '100%') =>
  `<input data-pf-node="formNumber" data-pf-field="${field}" placeholder="0" class="pf-control pf-number" style="width: ${width}">`

const dateField = (field, width = '100%') =>
  `<input data-pf-node="formDate" data-pf-field="${field}" class="pf-control pf-date" style="width: ${width}">`

const checkField = (field, label) =>
  `<label data-pf-node="formCheckbox" data-pf-field="${field}" data-pf-label="${label}" class="pf-checkbox">` +
  `<input type="checkbox" class="pf-checkbox-input" data-pf-check="${field}">` +
  `<span class="pf-checkbox-label">${label}</span></label>`

/* --------------------------------- 칸 만들기 --------------------------------- */
function cell(arr, from, to, inner, options = {}) {
  const { rowspan = 1, style = '', align = 'center', raw = false, bare = '' } = options
  const body = inner === undefined ? '' : inner
  const styles = [style].filter(Boolean).join('; ')
  const attrs = [
    `colspan="${to - from + 1}"`,
    `rowspan="${rowspan}"`,
    `colwidth="${arr.slice(from, to + 1).join(',')}"`,
    styles ? `style="${styles}"` : '',
    bare,
  ]
    .filter(Boolean)
    .join(' ')
  const content = raw ? body : `<p style="text-align: ${align}">${body}</p>`
  return `<td ${attrs}>${content}</td>`
}

const table = (variant, rows) => `<table data-variant="${variant}"><tbody>\n${rows.join('\n')}\n</tbody></table>`
const rowsOf = (list) => list.map((row) => `<tr>${row.join('')}</tr>`)
const NO_LINE = { bare: 'data-cell-border="none"' }

/* ===================== 1. 서식 번호 · 쪽 정보 (원본 괘선 없음) ===================== */
const NOTE_ROWS = rowsOf([
  [
    cell(COLS.note, 0, 0, '■ 소득세법 시행규칙 [별지 제24호서식(3)] &lt;개정 2023. 3. 20.&gt;', {
      ...NO_LINE,
      align: 'left',
    }),
    cell(COLS.note, 1, 1, '(3쪽 중 제1쪽)', { ...NO_LINE, align: 'right' }),
  ],
])

/* ===================== 2. 제목 2줄 + 외국인 여부 상자 ===================== */
/*
 * 원본 y 63.7~110.0pt. 왼쪽 12칸(445.36pt)은 제목 두 줄이 위에서부터 놓이고,
 * 오른쪽 두 칸(77.81pt)은 세로 가운데쯤에 '외국인 여부 / (예, 아니오)' 상자가 놓입니다.
 * 상자 위·아래의 빈 띠(9.22pt)에는 괘선이 없습니다.
 */
const HEAD_ROWS = rowsOf([
  [
    cell(
      COLS.head,
      0,
      0,
      `<h1 style="text-align: center">일용근로소득 지급명세서(원천징수영수증)</h1>` +
        `<h1 style="text-align: center">([${checkField('소득자보관용', '소득자 보관용')}]&nbsp; [${checkField('지급자보관용', '지급자 보관용')}])</h1>`,
      { ...NO_LINE, raw: true, rowspan: 4 },
    ),
    cell(COLS.head, 1, 1, '', NO_LINE),
  ],
  [cell(COLS.head, 1, 1, '외국인 여부')],
  [
    cell(
      COLS.head,
      1,
      1,
      `(${checkField('(외국인여부)예', '예')}, ${checkField('(외국인여부)아니오', '아니오')})`,
      { raw: true },
    ),
  ],
  [cell(COLS.head, 1, 1, '', NO_LINE)],
])

/* ================== 3. 원천징수 의무자 ①~⑥ · 소득자 ⑦~⑩ ================== */
/*
 * 원본 y 110.0~230.5pt. ①·② 칸은 이름 칸 오른쪽에 세로선이 없어 기재 칸과 이어집니다.
 * 그래서 값을 라벨과 다른 칸에 두되 그 사이 세로선만 지웁니다(style.css 의 parties 규칙).
 */
const PARTY_ROWS = rowsOf([
  [
    cell(COLS.parties, 0, 0, '원천징수<br>의무자<br>(지급자)', { rowspan: 3, style: LBL, raw: true }),
    cell(
      COLS.parties,
      1,
      1,
      '<p style="text-align: left">① 상 호<br>(법인명)</p>',
      { style: LBL, raw: true },
    ),
    cell(COLS.parties, 2, 2, textField('(1)상호')),
    cell(COLS.parties, 3, 3, '<p style="text-align: left">② 성 명<br>(대표자)</p>', {
      style: LBL,
      raw: true,
    }),
    cell(COLS.parties, 4, 4, textField('(2)성명')),
  ],
  [
    cell(COLS.parties, 1, 1, '③ 사업자등록번호', { style: LBL }),
    cell(COLS.parties, 2, 2, textField('(3)사업자등록번호')),
    cell(COLS.parties, 3, 3, '<p style="text-align: left">④ 주민등록번호<br>(법인등록번호)</p>', {
      style: LBL,
      raw: true,
    }),
    cell(COLS.parties, 4, 4, textField('(4)주민등록번호')),
  ],
  [
    cell(COLS.parties, 1, 1, '<p style="text-align: left">⑤ 소재지<br>(주&nbsp;소)</p>', {
      style: LBL,
      raw: true,
    }),
    cell(COLS.parties, 2, 2, textField('(5)소재지')),
    cell(COLS.parties, 3, 3, '⑥ 전화번호', { style: LBL }),
    cell(COLS.parties, 4, 4, textField('(6)전화번호')),
  ],
  [
    cell(COLS.parties, 0, 0, '소득자', { rowspan: 2, style: LBL }),
    cell(COLS.parties, 1, 1, '⑦ 성&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;명', { style: LBL }),
    cell(COLS.parties, 2, 2, textField('(7)성명')),
    cell(COLS.parties, 3, 3, '⑧ 주민등록번호', { style: LBL }),
    cell(COLS.parties, 4, 4, textField('(8)주민등록번호')),
  ],
  [
    cell(COLS.parties, 1, 1, '⑨ 주&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;소', { style: LBL }),
    cell(COLS.parties, 2, 2, textField('(9)주소')),
    cell(COLS.parties, 3, 3, '⑩ 전화번호', { style: LBL }),
    cell(COLS.parties, 4, 4, textField('(10)전화번호')),
  ],
])

/* ===================== 4. ⑪ 귀속연도 · ⑫ 지급월 ===================== */
/* 원본 y 230.5~281.8pt. ⑫ 이름 칸 오른쪽에 세로선이 없어 1~12월 표시와 이어집니다. */
const monthChecks = (from, to) =>
  `<p style="text-align: left">${Array.from({ length: to - from + 1 }, (_, index) => {
    const month = from + index
    return `[${checkField(`(12)지급월_${month}`, `${month}월`)}]`
  }).join('&nbsp;&nbsp;')}</p>`

const PERIOD_ROWS = rowsOf([
  [
    cell(COLS.period, 0, 0, '⑪&nbsp;귀속연도', { style: LBL, raw: true }),
    cell(COLS.period, 1, 1, textField('(11)귀속연도')),
    cell(COLS.period, 2, 2, '<p style="text-align: left">&nbsp;⑫&nbsp;지급월<br>(해당 월에 “○”)</p>', {
      style: LBL,
      raw: true,
    }),
    cell(COLS.period, 3, 3, `${monthChecks(1, 6)}${monthChecks(7, 12)}`, { raw: true }),
  ],
])

/* ===================== 5. ⑬~⑲ 근무내역 (머리 2줄 + 16줄) ===================== */
const LEDGER_HEAD = rowsOf([
  [
    cell(COLS.ledger, 0, 2, '귀&nbsp;&nbsp;&nbsp;&nbsp;속', { style: LBL, raw: true }),
    cell(COLS.ledger, 3, 3, '⑯ 과세소득', { rowspan: 2, style: LBL }),
    cell(COLS.ledger, 4, 4, '⑰ 비과세소득', { rowspan: 2, style: LBL }),
    cell(COLS.ledger, 5, 6, '원&nbsp;천&nbsp;징&nbsp;수&nbsp;세&nbsp;액', { style: LBL, raw: true }),
  ],
  [
    cell(COLS.ledger, 0, 0, '⑬<br>근무월', { style: LBL, raw: true }),
    cell(COLS.ledger, 1, 1, '⑭<br>근무일수', { style: LBL, raw: true }),
    cell(COLS.ledger, 2, 2, '⑮<br>최종근무일', { style: LBL, raw: true }),
    cell(COLS.ledger, 5, 5, '⑱ 소득세', { style: LBL }),
    cell(COLS.ledger, 6, 6, '⑲ 지방소득세', { style: LBL }),
  ],
])

const LEDGER_DATA_ROWS = rowsOf(
  Array.from({ length: 16 }, (_, index) => {
    const n = index + 1
    return [
      cell(COLS.ledger, 0, 0, textField(`(13)근무월_${n}`)),
      cell(COLS.ledger, 1, 1, textField(`(14)근무일수_${n}`)),
      cell(COLS.ledger, 2, 2, textField(`(15)최종근무일_${n}`)),
      cell(COLS.ledger, 3, 3, numberField(`(16)과세소득_${n}`)),
      cell(COLS.ledger, 4, 4, numberField(`(17)비과세소득_${n}`)),
      cell(COLS.ledger, 5, 5, numberField(`(18)소득세_${n}`)),
      cell(COLS.ledger, 6, 6, numberField(`(19)지방소득세_${n}`)),
    ]
  }),
)

const LEDGER_ROWS = [...LEDGER_HEAD, ...LEDGER_DATA_ROWS]

/* =========================== 6. 영수 · 작성일 · 서명 =========================== */
/* 원본 y 592.2~735.3pt — 좌우 괘선 없이 아래 선만 굵게 그어져 있습니다. */
const FOOTER_ROWS = rowsOf([
  [
    cell(COLS.footer, 0, 3, '위의 일용근로소득(원천징수세액)을 지급(영수)합니다.', {
      ...NO_LINE,
      align: 'center',
    }),
  ],
  [cell(COLS.footer, 0, 3, '', NO_LINE)],
  [
    cell(COLS.footer, 0, 2, '', NO_LINE),
    cell(
      COLS.footer,
      3,
      3,
      `년&nbsp;&nbsp;&nbsp;&nbsp;월&nbsp;&nbsp;&nbsp;&nbsp;일&nbsp;&nbsp;${dateField('작성일', '78px')}`,
      { ...NO_LINE, align: 'right' },
    ),
  ],
  [
    cell(COLS.footer, 0, 0, '', NO_LINE),
    cell(COLS.footer, 1, 1, '징수의무자(지급자)', NO_LINE),
    cell(COLS.footer, 2, 2, '', NO_LINE),
    cell(COLS.footer, 3, 3, '(서명 또는 인)', NO_LINE),
  ],
])

/* ============================== 7. 안내 ============================== */
const CAUTION_ROWS = rowsOf([
  [
    cell(COLS.caution, 0, 0, '※ 서식작성에 관한 설명은 제2~3쪽의 작성방법을 참고하시기 바랍니다.', {
      align: 'left',
    }),
  ],
])

/* ============================ 8. 용지 규격 ============================ */
const SPEC_ROWS = rowsOf([
  [cell(COLS.spec, 0, 0, '210mm×297mm[백상지80g/㎡ 또는 중질지80g/㎡]', { ...NO_LINE, align: 'right' })],
])

/* --------------------------------- 문서 조립 --------------------------------- */
export const DAILY_TEMPLATE_HTML = [
  table('note', NOTE_ROWS),
  table('head', HEAD_ROWS),
  table('parties', PARTY_ROWS),
  table('period', PERIOD_ROWS),
  table('ledger', LEDGER_ROWS),
  table('footer', FOOTER_ROWS),
  table('caution', CAUTION_ROWS),
  table('spec', SPEC_ROWS),
].join('\n')

/**
 * 원본 서식에는 합계 줄이 없어 {{변수}} 칸은 두지 않았습니다.
 * 아래는 샘플 2줄(11월 10일 · 12월 8일)의 참고 합계입니다.
 */
export const DAILY_DATA = {
  과세소득합계: '3,680,000',
  비과세소득합계: '0',
  소득세합계: '26,460',
  지방소득세합계: '2,646',
  원천징수세액계: '29,106',
}

export const DAILY_DATA_TEXT = JSON.stringify(DAILY_DATA, null, 2)

/**
 * 값 칸에 미리 채워 둘 샘플 값.
 * 1줄: 11월 10일 근무, 일당 200,000원 → 1일 (200,000-150,000)×6%×45% = 1,350원
 *      10일분 소득세 13,500원 + 지방소득세 1,350원(10%), 과세소득 2,000,000원
 * 2줄: 12월 8일 근무, 일당 210,000원 → 1일 1,620원 × 8일 = 12,960원 + 지방 1,296원
 * 12월에 지급했으므로 ⑫ 지급월은 12월, ⑪ 귀속연도는 2026년입니다.
 */
export const DAILY_FIELD_DEFAULTS = {
  소득자보관용: true,
  지급자보관용: false,
  '(외국인여부)예': false,
  '(외국인여부)아니오': true,
  '(1)상호': '(주)대한건설',
  '(2)성명': '김대한',
  '(3)사업자등록번호': '123-45-67890',
  // ④는 소득자 보관용에 적지 않습니다(작성방법 2-가) — 지급자 보관용으로 낼 때만 채웁니다.
  '(4)주민등록번호': '',
  '(5)소재지': '서울특별시 은평구 수색로 100',
  '(6)전화번호': '02-3150-1234',
  '(7)성명': '홍길동',
  '(8)주민등록번호': '710918-1******',
  '(9)주소': '서울특별시 은평구 수색로 12, 101동 1001호',
  '(10)전화번호': '010-5495-7903',
  '(11)귀속연도': '2026',
  '(13)근무월_1': '11',
  '(14)근무일수_1': '10',
  '(15)최종근무일_1': '28',
  '(16)과세소득_1': '2000000',
  '(17)비과세소득_1': '',
  '(18)소득세_1': '13500',
  '(19)지방소득세_1': '1350',
  '(13)근무월_2': '12',
  '(14)근무일수_2': '8',
  '(15)최종근무일_2': '26',
  '(16)과세소득_2': '1680000',
  '(17)비과세소득_2': '',
  '(18)소득세_2': '12960',
  '(19)지방소득세_2': '1296',
  작성일: '2026-12-31',
}

/* ⑫ 지급월 12개 — 12월에 지급한 예시이므로 12월만 표시합니다. */
for (let month = 1; month <= 12; month += 1) {
  DAILY_FIELD_DEFAULTS[`(12)지급월_${month}`] = month === 12
}

/* 나머지 14줄은 빈 값으로 채워 서식과 필드 목록을 1:1로 맞춥니다. */
for (let n = 3; n <= 16; n += 1) {
  ;[
    '(13)근무월',
    '(14)근무일수',
    '(15)최종근무일',
    '(16)과세소득',
    '(17)비과세소득',
    '(18)소득세',
    '(19)지방소득세',
  ].forEach((name) => {
    DAILY_FIELD_DEFAULTS[`${name}_${n}`] = ''
  })
}

/** 이 서식을 열 때 함께 얹히는 도장(직인) — 징수의무자(지급자) (서명 또는 인) 자리 */
export const DAILY_OVERLAY = {
  showStamp: true,
  showWatermark: true,
  stamps: [{ seal: 'corporate', name: '징수의무자 법인직인', x: 60, y: 74.4, size: 21, opacity: 0.9, rotation: -6 }],
  watermark: { text: '소득자 보관용', mode: 'tiled', size: 46, opacity: 0.06, rotation: -30, color: '#1e3a8a' },
}
