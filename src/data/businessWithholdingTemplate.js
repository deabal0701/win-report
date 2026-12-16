/**
 * 국세청 소득세법 시행규칙 [별지 제23호서식(2)] <개정 2026. 3. 20.>
 * 「거주자의 사업소득 원천징수영수증 / 거주자의 사업소득 지급명세서」 (5쪽 중 제4쪽) 서식.
 *
 * ─ 원본 : 국가법령정보센터 공식 PDF
 *        (downloads/nts-forms/business_withholding_law_2026.pdf, 8쪽)
 *   · pymupdf(fitz)로 읽은 가로·세로선 좌표를 644px 폭에 비례 배치했습니다.
 *     (원본 표 483.4pt × 647.8pt → 644px × 863px)
 *   · 구역을 7개 표(안내 줄·표제부·징수의무자/소득자·업종구분·지급명세·영수·용지 규격)로
 *     나눠 각 구역의 열 경계를 원본 좌표 그대로 잡았습니다.
 *   · 공식 서식에는 ⑬~⑲ 지급내역 14줄만 있고 별도 합계 줄이 없으므로,
 *     원본 그대로 14줄을 두고 임의의 합계 행은 넣지 않았습니다.
 *
 * ─ 라벨(고정 서식 글자)과 값을 분리했습니다.
 *   · 라벨 칸 : 회색 배경 + 항목 번호(①, ⑬ …)가 붙은 고정 글자
 *   · 값 칸   : formText · formNumber · formSelect · formDate · formCheckbox
 *   필드 이름은 서식의 항목 번호를 그대로 붙여 (1)사업자등록번호, (15)지급총액_1 처럼 씁니다.
 */

/* ------------------------------- 칸 폭 (px) ------------------------------- */
const COLS = {
  note: [540, 104],
  // 원본 머리글: 귀속연도 상자(2칸) · 제목 · 내외국인/거주지국 상자(4칸)
  // (Tiptap 표 열은 25px 이상 정수만 유지하므로 여백 열은 두지 않고 폭을 정수로 맞춥니다)
  hdr: [39, 39, 393, 36, 44, 58, 35],
  parties: [46, 210, 159, 74, 154],
  industry: [58, 83, 503],
  // 원본 지급명세 표: 지급(연·월·일) / 소득귀속(연·월) / 지급총액 / 세율 / 소득세 / 지방소득세 / 계
  ledger: [25, 26, 28, 29, 29, 95, 48, 84, 134, 146],
  footer: [162, 280, 202],
  spec: [644],
}

/* ------------------------------ 칸 배경색 ------------------------------ */
const LBL = 'background-color: rgb(241, 245, 249)' // 항목 이름 칸
const SUM = 'background-color: rgb(248, 250, 252)' // 강조 칸
const OFF = 'background-color: rgb(203, 213, 225)' // 원본에서 회색으로 막아 둔 칸
const PLAIN = 'data-cell-border="none"' // 테두리 없는 칸

/* ------------------------------- 값 컴포넌트 ------------------------------- */
const textField = (field, width = '100%') =>
  `<input data-pf-node="formText" data-pf-field="${field}" placeholder="${field}" class="pf-control pf-text" style="width: ${width}">`

const numberField = (field, width = '100%') =>
  `<input data-pf-node="formNumber" data-pf-field="${field}" placeholder="0" class="pf-control pf-number" style="width: ${width}">`

const dateField = (field, width = '100%') =>
  `<input data-pf-node="formDate" data-pf-field="${field}" class="pf-control pf-date" style="width: ${width}">`

const selectField = (field, options, hint) =>
  `<select data-pf-node="formSelect" data-pf-field="${field}" data-pf-placeholder="${hint}" class="pf-control pf-select" style="width: 100%">` +
  `<option value="">${hint}</option>` +
  options.map((option) => `<option value="${option}">${option}</option>`).join('') +
  `</select>`

const checkField = (field, label) =>
  `<label data-pf-node="formCheckbox" data-pf-field="${field}" data-pf-label="${label}" class="pf-checkbox">` +
  `<input type="checkbox" class="pf-checkbox-input" data-pf-check="${field}">` +
  `<span class="pf-checkbox-label">${label}</span></label>`

/* --------------------------------- 칸 만들기 --------------------------------- */
const span = (arr, from, to) => arr.slice(from, to + 1).join(',')

function cell(arr, from, to, inner, options = {}) {
  const { rowspan = 1, style = '', align = 'center', raw = false, bare = '' } = options
  const body = inner === undefined ? '' : inner
  const styles = [style].filter(Boolean).join('; ')
  const attrs = [
    `colspan="${to - from + 1}"`,
    `rowspan="${rowspan}"`,
    `colwidth="${span(arr, from, to)}"`,
    styles ? `style="${styles}"` : '',
    bare,
  ]
    .filter(Boolean)
    .join(' ')
  const content = raw ? body : `<p style="text-align: ${align}">${body}</p>`
  return `<td ${attrs}>${content}</td>`
}

/** 라벨 + 값 컴포넌트를 한 칸에 (원본 서식이 한 칸 안에 라벨과 값을 둔 곳) */
const labelWith = (label, control, align = 'left') => `${label}&nbsp;${control}`

/** 구역 이름 — 좁은 칸에서도 서식지처럼 세로로 쌓습니다. */
const SECTION = (text) =>
  `<h3 style="text-align: center">${(Array.isArray(text) ? text : String(text).split('')).join('<br>')}</h3>`

const table = (variant, rows) => `<table data-variant="${variant}"><tbody>\n${rows.join('\n')}\n</tbody></table>`
const rowsOf = (list) => list.map((row) => `<tr>${row.join('')}</tr>`)
const NO_LINE = { bare: 'data-cell-border="none"' }

/* ============================== 1. 머리글 안내 줄 ============================== */
const NOTE_ROWS = rowsOf([
  [
    cell(COLS.note, 0, 0, '[별지 제23호서식(2)] &lt;개정 2026. 3. 20.&gt;', { ...NO_LINE, align: 'left' }),
    cell(COLS.note, 1, 1, '(5쪽 중 제4쪽)', { ...NO_LINE, align: 'right' }),
  ],
])

/* ================================ 2. 표제부 ================================ */
/*
 * 원본 표제부(53.2~148.3pt)의 세 상자를 한 표 안에 그대로 놓습니다.
 * 0~1열은 왼쪽 '귀속연도' 상자, 2열은 제목(테두리 없음), 3~6열은 오른쪽 분류 상자.
 * 왼쪽 상자는 88.2~113.3pt(2행 병합), 오른쪽 상자는 75.5~126.0pt(2행씩 병합)입니다.
 */
const HDR_ROWS = rowsOf([
  // 0행 (53.2~75.5pt): 두 상자 위쪽 여백
  [
    cell(COLS.hdr, 0, 1, '', { rowspan: 2, ...NO_LINE }),
    cell(
      COLS.hdr,
      2,
      2,
      `<h1 style="text-align: center">[${checkField('원천징수영수증', '거주자의 사업소득 원천징수영수증')}]</h1>` +
        `<h1 style="text-align: center">[${checkField('지급명세서', '거주자의 사업소득 지급명세서')}]</h1>` +
        `<p style="text-align: center">( ${checkField('소득자보관용', '소득자 보관용')} ${checkField(
          '발행자보관용',
          '발행자 보관용',
        )} )</p>`,
      { rowspan: 6, ...NO_LINE, raw: true },
    ),
    cell(COLS.hdr, 3, 6, '', { ...NO_LINE }),
  ],
  // 1행 (75.5~88.2pt): 오른쪽 상자 윗줄
  [
    cell(COLS.hdr, 3, 4, '내 · 외국인', { rowspan: 2, style: LBL }),
    cell(COLS.hdr, 5, 6, selectField('내외국인', ['내국인1', '외국인9'], '내국인1 / 외국인9'), {
      rowspan: 2,
    }),
  ],
  // 2행 (88.2~100.8pt): 왼쪽 '귀속연도' 상자 시작
  [
    cell(COLS.hdr, 0, 0, '귀속<br>연도', { rowspan: 2, style: LBL, raw: true }),
    cell(COLS.hdr, 1, 1, `${textField('귀속연도', '24px')}<span>년</span>`, { rowspan: 2, raw: true }),
  ],
  // 3행 (100.8~113.3pt): 오른쪽 상자 아랫줄 시작
  [
    cell(COLS.hdr, 3, 3, '거주<br>지국', { rowspan: 2, style: LBL, raw: true }),
    cell(COLS.hdr, 4, 4, textField('거주지국', '100%'), { rowspan: 2 }),
    cell(COLS.hdr, 5, 5, '거주지국<br>코&nbsp;&nbsp;드', { rowspan: 2, style: LBL, raw: true }),
    cell(COLS.hdr, 6, 6, textField('거주지국코드', '100%'), { rowspan: 2 }),
  ],
  // 4행 (113.3~126.0pt): 왼쪽 상자 아래쪽 여백
  [
    cell(COLS.hdr, 0, 1, '', { rowspan: 2, ...NO_LINE }),
  ],
  // 5행 (126.0~148.3pt): 오른쪽 상자 아래쪽 여백
  [
    cell(COLS.hdr, 3, 6, '', { ...NO_LINE }),
  ],
])

/* ===================== 3. 징수의무자 · 소득자 ①~⑪ ===================== */
const PARTY_ROWS = rowsOf([
  [
    cell(COLS.parties, 0, 0, SECTION(['징 수', '의무자']), { rowspan: 2, style: LBL, raw: true }),
    cell(COLS.parties, 1, 1, labelWith('① 사업자등록번호', textField('(1)사업자등록번호', '116px'))),
    cell(COLS.parties, 2, 3, labelWith('② 법인명 또는 상호', textField('(2)법인명또는상호', '140px'))),
    cell(COLS.parties, 4, 4, labelWith('③ 성명', textField('(3)성명', '104px'))),
  ],
  [
    cell(COLS.parties, 1, 1, labelWith('④ 주민(법인)등록번호', textField('(4)주민법인등록번호', '104px'))),
    cell(COLS.parties, 2, 4, labelWith('⑤ 소재지 또는 주소', textField('(5)소재지또는주소', '294px'))),
  ],
  [
    cell(COLS.parties, 0, 0, SECTION('소득자'), { rowspan: 4, style: LBL, raw: true }),
    cell(COLS.parties, 1, 3, labelWith('⑥ 상&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;호', textField('(6)상호', '318px'))),
    cell(COLS.parties, 4, 4, labelWith('⑦ 사업자등록번호', textField('(7)사업자등록번호', '130px'))),
  ],
  [
    cell(COLS.parties, 1, 4, labelWith('⑧ 사 업 장  소 재 지', textField('(8)사업장소재지', '500px'))),
  ],
  [
    cell(COLS.parties, 1, 3, labelWith('⑨ 성&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;명', textField('(9)성명', '318px'))),
    cell(COLS.parties, 4, 4, labelWith('⑩ 주민등록번호', textField('(10)주민등록번호', '130px'))),
  ],
  [
    cell(COLS.parties, 1, 4, labelWith('⑪ 주&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;소', textField('(11)주소', '544px'))),
  ],
])

/* ============================ 4. ⑫ 업종구분 ============================ */
const INDUSTRY_ROWS = rowsOf([
  [
    cell(COLS.industry, 0, 0, '⑫ 업종<br>구분', { style: LBL, raw: true }),
    cell(COLS.industry, 1, 1, textField('(12)업종구분', '100%'), { style: OFF }),
    cell(COLS.industry, 2, 2, '※ 작성방법 참조', { align: 'left' }),
  ],
])

/* ====================== 5. ⑬~⑲ 지급명세 (14줄) ====================== */
const LEDGER_HEAD = rowsOf([
  [
    cell(COLS.ledger, 0, 2, '⑬ 지<br>급', { style: LBL, raw: true }),
    cell(COLS.ledger, 3, 4, '⑭ 소득<br>귀속', { style: LBL, raw: true }),
    cell(COLS.ledger, 5, 5, '⑮ 지급총<br>액', { rowspan: 2, style: LBL, raw: true }),
    cell(COLS.ledger, 6, 6, '⑯ 세<br>율', { rowspan: 2, style: LBL, raw: true }),
    cell(COLS.ledger, 7, 9, '원 천 징 수 세 액', { style: LBL }),
  ],
  [
    cell(COLS.ledger, 0, 0, '연', { style: LBL }),
    cell(COLS.ledger, 1, 1, '월', { style: LBL }),
    cell(COLS.ledger, 2, 2, '일', { style: LBL }),
    cell(COLS.ledger, 3, 3, '연', { style: LBL }),
    cell(COLS.ledger, 4, 4, '월', { style: LBL }),
    cell(COLS.ledger, 7, 7, '⑰ 소 득 세', { style: LBL }),
    cell(COLS.ledger, 8, 8, '⑱ 지방소득세', { style: LBL }),
    cell(COLS.ledger, 9, 9, '⑲ 계', { style: LBL }),
  ],
])

const LEDGER_DATA_ROWS = rowsOf(
  Array.from({ length: 14 }, (_, index) => {
    const n = index + 1
    return [
      cell(COLS.ledger, 0, 0, textField(`(13)지급연_${n}`)),
      cell(COLS.ledger, 1, 1, textField(`(13)지급월_${n}`)),
      cell(COLS.ledger, 2, 2, textField(`(13)지급일_${n}`)),
      cell(COLS.ledger, 3, 3, textField(`(14)귀속연_${n}`)),
      cell(COLS.ledger, 4, 4, textField(`(14)귀속월_${n}`)),
      cell(COLS.ledger, 5, 5, numberField(`(15)지급총액_${n}`)),
      cell(COLS.ledger, 6, 6, textField(`(16)세율_${n}`)),
      cell(COLS.ledger, 7, 7, numberField(`(17)소득세_${n}`)),
      cell(COLS.ledger, 8, 8, numberField(`(18)지방소득세_${n}`)),
      cell(COLS.ledger, 9, 9, numberField(`(19)계_${n}`)),
    ]
  }),
)

const LEDGER_ROWS = [...LEDGER_HEAD, ...LEDGER_DATA_ROWS]

/* =========================== 6. 영수 · 작성일 · 서명 =========================== */
const FOOTER_ROWS = rowsOf([
  [
    cell(COLS.footer, 0, 2, '위의 원천징수세액(수입금액)을 정히 영수(지급)합니다.', {
      ...NO_LINE,
      align: 'left',
    }),
  ],
  [
    cell(
      COLS.footer,
      0,
      2,
      `년&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;월&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;일&nbsp;&nbsp;${dateField('작성일', '120px')}`,
      { ...NO_LINE, align: 'right' },
    ),
  ],
  [
    cell(COLS.footer, 0, 0, '', NO_LINE),
    cell(COLS.footer, 1, 1, '징수(보고)의무자', { ...NO_LINE, align: 'left' }),
    cell(COLS.footer, 2, 2, '(서명 또는 인)', { ...NO_LINE, align: 'right' }),
  ],
  [
    cell(COLS.footer, 0, 2, '세 무 서 장&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;귀하', {
      ...NO_LINE,
      align: 'left',
    }),
  ],
])

/* ============================ 7. 용지 규격 ============================ */
const SPEC_ROWS = rowsOf([
  [
    cell(COLS.spec, 0, 0, '210mm×297mm[백상지 80g/㎡ 또는 중질지 80g/㎡]', {
      ...NO_LINE,
      align: 'right',
    }),
  ],
])

/* --------------------------------- 문서 조립 --------------------------------- */
export const BUSINESS_TEMPLATE_HTML = [
  table('note', NOTE_ROWS),
  table('hdr', HDR_ROWS),
  table('parties', PARTY_ROWS),
  table('industry', INDUSTRY_ROWS),
  table('ledger', LEDGER_ROWS),
  table('footer', FOOTER_ROWS),
  table('spec', SPEC_ROWS),
].join('\n')

/**
 * 원본 서식에는 별도 합계 줄이 없어 {{변수}} 칸은 두지 않았습니다.
 * 대신 3.3% 원천징수 예시(지급총액 5,000,000 / 2,500,000 / 3,000,000)의 합계를
 * 샘플 JSON에 참고값으로 담아 둡니다.
 */
export const BUSINESS_DATA = {
  지급총액합계: '10,500,000',
  소득세합계: '315,000',
  지방소득세합계: '31,500',
  원천징수세액계: '346,500',
}

export const BUSINESS_DATA_TEXT = JSON.stringify(BUSINESS_DATA, null, 2)

/** 값 칸(form 컴포넌트)에 미리 채워 둘 샘플 값 — 3.3% 사업소득 원천징수 예시 */
export const BUSINESS_FIELD_DEFAULTS = {
  귀속연도: '2026',
  원천징수영수증: true,
  지급명세서: false,
  소득자보관용: true,
  발행자보관용: false,
  내외국인: '내국인1',
  거주지국: '대한민국',
  거주지국코드: 'KR',
  '(1)사업자등록번호': '123-45-67890',
  '(2)법인명또는상호': '(주)대한테크',
  '(3)성명': '김대한',
  '(4)주민법인등록번호': '',
  '(5)소재지또는주소': '서울특별시 은평구 통일로 123, 4층',
  '(6)상호': '홍길동 프리랜스',
  '(7)사업자등록번호': '987-65-43210',
  '(8)사업장소재지': '서울특별시 은평구 수색로 100, 101동 1001호',
  '(9)성명': '홍길동',
  '(10)주민등록번호': '710918-1******',
  '(11)주소': '서울특별시 은평구 수색로 100, 101동 1001호',
  '(12)업종구분': '940926',
  '(13)지급연_1': '2026',
  '(13)지급월_1': '11',
  '(13)지급일_1': '30',
  '(14)귀속연_1': '2026',
  '(14)귀속월_1': '11',
  '(15)지급총액_1': '5000000',
  '(16)세율_1': '3%',
  '(17)소득세_1': '150000',
  '(18)지방소득세_1': '15000',
  '(19)계_1': '165000',
  '(13)지급연_2': '2026',
  '(13)지급월_2': '12',
  '(13)지급일_2': '15',
  '(14)귀속연_2': '2026',
  '(14)귀속월_2': '11',
  '(15)지급총액_2': '2500000',
  '(16)세율_2': '3%',
  '(17)소득세_2': '75000',
  '(18)지방소득세_2': '7500',
  '(19)계_2': '82500',
  '(13)지급연_3': '2026',
  '(13)지급월_3': '12',
  '(13)지급일_3': '20',
  '(14)귀속연_3': '2026',
  '(14)귀속월_3': '12',
  '(15)지급총액_3': '3000000',
  '(16)세율_3': '3%',
  '(17)소득세_3': '90000',
  '(18)지방소득세_3': '9000',
  '(19)계_3': '99000',
  '(13)지급연_4': '',
  '(13)지급월_4': '',
  '(13)지급일_4': '',
  '(14)귀속연_4': '',
  '(14)귀속월_4': '',
  '(15)지급총액_4': '',
  '(16)세율_4': '',
  '(17)소득세_4': '',
  '(18)지방소득세_4': '',
  '(19)계_4': '',
  '(13)지급연_5': '',
  '(13)지급월_5': '',
  '(13)지급일_5': '',
  '(14)귀속연_5': '',
  '(14)귀속월_5': '',
  '(15)지급총액_5': '',
  '(16)세율_5': '',
  '(17)소득세_5': '',
  '(18)지방소득세_5': '',
  '(19)계_5': '',
  '(13)지급연_6': '',
  '(13)지급월_6': '',
  '(13)지급일_6': '',
  '(14)귀속연_6': '',
  '(14)귀속월_6': '',
  '(15)지급총액_6': '',
  '(16)세율_6': '',
  '(17)소득세_6': '',
  '(18)지방소득세_6': '',
  '(19)계_6': '',
  '(13)지급연_7': '',
  '(13)지급월_7': '',
  '(13)지급일_7': '',
  '(14)귀속연_7': '',
  '(14)귀속월_7': '',
  '(15)지급총액_7': '',
  '(16)세율_7': '',
  '(17)소득세_7': '',
  '(18)지방소득세_7': '',
  '(19)계_7': '',
  '(13)지급연_8': '',
  '(13)지급월_8': '',
  '(13)지급일_8': '',
  '(14)귀속연_8': '',
  '(14)귀속월_8': '',
  '(15)지급총액_8': '',
  '(16)세율_8': '',
  '(17)소득세_8': '',
  '(18)지방소득세_8': '',
  '(19)계_8': '',
  '(13)지급연_9': '',
  '(13)지급월_9': '',
  '(13)지급일_9': '',
  '(14)귀속연_9': '',
  '(14)귀속월_9': '',
  '(15)지급총액_9': '',
  '(16)세율_9': '',
  '(17)소득세_9': '',
  '(18)지방소득세_9': '',
  '(19)계_9': '',
  '(13)지급연_10': '',
  '(13)지급월_10': '',
  '(13)지급일_10': '',
  '(14)귀속연_10': '',
  '(14)귀속월_10': '',
  '(15)지급총액_10': '',
  '(16)세율_10': '',
  '(17)소득세_10': '',
  '(18)지방소득세_10': '',
  '(19)계_10': '',
  '(13)지급연_11': '',
  '(13)지급월_11': '',
  '(13)지급일_11': '',
  '(14)귀속연_11': '',
  '(14)귀속월_11': '',
  '(15)지급총액_11': '',
  '(16)세율_11': '',
  '(17)소득세_11': '',
  '(18)지방소득세_11': '',
  '(19)계_11': '',
  '(13)지급연_12': '',
  '(13)지급월_12': '',
  '(13)지급일_12': '',
  '(14)귀속연_12': '',
  '(14)귀속월_12': '',
  '(15)지급총액_12': '',
  '(16)세율_12': '',
  '(17)소득세_12': '',
  '(18)지방소득세_12': '',
  '(19)계_12': '',
  '(13)지급연_13': '',
  '(13)지급월_13': '',
  '(13)지급일_13': '',
  '(14)귀속연_13': '',
  '(14)귀속월_13': '',
  '(15)지급총액_13': '',
  '(16)세율_13': '',
  '(17)소득세_13': '',
  '(18)지방소득세_13': '',
  '(19)계_13': '',
  '(13)지급연_14': '',
  '(13)지급월_14': '',
  '(13)지급일_14': '',
  '(14)귀속연_14': '',
  '(14)귀속월_14': '',
  '(15)지급총액_14': '',
  '(16)세율_14': '',
  '(17)소득세_14': '',
  '(18)지방소득세_14': '',
  '(19)계_14': '',
  작성일: '2026-12-31',
}

/** 이 서식을 열 때 함께 얹히는 도장(직인) — 징수(보고)의무자 (서명 또는 인) 자리 */
export const BUSINESS_OVERLAY = {
  showStamp: true,
  showWatermark: true,
  stamps: [{ seal: 'corporate', name: '징수의무자 법인직인', x: 85.5, y: 79.5, size: 22, opacity: 0.93, rotation: -6 }],
  watermark: { text: '소득자 보관용', mode: 'tiled', size: 46, opacity: 0.06, rotation: -30, color: '#1e3a8a' },
}
