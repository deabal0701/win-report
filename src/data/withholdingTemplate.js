/**
 * 국세청 소득세법 시행규칙 [별지 제24호서식(1)]
 * 「근로소득 원천징수영수증 / 근로소득 지급명세서」 (9쪽 중 제1쪽) 서식.
 *
 * ─ 원본 PDF(downloads/withholding_form.pdf 1쪽)의 좌표를 그대로 읽어
 *   표 7개(머리글 안내 · 표제부 · 징수의무자/소득자 · Ⅰ · Ⅱ · Ⅲ · 하단 영수)로 옮겼습니다.
 *   · 세로줄 위치 = PDF의 x좌표를 674px 폭에 비례 배분한 값 (colwidth)
 *   · 가로줄 위치 = PDF의 y좌표 비율대로 표 높이(height)를 나눈 값 (style.css / exportCss.js)
 *   · 1쪽에서 따로 떨어진 줄(⑱-5 ~ ⑱-40, Ⅱ의 칸, Ⅲ의 71~75, 72/73 기납부세액)은
 *     합치지 않고 그대로 한 줄씩 살렸습니다.
 *
 * ─ 라벨(고정 서식 글자)과 값을 분리했습니다.
 *   · 라벨 칸   : 회색 배경 + 항목 번호가 붙은 고정 글자
 *   · 값 칸     : formText · formNumber · formSelect · formDate · formCheckbox 컴포넌트
 *                 또는 합계처럼 계산되어 들어가는 {{변수}}
 *   필드 이름은 서식의 항목 번호를 그대로 붙여 (1)법인명, (13)급여, (71)결정세액_소득세 처럼 씁니다.
 */

/* ------------------------------- 칸 폭 (px) ------------------------------- */
/* 674px = A4 한 장의 본문 폭(210mm - 좌우 15mm)보다 살짝 좁게 잡아 인쇄에서 넘치지 않게 했습니다. */
const COLS = {
  note: [470, 204],
  hdr: [94, 366, 45, 45, 40, 36, 48],
  parties: [60, 181, 119, 155, 159],
  income: [25, 176, 92, 100, 92, 100, 89],
  nontax: [25, 128, 48, 92, 100, 92, 100, 89],
  tax: [25, 44, 98, 40, 106, 115, 126, 120],
  footer: [86, 320, 268],
}

/* ------------------------------ 칸 배경색 ------------------------------ */
const LBL = 'background-color: rgb(241, 245, 249)' // 항목 이름 칸
const SUM = 'background-color: rgb(248, 250, 252)' // 계·합계 칸
const PLAIN = 'data-cell-border="none"' // 테두리 없는 칸 (머리글 안내 줄)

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

/** 구역 이름 — 좁은 칸에서도 서식지처럼 세로로 쌓습니다. (문자열은 글자 하나씩, 배열은 줄 단위) */
const SECTION = (text) =>
  `<h3 style="text-align: center">${(Array.isArray(text) ? text : String(text).split('')).join('<br>')}</h3>`

/** 항목 번호를 서식지처럼 동그라미 숫자로 (9 → ⑨, 15-1 → ⑮-1) */
const CIRCLED = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨', '⑩', '⑪', '⑫', '⑬', '⑭', '⑮', '⑯', '⑰', '⑱', '⑲', '⑳']
const circled = (no) =>
  String(no)
    .split('-')
    .map((part, index) => (index === 0 ? CIRCLED[Number(part) - 1] || part : part))
    .join('-')

const table = (variant, rows) => `<table data-variant="${variant}"><tbody>\n${rows.join('\n')}\n</tbody></table>`

/* ============================== 1. 머리글 안내 줄 ============================== */
const NOTE_ROWS = [
  [
    cell(COLS.note, 0, 0, '[별지 제24호서식(1)] &lt;개정 2026. 3. 20.&gt;', { bare: PLAIN, align: 'left' }),
    cell(COLS.note, 1, 1, '(9쪽 중 제1쪽)', { bare: PLAIN, align: 'right' }),
  ],
].map((row) => `<tr>${row.join('')}</tr>`)

/* ================================ 2. 표제부 ================================ */
const HDR_ROWS = [
  // 관리번호 · 표제 · (거주구분 등 표 오른쪽 상단 4칸 서식)
  [
    cell(
      COLS.hdr,
      0,
      0,
      `${SECTION(['관리', '번호'])}<p style="text-align: center">${textField('관리번호')}</p>`,
      { rowspan: 9, style: LBL, align: 'center', raw: true },
    ),
    cell(
      COLS.hdr,
      1,
      1,
      `<h1 style="text-align: center">[&nbsp;&nbsp;&nbsp;]근로소득 원천징수영수증</h1>` +
        `<h1 style="text-align: center">[&nbsp;&nbsp;&nbsp;]근로소득 지&nbsp;급&nbsp;명&nbsp;세&nbsp;서</h1>` +
        `<p style="text-align: center">(${checkField('소득자보관용', '소득자 보관용')} ${checkField(
          '발행자보관용',
          '발행자 보관용',
        )} ${checkField('발행자보고용', '발행자 보고용')})</p>`,
      { rowspan: 9, raw: true },
    ),
    cell(COLS.hdr, 2, 3, '거주구분', { style: LBL }),
    cell(COLS.hdr, 4, 6, selectField('거주구분', ['거주자1', '비거주자2'], '거주자1 / 비거주자2')),
  ],
  [
    cell(COLS.hdr, 2, 2, '거주지국', { style: LBL }),
    cell(COLS.hdr, 3, 3, textField('거주지국')),
    cell(COLS.hdr, 4, 5, '거주지국코드', { style: LBL }),
    cell(COLS.hdr, 6, 6, textField('거주지국코드')),
  ],
  [
    cell(COLS.hdr, 2, 3, '내ㆍ외국인', { style: LBL }),
    cell(COLS.hdr, 4, 6, selectField('내외국인', ['내국인1', '외국인9'], '내국인1 / 외국인9')),
  ],
  [
    cell(COLS.hdr, 2, 4, '외국인 단일세율 적용', { style: LBL }),
    cell(COLS.hdr, 5, 6, selectField('외국인단일세율', ['해당1', '미해당2'], '해당1 / 미해당2')),
  ],
  [
    cell(COLS.hdr, 2, 4, '외국법인 소속 파견근로자 여부', { style: LBL }),
    cell(COLS.hdr, 5, 6, selectField('외국법인파견근로자', ['해당1', '미해당2'], '해당1 / 미해당2')),
  ],
  [
    cell(COLS.hdr, 2, 4, '종교관련종사자 여부', { style: LBL }),
    cell(COLS.hdr, 5, 6, selectField('종교관련종사자', ['해당1', '미해당2'], '해당1 / 미해당2')),
  ],
  [
    cell(COLS.hdr, 2, 2, '국적', { style: LBL }),
    cell(COLS.hdr, 3, 3, textField('국적')),
    cell(COLS.hdr, 4, 5, '국적코드', { style: LBL }),
    cell(COLS.hdr, 6, 6, textField('국적코드')),
  ],
  [
    cell(COLS.hdr, 2, 3, '세대주 여부', { style: LBL }),
    cell(
      COLS.hdr,
      4,
      6,
      selectField('세대주여부', ['세대주1', '세대원2', '세대주의 배우자3'], '세대주1 / 세대원2 / 배우자3'),
    ),
  ],
  [
    cell(COLS.hdr, 2, 3, '연말정산 구분', { style: LBL }),
    cell(COLS.hdr, 4, 6, selectField('연말정산구분', ['계속근로1', '중도퇴사2'], '계속근로1 / 중도퇴사2')),
  ],
].map((row) => `<tr>${row.join('')}</tr>`)

/* ========================= 3. 징수의무자 · 소득자 ========================= */
const PARTY_ROWS = [
  [
    cell(COLS.parties, 0, 0, SECTION(['징 수', '의무자']), { rowspan: 4, style: LBL, raw: true }),
    cell(COLS.parties, 1, 2, labelWith('① 법인명(상호)', textField('(1)법인명', '200px'))),
    cell(COLS.parties, 3, 4, labelWith('② 대표자(성명)', textField('(2)대표자', '205px'))),
  ],
  [
    cell(COLS.parties, 1, 2, labelWith('③ 사업자등록번호', textField('(3)사업자등록번호', '178px'))),
    cell(COLS.parties, 3, 4, labelWith('④ 주민등록번호', textField('(4)주민등록번호', '198px'))),
  ],
  [
    cell(COLS.parties, 1, 1, '③-1 사업자단위과세자 여부', { style: LBL }),
    cell(COLS.parties, 2, 2, selectField('(3-1)사업자단위과세자여부', ['해당1', '미해당2'], '해당1 / 미해당2')),
    cell(COLS.parties, 3, 3, '③-2 종사업장 일련번호', { style: LBL }),
    cell(COLS.parties, 4, 4, textField('(3-2)종사업장일련번호')),
  ],
  [
    cell(COLS.parties, 1, 4, labelWith('⑤ 소재지(주소)', textField('(5)소재지', '480px'))),
  ],
  [
    cell(COLS.parties, 0, 0, SECTION(['소득자']), { rowspan: 2, style: LBL, raw: true }),
    cell(COLS.parties, 1, 2, labelWith('⑥ 성명', textField('(6)성명', '235px'))),
    cell(COLS.parties, 3, 4, labelWith('⑦ 주민등록번호(외국인등록번호)', textField('(7)주민등록번호', '140px'))),
  ],
  [
    cell(COLS.parties, 1, 4, labelWith('⑧ 주소', textField('(8)주소', '545px'))),
  ],
].map((row) => `<tr>${row.join('')}</tr>`)

/* ========================== 4. Ⅰ. 근무처별 소득명세 ========================== */
/** Ⅰ. 근무처별 소득명세 — 주(현)/종(전)/종(전)/⑯-1 납세조합/합계 5개 칸 */
const INCOME_ROWS_SPEC = [
  { no: '9', label: '근무처명', kind: 'text', total: null },
  { no: '10', label: '사업자등록번호', kind: 'text', total: null },
  { no: '11', label: '근무기간', kind: 'period', total: null },
  { no: '12', label: '감면기간', kind: 'period', total: null },
  { no: '13', label: '급여', kind: 'amount', total: '급여합계' },
  { no: '14', label: '상여', kind: 'amount', total: '상여합계' },
  { no: '15', label: '인정상여', kind: 'amount', total: '인정상여합계' },
  { no: '15-1', label: '주식매수선택권 행사이익', kind: 'amount', total: '주식매수선택권합계' },
  { no: '15-2', label: '우리사주조합인출금', kind: 'amount', total: '우리사주조합합계' },
  { no: '15-3', label: '임원 퇴직소득금액 한도초과액', kind: 'amount', total: '임원퇴직한도초과합계' },
  { no: '15-4', label: '직무발명보상금', kind: 'amount', total: '직무발명보상금합계' },
  { no: '16', label: '계', kind: 'amount', total: '급여계합계', sum: true },
]

const INCOME_ROWS = [
  // 머리행 — 구분 / 주(현) / 종(전) / 종(전) / ⑯-1 납세조합 / 합계
  (() => {
    const row = [
      cell(COLS.income, 0, 0, SECTION('Ⅰ.근무처별소득명세'), {
        rowspan: INCOME_ROWS_SPEC.length + 1,
        style: LBL,
        raw: true,
      }),
      cell(COLS.income, 1, 1, '구분', { style: LBL }),
      cell(COLS.income, 2, 2, '주(현)', { style: LBL }),
      cell(COLS.income, 3, 3, '종(전)', { style: LBL }),
      cell(COLS.income, 4, 4, '종(전)', { style: LBL }),
      cell(COLS.income, 5, 5, '⑯-1 납세조합', { style: LBL }),
      cell(COLS.income, 6, 6, '합계', { style: LBL }),
    ]
    return `<tr>${row.join('')}</tr>`
  })(),
  ...INCOME_ROWS_SPEC.map((spec) => {
    const field = `(${spec.no})${spec.label.replace(/\s/g, '')}`
    const labelStyle = spec.sum ? SUM : ''
    const valueCell = (index) => {
      if (index === 2) {
        // 주(현) — 직접 입력하는 칸
        if (spec.kind === 'amount') return cell(COLS.income, 2, 2, numberField(field))
        if (spec.kind === 'period') return cell(COLS.income, 2, 2, textField(field))
        return cell(COLS.income, 2, 2, textField(field))
      }
      if (index === 6) {
        // 합계 — 계산되어 들어오는 {{변수}}
        if (!spec.total) return cell(COLS.income, 6, 6, '')
        return cell(COLS.income, 6, 6, `{{${spec.total}}}`, { style: SUM })
      }
      // 종(전) 두 칸과 납세조합 — 서식지처럼 빈 칸으로 둡니다(기간 줄은 '~' 표시).
      return cell(COLS.income, index, index, spec.kind === 'period' ? '~' : '')
    }
    const row = [
      cell(COLS.income, 1, 1, `${circled(spec.no)} ${spec.label}`, { style: labelStyle, align: 'left' }),
      ...[2, 3, 4, 5, 6].map(valueCell),
    ]
    return `<tr>${row.join('')}</tr>`
  }),
]

/* ===================== 5. Ⅱ. 비과세 및 감면소득 명세 ===================== */
/** Ⅱ. 비과세 및 감면소득 명세 — 항목 / 코드 / (주현·종전·종전·납세조합·합계 5칸) */
const NONTAX_ROWS_SPEC = [
  { label: '⑱ 국외근로', code: 'M0X', total: '비과세_국외근로' },
  { label: '⑱-1 야간근로수당', code: 'O0X', total: '비과세_야간근로수당' },
  { label: '⑱-2 보육수당', code: 'Q0X', total: '비과세_보육수당' },
  { label: '⑱-3 출산지원금', code: 'Q0X', total: '비과세_출산지원금' },
  { label: '⑱-4 연구보조비', code: 'H0X', total: '비과세_연구보조비' },
  { label: '⑱-5', code: '', total: '비과세_기타' },
  { label: '~', code: '', spacer: true },
  { label: '⑱-41 임원등 할인금액', code: 'W01', total: '비과세_임원등할인금액' },
  { label: '⑲ 수련보조수당', code: 'Y22', total: '비과세_수련보조수당' },
  { label: '⑳ 비과세소득 계', code: null, total: '비과세소득계', sum: true },
  { label: '⑳-1 감면소득 계', code: null, total: '감면소득계', sum: true },
]

const NONTAX_ROWS = [
  (() => {
    const row = [
      cell(COLS.nontax, 0, 0, SECTION('Ⅱ.비과세및감면소득명세'), {
        rowspan: NONTAX_ROWS_SPEC.length,
        style: LBL,
        raw: true,
      }),
      cell(COLS.nontax, 1, 1, '⑱ 국외근로', { align: 'left' }),
      cell(COLS.nontax, 2, 2, 'M0X'),
      cell(COLS.nontax, 3, 3, ''),
      cell(COLS.nontax, 4, 4, ''),
      cell(COLS.nontax, 5, 5, ''),
      cell(COLS.nontax, 6, 6, ''),
      cell(COLS.nontax, 7, 7, '{{비과세_국외근로}}'),
    ]
    return `<tr>${row.join('')}</tr>`
  })(),
  ...NONTAX_ROWS_SPEC.slice(1).map((spec) => {
    // ⑳·⑳-1 은 코드 칸이 없어 항목 이름 칸이 코드 칸까지 이어집니다.
    const labelTo = spec.code === null ? 2 : 1
    const row = [
      cell(COLS.nontax, 1, labelTo, spec.label, { style: spec.sum ? SUM : '', align: 'left' }),
    ]
    if (spec.code !== null) row.push(cell(COLS.nontax, 2, 2, spec.code))
    row.push(
      cell(COLS.nontax, 3, 3, ''),
      cell(COLS.nontax, 4, 4, ''),
      cell(COLS.nontax, 5, 5, ''),
      cell(COLS.nontax, 6, 6, ''),
      cell(COLS.nontax, 7, 7, spec.total ? `{{${spec.total}}}` : '', { style: spec.sum ? SUM : '' }),
    )
    return `<tr>${row.join('')}</tr>`
  }),
]

/* ============================ 6. Ⅲ. 세액명세 ============================ */
const sode = (name) => numberField(name)

const TAX_ROWS = [
  [
    cell(COLS.tax, 0, 0, SECTION('Ⅲ.세액명세'), { rowspan: 6, style: LBL, raw: true }),
    cell(COLS.tax, 1, 4, '구분', { style: LBL }),
    cell(COLS.tax, 5, 5, '77 소득세', { style: LBL }),
    cell(COLS.tax, 6, 6, '78 지방소득세', { style: LBL }),
    cell(COLS.tax, 7, 7, '79 농어촌특별세', { style: LBL }),
  ],
  [
    cell(COLS.tax, 1, 4, '71 결정세액', { align: 'left' }),
    cell(COLS.tax, 5, 5, sode('(71)결정세액_소득세')),
    cell(COLS.tax, 6, 6, sode('(71)결정세액_지방소득세')),
    cell(COLS.tax, 7, 7, sode('(71)결정세액_농어촌특별세')),
  ],
  [
    cell(COLS.tax, 1, 1, SECTION(['기납부', '세액']), { rowspan: 2, style: LBL, raw: true }),
    cell(COLS.tax, 2, 2, '72 종(전)근무지<br>(결정세액란의<br>세액을 적습니다)', { align: 'left' }),
    cell(COLS.tax, 3, 3, SECTION(['사업', '자', '등록', '번호']), { style: LBL, raw: true }),
    cell(COLS.tax, 4, 4, textField('(72)종전근무지_사업자등록번호')),
    cell(COLS.tax, 5, 5, sode('(72)기납부세액_소득세')),
    cell(COLS.tax, 6, 6, sode('(72)기납부세액_지방소득세')),
    cell(COLS.tax, 7, 7, sode('(72)기납부세액_농어촌특별세')),
  ],
  [
    cell(COLS.tax, 2, 4, '73 주(현)근무지', { align: 'left' }),
    cell(COLS.tax, 5, 5, sode('(73)기납부세액_소득세')),
    cell(COLS.tax, 6, 6, sode('(73)기납부세액_지방소득세')),
    cell(COLS.tax, 7, 7, sode('(73)기납부세액_농어촌특별세')),
  ],
  [
    cell(COLS.tax, 1, 4, '74 납부특례세액', { align: 'left' }),
    cell(COLS.tax, 5, 5, sode('(74)납부특례세액_소득세')),
    cell(COLS.tax, 6, 6, sode('(74)납부특례세액_지방소득세')),
    cell(COLS.tax, 7, 7, sode('(74)납부특례세액_농어촌특별세')),
  ],
  [
    cell(COLS.tax, 1, 4, '75 차감징수세액(71-72-73-74)', { align: 'left', style: SUM }),
    cell(COLS.tax, 5, 5, sode('(75)차감징수세액_소득세'), { style: SUM }),
    cell(COLS.tax, 6, 6, sode('(75)차감징수세액_지방소득세'), { style: SUM }),
    cell(COLS.tax, 7, 7, sode('(75)차감징수세액_농어촌특별세'), { style: SUM }),
  ],
].map((row) => `<tr>${row.join('')}</tr>`)

/* =========================== 7. 영수 · 작성일 · 서명 =========================== */
/* 원본 서식처럼 칸 구분선 없이 한 덩어리 — 표 자체의 테두리만 남깁니다. */
const NO_LINE = { bare: 'data-cell-border="none"' }

const FOOTER_ROWS = [
  [
    cell(COLS.footer, 0, 1, '위의 원천징수액(근로소득)을 정히 영수(지급)합니다.', { align: 'left', ...NO_LINE }),
    cell(COLS.footer, 2, 2, `년&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;월&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;일&nbsp;&nbsp;${dateField('작성일', '110px')}`, {
      align: 'right',
      ...NO_LINE,
    }),
  ],
  [
    cell(COLS.footer, 0, 0, '', NO_LINE),
    cell(COLS.footer, 1, 1, '징수(보고)의무자', NO_LINE),
    cell(COLS.footer, 2, 2, '(서명 또는 인)', { align: 'right', ...NO_LINE }),
  ],
  [
    cell(COLS.footer, 0, 2, '세무서장&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;귀하', { align: 'left', ...NO_LINE }),
  ],
].map((row) => `<tr>${row.join('')}</tr>`)

/* --------------------------------- 문서 조립 --------------------------------- */
export const WITHHOLDING_TEMPLATE_HTML = [
  table('note', NOTE_ROWS),
  table('hdr', HDR_ROWS),
  table('parties', PARTY_ROWS),
  table('income', INCOME_ROWS),
  table('nontax', NONTAX_ROWS),
  table('tax', TAX_ROWS),
  table('footer', FOOTER_ROWS),
].join('\n')

/** 합계 칸에 {{변수}}로 들어가는 값 (샘플) */
export const WITHHOLDING_DATA = {
  급여합계: '48,000,000',
  상여합계: '6,000,000',
  인정상여합계: '0',
  주식매수선택권합계: '0',
  우리사주조합합계: '0',
  임원퇴직한도초과합계: '0',
  직무발명보상금합계: '0',
  급여계합계: '54,000,000',
  비과세_국외근로: '0',
  비과세_야간근로수당: '0',
  비과세_보육수당: '2,400,000',
  비과세_출산지원금: '0',
  비과세_연구보조비: '0',
  비과세_기타: '0',
  비과세_임원등할인금액: '0',
  비과세_수련보조수당: '0',
  비과세소득계: '2,400,000',
  감면소득계: '0',
}

export const WITHHOLDING_DATA_TEXT = JSON.stringify(WITHHOLDING_DATA, null, 2)

/** 값 칸(form 컴포넌트)에 미리 채워 둘 샘플 값 */
export const WITHHOLDING_FIELD_DEFAULTS = {
  관리번호: '2025-0001',
  소득자보관용: true,
  발행자보관용: false,
  발행자보고용: false,
  거주구분: '거주자1',
  거주지국: '대한민국',
  거주지국코드: 'KR',
  내외국인: '내국인1',
  외국인단일세율: '미해당2',
  외국법인파견근로자: '미해당2',
  종교관련종사자: '미해당2',
  국적: '대한민국',
  국적코드: 'KR',
  세대주여부: '세대주1',
  연말정산구분: '계속근로1',
  '(1)법인명': '(주)대한테크',
  '(2)대표자': '김대한',
  '(3)사업자등록번호': '123-45-67890',
  '(4)주민등록번호': '110-81-12345',
  '(3-1)사업자단위과세자여부': '미해당2',
  '(3-2)종사업장일련번호': '-',
  '(5)소재지': '서울특별시 은평구 통일로 123, 4층',
  '(6)성명': '홍길동',
  '(7)주민등록번호': '900101-1******',
  '(8)주소': '서울특별시 은평구 수색로 100, 101동 1001호',
  '(9)근무처명': '(주)대한테크',
  '(10)사업자등록번호': '123-45-67890',
  '(11)근무기간': '2025.1.1~12.31',
  '(12)감면기간': '-',
  '(13)급여': '48000000',
  '(14)상여': '6000000',
  '(15)인정상여': '0',
  '(15-1)주식매수선택권행사이익': '0',
  '(15-2)우리사주조합인출금': '0',
  '(15-3)임원퇴직소득금액한도초과액': '0',
  '(15-4)직무발명보상금': '0',
  '(16)계': '54000000',
  '(71)결정세액_소득세': '1240000',
  '(71)결정세액_지방소득세': '124000',
  '(71)결정세액_농어촌특별세': '0',
  '(72)종전근무지_사업자등록번호': '-',
  '(72)기납부세액_소득세': '0',
  '(72)기납부세액_지방소득세': '0',
  '(72)기납부세액_농어촌특별세': '0',
  '(73)기납부세액_소득세': '1180000',
  '(73)기납부세액_지방소득세': '118000',
  '(73)기납부세액_농어촌특별세': '0',
  '(74)납부특례세액_소득세': '0',
  '(74)납부특례세액_지방소득세': '0',
  '(74)납부특례세액_농어촌특별세': '0',
  '(75)차감징수세액_소득세': '60000',
  '(75)차감징수세액_지방소득세': '6000',
  '(75)차감징수세액_농어촌특별세': '0',
  작성일: '2026-02-20',
}
