/**
 * 국세청 소득세법 시행규칙 [별지 제24호서식(2)]
 * 「퇴직소득 원천징수영수증 / 지급명세서」 <개정 2026. 5. 22.> (앞쪽) 서식.
 *
 * ─ 원본 : 국세청 주요서식 게시판의 공식 한글 파일
 *        ([별지 제24호서식(2)]퇴직소득지급명세서(2026.5.22.).hwp, nttSn=1353186)
 *   · rhwp dump 로 표의 실제 격자(46행×35열, 셀 192개)와 셀마다의 폭·높이(HWPUNIT)를 읽어
 *     화면 폭 644px 에 맞춰 그대로 옮겼습니다. (1 HWPUNIT = 1/7200인치, 100 HWPUNIT = 1pt)
 *   · 원본 표는 170.5mm × 264.7mm — A4 본문(180mm) 안에 들어가는 실제 크기 그대로입니다.
 *   · 표를 구역 10개(안내 줄·표제부·징수의무자/소득자·퇴직급여현황·근속연수·과세표준계산·
 *     세액계산·이연퇴직소득세액계산·납부명세·하단 영수)로 나눠 각 구역의 열 경계를 원본
 *     좌표 그대로 잡았습니다. 구역마다 열 구성이 달라도 원본과 같은 위치에 놓입니다.
 *
 * ─ 라벨(고정 서식 글자)과 값을 분리했습니다.
 *   · 라벨 칸 : 회색 배경 + 항목 번호(⑬, ㉘ …)가 붙은 고정 글자
 *   · 값 칸   : formText · formNumber · formSelect · formDate · formCheckbox
 *               또는 계산되어 들어가는 {{변수}}
 *   필드 이름은 서식의 항목 번호를 그대로 붙여 (13)근무처명_최종, (28)퇴직소득 처럼 씁니다.
 */

/* ------------------------------- 칸 폭 (px) ------------------------------- */
const COLS = {
  note: [388, 256],
  hdr: [84, 354, 57, 36, 86, 27],
  parties: [35, 46, 52, 124, 86, 95, 28, 64, 14, 100],
  pay: [24, 157, 157, 158, 148],
  tenure: [24, 86, 71, 58, 59, 61, 59, 55, 57, 57, 57],
  base: [81, 257, 306],
  taxcal: [81, 257, 306],
  defer: [24, 93, 67, 68, 67, 61, 78, 86, 100],
  payment: [24, 93, 107, 107, 107, 106, 100],
  footer: [301, 14, 329],
}

/* ------------------------------ 칸 배경색 ------------------------------ */
const LBL = 'background-color: rgb(241, 245, 249)' // 항목 이름 칸
const SUM = 'background-color: rgb(226, 232, 240)' // 합계·계산 칸
const OFF = 'background-color: rgb(148, 163, 184)' // 원본에서 회색으로 막아 둔 칸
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

/** 구역 이름 — 좁은 칸에서도 서식지처럼 세로로 쌓습니다. */
const SECTION = (text) =>
  `<h3 style="text-align: center">${(Array.isArray(text) ? text : String(text).split('')).join('<br>')}</h3>`

const table = (variant, rows) => `<table data-variant="${variant}"><tbody>\n${rows.join('\n')}\n</tbody></table>`
const rowsOf = (list) => list.map((row) => `<tr>${row.join('')}</tr>`)

/* ============================== 1. 머리글 안내 줄 ============================== */
const NOTE_ROWS = rowsOf([
  [
    cell(COLS.note, 0, 0, '[별지 제24호서식(2)] &lt;개정 2026. 5. 22.&gt;', { bare: PLAIN, align: 'left' }),
    cell(COLS.note, 1, 1, '(앞쪽)', { bare: PLAIN, align: 'right' }),
  ],
])

/* ================================ 2. 표제부 ================================ */
/* 관리번호(5줄 병합) · 표제(5줄 병합) · 오른쪽 분류표(5줄×4칸) */
const HDR_ROWS = rowsOf([
  [
    cell(
      COLS.hdr,
      0,
      0,
      `${SECTION(['관리', '번호'])}<p style="text-align: center">${textField('관리번호')}</p>`,
      { rowspan: 5, style: LBL, raw: true },
    ),
    cell(
      COLS.hdr,
      1,
      1,
      `<h1 style="text-align: center">퇴직소득원천징수영수증/지급명세서</h1>` +
        `<p style="text-align: center">(${checkField('소득자보관용', '소득자 보관용')} ${checkField(
          '발행자보관용',
          '발행자 보관용',
        )} ${checkField('발행자보고용', '발행자 보고용')})</p>`,
      { rowspan: 5, raw: true },
    ),
    cell(COLS.hdr, 2, 3, '거주구분', { style: LBL }),
    cell(COLS.hdr, 4, 5, selectField('거주구분', ['거주자1', '비거주자2'], '거주자1 / 비거주자2')),
  ],
  [
    cell(COLS.hdr, 2, 3, '내ㆍ외국인', { style: LBL }),
    cell(COLS.hdr, 4, 5, selectField('내외국인', ['내국인1', '외국인9'], '내국인1 / 외국인9')),
  ],
  [
    cell(COLS.hdr, 2, 3, '종교관련종사자 여부', { style: LBL }),
    cell(COLS.hdr, 4, 5, selectField('종교관련종사자', ['해당1', '미해당2'], '해당1 / 미해당2')),
  ],
  [
    cell(COLS.hdr, 2, 2, '거주지국', { style: LBL }),
    cell(COLS.hdr, 3, 3, textField('거주지국')),
    cell(COLS.hdr, 4, 4, '거주지국코드', { style: LBL }),
    cell(COLS.hdr, 5, 5, textField('거주지국코드')),
  ],
  [
    cell(COLS.hdr, 2, 3, '징수의무자 구분', { style: LBL }),
    cell(
      COLS.hdr,
      4,
      5,
      selectField('징수의무자구분', ['사업장1', '공적연금사업자3'], '사업장1 / 공적연금사업자3'),
    ),
  ],
])

/* ========================= 3. 징수의무자 · 소득자 · 귀속연도 ========================= */
const PARTY_ROWS = rowsOf([
  [
    cell(COLS.parties, 0, 0, SECTION(['징 수', '의무자']), { rowspan: 2, style: LBL, raw: true }),
    cell(COLS.parties, 1, 2, '① 사업자등록번호', { style: LBL }),
    cell(COLS.parties, 3, 3, textField('(1)사업자등록번호')),
    cell(COLS.parties, 4, 4, '② 법인명(상호)', { style: LBL }),
    cell(COLS.parties, 5, 5, textField('(2)법인명')),
    cell(COLS.parties, 6, 7, '③ 대표자(성명)', { style: LBL }),
    cell(COLS.parties, 8, 9, textField('(3)대표자')),
  ],
  [
    cell(COLS.parties, 1, 2, '④ 법인(주민)등록번호', { style: LBL }),
    cell(COLS.parties, 3, 3, textField('(4)법인등록번호')),
    cell(COLS.parties, 4, 4, '⑤ 소재지(주소)', { style: LBL }),
    cell(COLS.parties, 5, 9, textField('(5)소재지')),
  ],
  [
    cell(COLS.parties, 0, 0, '소득자', { rowspan: 3, style: LBL }),
    cell(COLS.parties, 1, 2, '⑥ 성명', { style: LBL }),
    cell(COLS.parties, 3, 3, textField('(6)성명')),
    cell(COLS.parties, 4, 4, '⑦ 주민등록번호', { style: LBL }),
    cell(COLS.parties, 5, 6, textField('(7)주민등록번호')),
    cell(COLS.parties, 7, 9, ''),
  ],
  [
    cell(COLS.parties, 1, 2, '⑧ 주소', { style: LBL }),
    cell(COLS.parties, 3, 6, textField('(8)주소')),
    cell(COLS.parties, 7, 8, '⑨ 임원 여부', { style: LBL }),
    cell(COLS.parties, 9, 9, selectField('(9)임원여부', ['해당', '미해당'], '해당 / 미해당')),
  ],
  [
    cell(COLS.parties, 1, 2, '⑩ 확정급여형 퇴직연금제도 가입일', { style: LBL }),
    cell(COLS.parties, 3, 6, dateField('(10)퇴직연금가입일')),
    cell(COLS.parties, 7, 8, '⑪ 2011.12.31.퇴직금', { style: LBL }),
    cell(COLS.parties, 9, 9, numberField('(11)2011퇴직금')),
  ],
  [
    cell(COLS.parties, 0, 1, '귀 속 연 도', { style: LBL }),
    cell(
      COLS.parties,
      2,
      3,
      `부터&nbsp;${dateField('귀속연도_부터', '78px')}<br>까지&nbsp;${dateField('귀속연도_까지', '78px')}`,
      { raw: false, align: 'left' },
    ),
    cell(COLS.parties, 4, 4, '⑫ 퇴직사유', { style: LBL }),
    cell(
      COLS.parties,
      5,
      9,
      `${checkField('퇴직사유_정년퇴직', '정년퇴직')} ${checkField('퇴직사유_정리해고', '정리해고')} ${checkField(
        '퇴직사유_자발적퇴직',
        '자발적 퇴직',
      )}<br>${checkField('퇴직사유_임원퇴직', '임원퇴직')} ${checkField('퇴직사유_중간정산', '중간정산')} ${checkField(
        '퇴직사유_기타',
        '기 타',
      )}`,
      { raw: false, align: 'left' },
    ),
  ],
])

/* ====================== 4. 퇴직급여현황 ⑬~⑱ ====================== */
const PAY_ROWS = rowsOf([
  [
    cell(COLS.pay, 0, 0, SECTION(['퇴직', '급여', '현황']), { rowspan: 7, style: LBL, raw: true }),
    cell(COLS.pay, 1, 1, '근 무 처 구 분', { style: LBL }),
    cell(COLS.pay, 2, 2, '중간지급 등', { style: LBL }),
    cell(COLS.pay, 3, 3, '최종', { style: LBL }),
    cell(COLS.pay, 4, 4, '정산', { style: LBL }),
  ],
  [
    cell(COLS.pay, 1, 1, '⑬ 근무처명', { style: LBL }),
    cell(COLS.pay, 2, 2, ''),
    cell(COLS.pay, 3, 3, textField('(13)근무처명_최종')),
    cell(COLS.pay, 4, 4, '', { style: OFF }),
  ],
  [
    cell(COLS.pay, 1, 1, '⑭ 사업자등록번호', { style: LBL }),
    cell(COLS.pay, 2, 2, ''),
    cell(COLS.pay, 3, 3, textField('(14)사업자등록번호_최종')),
    cell(COLS.pay, 4, 4, '', { style: OFF }),
  ],
  [
    cell(COLS.pay, 1, 1, '⑮ 퇴직급여', { style: LBL }),
    cell(COLS.pay, 2, 2, ''),
    cell(COLS.pay, 3, 3, numberField('(15)퇴직급여_최종')),
    cell(COLS.pay, 4, 4, numberField('(15)퇴직급여_정산')),
  ],
  [
    cell(COLS.pay, 1, 1, '⑯ 비과세 퇴직급여', { style: LBL }),
    cell(COLS.pay, 2, 2, ''),
    cell(COLS.pay, 3, 3, numberField('(16)비과세퇴직급여_최종')),
    cell(COLS.pay, 4, 4, numberField('(16)비과세퇴직급여_정산')),
  ],
  [
    cell(COLS.pay, 1, 1, '⑰ 과세대상 퇴직급여(⑮-⑯)', { style: LBL }),
    cell(COLS.pay, 2, 2, ''),
    cell(COLS.pay, 3, 3, numberField('(17)과세대상퇴직급여_최종')),
    cell(COLS.pay, 4, 4, numberField('(17)과세대상퇴직급여_정산')),
  ],
  [
    cell(COLS.pay, 1, 1, '⑱ 과세이연 여부', { style: LBL }),
    cell(
      COLS.pay,
      2,
      2,
      `${checkField('과세이연여부_해당', '해당')} ${checkField('과세이연여부_미해당', '미해당')}`,
      { raw: false },
    ),
    cell(COLS.pay, 3, 3, '', { style: OFF }),
    cell(COLS.pay, 4, 4, '', { style: OFF }),
  ],
])

/* ====================== 5. 근속연수 ⑲~㉗ ====================== */
const tenureHead = [
  cell(COLS.tenure, 0, 0, SECTION(['근속', '연수']), { rowspan: 4, style: LBL, raw: true }),
  cell(COLS.tenure, 1, 1, '구 분', { style: LBL }),
  cell(COLS.tenure, 2, 2, '⑲ 입사일', { style: LBL }),
  cell(COLS.tenure, 3, 3, '⑳ 기산일', { style: LBL }),
  cell(COLS.tenure, 4, 4, '㉑ 퇴사일', { style: LBL }),
  cell(COLS.tenure, 5, 5, '㉒ 지급일', { style: LBL }),
  cell(COLS.tenure, 6, 6, '㉓ 근속월수', { style: LBL }),
  cell(COLS.tenure, 7, 7, '㉔ 제외월수', { style: LBL }),
  cell(COLS.tenure, 8, 8, '㉕ 가산월수', { style: LBL }),
  cell(COLS.tenure, 9, 9, '㉖ 중복월수', { style: LBL }),
  cell(COLS.tenure, 10, 10, '㉗ 근속연수', { style: LBL }),
]

/** 근속연수 칸 이름 — 열 위치마다 항목 번호가 다릅니다. */
const TENURE_FIELDS = {
  2: '(19)입사일',
  3: '(20)기산일',
  4: '(21)퇴사일',
  5: '(22)지급일',
  6: '(23)근속월수',
  7: '(24)제외월수',
  8: '(25)가산월수',
  9: '(26)중복월수',
  10: '(27)근속연수',
}

/** 근속연수 한 줄 — 최종분·정산만 값 칸(입력)으로 두고 중간지급은 서식지 그대로 둡니다. */
const tenureRow = (label, rowName, values) => {
  const head = cell(COLS.tenure, 1, 1, label, { style: LBL, align: 'left' })
  const cells = []
  for (let i = 2; i <= 10; i += 1) {
    const spec = values[i]
    if (!spec) {
      cells.push(cell(COLS.tenure, i, i, ''))
    } else if (spec === 'off') {
      cells.push(cell(COLS.tenure, i, i, '', { style: OFF }))
    } else if (spec === 'date') {
      cells.push(cell(COLS.tenure, i, i, textField(`${TENURE_FIELDS[i]}_${rowName}`, '100%')))
    } else {
      cells.push(cell(COLS.tenure, i, i, numberField(`${TENURE_FIELDS[i]}_${rowName}`, '100%')))
    }
  }
  return [head, ...cells]
}

const TENURE_ROWS = rowsOf([
  tenureHead,
  // 중간지급 근속연수 — 원본에서 ㉖ 중복월수 칸이 회색
  tenureRow('중간지급 근속연수', '', { 2: '', 3: '', 4: '', 5: '', 6: '', 7: '', 8: '', 9: 'off', 10: '' }),
  // 최종 근속연수 — ㉖ 중복월수 회색, 나머지는 값 칸
  tenureRow('최종 근속연수', '최종', {
    2: 'date',
    3: 'date',
    4: 'date',
    5: 'date',
    6: 'num',
    7: 'num',
    8: 'num',
    9: 'off',
    10: 'num',
  }),
  // 정산 근속연수 — ㉒ 지급일 회색
  tenureRow('정산 근속연수', '정산', {
    2: 'date',
    3: 'date',
    4: 'date',
    5: 'off',
    6: 'num',
    7: 'num',
    8: 'num',
    9: 'num',
    10: 'num',
  }),
])

/* ====================== 6. 과세표준 계산 ㉘~㉜ ====================== */
const BASE_SPEC = [
  { no: '28', label: '퇴직소득(⑰)', sum: false },
  { no: '29', label: '근속연수공제', sum: false },
  { no: '30', label: '환산급여[(㉘-㉙)× 12배/정산근속연수]', sum: false },
  { no: '31', label: '환산급여별공제', sum: false },
  { no: '32', label: '퇴직소득과세표준(㉚-㉛)', sum: true },
]

const calcRows = (cols, title, spec) => {
  const headRow = [
    cell(cols, 0, 0, SECTION(title), { rowspan: spec.length + 1, style: LBL, raw: true }),
    cell(cols, 1, 1, '계 산 내 용', { style: LBL }),
    cell(cols, 2, 2, '금    액', { style: LBL }),
  ]
  const body = spec.map((item) => [
    cell(cols, 1, 1, item.label, { style: item.sum ? SUM : '', align: 'left' }),
    cell(cols, 2, 2, numberField(item.field), { style: item.sum ? SUM : '' }),
  ])
  return rowsOf([headRow, ...body])
}

const BASE_ROWS = calcRows(COLS.base, ['과세표준', '계산'], [
  { label: '㉘ 퇴직소득(⑰)', field: '(28)퇴직소득' },
  { label: '㉙ 근속연수공제', field: '(29)근속연수공제' },
  { label: '㉚ 환산급여[(㉘-㉙)× 12배/정산근속연수]', field: '(30)환산급여' },
  { label: '㉛ 환산급여별공제', field: '(31)환산급여별공제' },
  { label: '㉜ 퇴직소득과세표준(㉚-㉛)', field: '(32)퇴직소득과세표준', sum: true },
])

/* ====================== 7. 퇴직소득 세액계산 ㉝~㊲ ====================== */
const TAXCAL_ROWS = calcRows(COLS.taxcal, ['퇴직소득', '세액계산'], [
  { label: '㉝ 환산산출세액(㉜× 세율)', field: '(33)환산산출세액' },
  { label: '㉞ 퇴직소득 산출세액(㉝× 정산근속연수/12배)', field: '(34)퇴직소득산출세액' },
  { label: '㉟ 세액공제', field: '(35)세액공제' },
  { label: '㊱ 기납부(또는 기과세이연)세액', field: '(36)기납부세액' },
  { label: '㊲ 신고대상세액(㉞-㉟-㊱)', field: '(37)신고대상세액', sum: true },
])

/* ============== 8. 이연퇴직소득세액 계산 ㊳~㊷ ============== */
const DEFER_ROWS = rowsOf([
  [
    cell(COLS.defer, 0, 0, SECTION(['이연', '퇴직', '소득', '세액', '계산']), {
      rowspan: 5,
      style: LBL,
      raw: true,
    }),
    cell(COLS.defer, 1, 1, '㊳ 신고대상세액(㊲)', { rowspan: 2, style: LBL }),
    cell(COLS.defer, 2, 6, '연금계좌 입금명세', { style: LBL }),
    cell(COLS.defer, 7, 7, '㊵ 퇴직급여(⑰)', { rowspan: 2, style: LBL }),
    cell(COLS.defer, 8, 8, '㊶ 이연퇴직소득세<br>(㊳×㊴/㊵)', { rowspan: 2, style: LBL }),
  ],
  [
    cell(COLS.defer, 2, 2, '연금계좌취급자', { style: LBL }),
    cell(COLS.defer, 3, 3, '사업자등록번호', { style: LBL }),
    cell(COLS.defer, 4, 4, '계좌번호', { style: LBL }),
    cell(COLS.defer, 5, 5, '입금일', { style: LBL }),
    cell(COLS.defer, 6, 6, '㊴ 계좌입금금액', { style: LBL }),
  ],
  [
    cell(COLS.defer, 1, 1, numberField('(38)신고대상세액'), { rowspan: 3 }),
    cell(COLS.defer, 2, 2, textField('연금계좌취급자')),
    cell(COLS.defer, 3, 3, textField('연금계좌_사업자등록번호')),
    cell(COLS.defer, 4, 4, textField('연금계좌_계좌번호')),
    cell(COLS.defer, 5, 5, textField('연금계좌_입금일')),
    cell(COLS.defer, 6, 6, numberField('(39)계좌입금금액_1')),
    cell(COLS.defer, 7, 7, numberField('(40)퇴직급여'), { rowspan: 3 }),
    cell(COLS.defer, 8, 8, numberField('(41)이연퇴직소득세'), { rowspan: 3 }),
  ],
  [
    cell(COLS.defer, 2, 2, textField('연금계좌취급자_2')),
    cell(COLS.defer, 3, 3, textField('연금계좌_사업자등록번호_2')),
    cell(COLS.defer, 4, 4, textField('연금계좌_계좌번호_2')),
    cell(COLS.defer, 5, 5, textField('연금계좌_입금일_2')),
    cell(COLS.defer, 6, 6, numberField('(39)계좌입금금액_2')),
  ],
  [
    cell(COLS.defer, 2, 5, '㊷ 합   계', { style: SUM }),
    cell(COLS.defer, 6, 6, '{{계좌입금금액합계}}', { style: SUM }),
  ],
])

/* ====================== 9. 납부명세 ㊸~㊻ ====================== */
const PAYMENT_ROWS = rowsOf([
  [
    cell(COLS.payment, 0, 0, SECTION(['납', '부', '명', '세']), { rowspan: 5, style: LBL, raw: true }),
    cell(COLS.payment, 1, 1, '구           분', { style: LBL }),
    cell(COLS.payment, 2, 2, '소득세', { style: LBL }),
    cell(COLS.payment, 3, 3, '지방소득세', { style: LBL }),
    cell(COLS.payment, 4, 4, '농어촌특별세', { style: LBL }),
    cell(COLS.payment, 5, 5, '계', { style: LBL }),
    cell(
      COLS.payment,
      6,
      6,
      '<p>부표 작성 여부</p><p style="font-size: 5.2pt; line-height: 1.2">※ (뒤쪽) 작성방법 제13호에 해당하는<br>경우 “○” 표시를 합니다.</p>',
      { rowspan: 4, style: LBL, raw: true },
    ),
  ],
  [
    cell(COLS.payment, 1, 1, '㊸ 신고대상세액(㊲)', { style: LBL }),
    cell(COLS.payment, 2, 2, numberField('(43)신고대상세액_소득세')),
    cell(COLS.payment, 3, 3, numberField('(43)신고대상세액_지방소득세')),
    cell(COLS.payment, 4, 4, numberField('(43)신고대상세액_농어촌특별세')),
    cell(COLS.payment, 5, 5, '{{신고대상세액계}}', { style: SUM }),
  ],
  [
    cell(COLS.payment, 1, 1, '㊹ 이연퇴직소득세(㊶)', { style: LBL }),
    cell(COLS.payment, 2, 2, numberField('(44)이연퇴직소득세_소득세')),
    cell(COLS.payment, 3, 3, numberField('(44)이연퇴직소득세_지방소득세')),
    cell(COLS.payment, 4, 4, numberField('(44)이연퇴직소득세_농어촌특별세')),
    cell(COLS.payment, 5, 5, '{{이연퇴직소득세계}}', { style: SUM }),
  ],
  [
    cell(COLS.payment, 1, 1, '㊺ 기납부원천징수세액', { style: LBL }),
    cell(COLS.payment, 2, 2, numberField('(45)기납부원천징수세액_소득세')),
    cell(COLS.payment, 3, 3, numberField('(45)기납부원천징수세액_지방소득세')),
    cell(COLS.payment, 4, 4, numberField('(45)기납부원천징수세액_농어촌특별세')),
    cell(COLS.payment, 5, 5, '{{기납부원천징수세액계}}', { style: SUM }),
  ],
  [
    cell(COLS.payment, 1, 1, '㊻ 차감원천징수세액', { style: SUM }),
    cell(COLS.payment, 2, 2, numberField('(46)차감원천징수세액_소득세'), { style: SUM }),
    cell(COLS.payment, 3, 3, numberField('(46)차감원천징수세액_지방소득세'), { style: SUM }),
    cell(COLS.payment, 4, 4, numberField('(46)차감원천징수세액_농어촌특별세'), { style: SUM }),
    cell(COLS.payment, 5, 5, '{{차감원천징수세액계}}', { style: SUM }),
    cell(COLS.payment, 6, 6, checkField('부표작성여부', '○'), { style: SUM }),
  ],
])

/* =========================== 10. 영수 · 작성일 · 서명 =========================== */
const NO_LINE = { bare: 'data-cell-border="none"' }

const FOOTER_ROWS = rowsOf([
  [
    cell(COLS.footer, 0, 2, '위의 원천징수세액(퇴직소득)을 정히 영수(지급)합니다.', { align: 'left', ...NO_LINE }),
  ],
  [cell(COLS.footer, 0, 2, `년&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;월&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;일&nbsp;&nbsp;${dateField('작성일', '110px')}`, { align: 'right', ...NO_LINE })],
  [
    cell(COLS.footer, 0, 1, '징수(보고)의무자', NO_LINE),
    cell(COLS.footer, 2, 2, '(서명 또는 인)', { align: 'right', ...NO_LINE }),
  ],
  [
    cell(COLS.footer, 0, 1, '세 무 서 장', { align: 'left', ...NO_LINE }),
    cell(COLS.footer, 2, 2, '귀하', { align: 'right', ...NO_LINE }),
  ],
  [
    cell(COLS.footer, 0, 0, '', NO_LINE),
    cell(COLS.footer, 1, 2, '210mm×297mm[백상지80g/㎡ 또는 중질지80g/㎡]', { align: 'right', ...NO_LINE }),
  ],
])

/* --------------------------------- 문서 조립 --------------------------------- */
export const RETIREMENT_TEMPLATE_HTML = [
  table('note', NOTE_ROWS),
  table('hdr', HDR_ROWS),
  table('parties', PARTY_ROWS),
  table('pay', PAY_ROWS),
  table('tenure', TENURE_ROWS),
  table('base', BASE_ROWS),
  table('taxcal', TAXCAL_ROWS),
  table('defer', DEFER_ROWS),
  table('payment', PAYMENT_ROWS),
  table('footer', FOOTER_ROWS),
].join('\n')

/** 합계 칸에 {{변수}}로 들어가는 값 (샘플 — IRP 1억원 이연, 5천만원 현금 수령) */
export const RETIREMENT_DATA = {
  계좌입금금액합계: '100,000,000',
  신고대상세액계: '5,981,250',
  이연퇴직소득세계: '3,987,500',
  기납부원천징수세액계: '0',
  차감원천징수세액계: '1,993,750',
}

export const RETIREMENT_DATA_TEXT = JSON.stringify(RETIREMENT_DATA, null, 2)

/** 값 칸(form 컴포넌트)에 미리 채워 둘 샘플 값 */
export const RETIREMENT_FIELD_DEFAULTS = {
  관리번호: '2026-0001',
  소득자보관용: true,
  발행자보관용: false,
  발행자보고용: false,
  거주구분: '거주자1',
  내외국인: '내국인1',
  종교관련종사자: '미해당2',
  거주지국: '대한민국',
  거주지국코드: 'KR',
  징수의무자구분: '사업장1',
  '(1)사업자등록번호': '123-45-67890',
  '(2)법인명': '(주)대한테크',
  '(3)대표자': '김대한',
  '(4)법인등록번호': '110111-1234567',
  '(5)소재지': '서울특별시 은평구 통일로 123, 4층',
  '(6)성명': '홍길동',
  '(7)주민등록번호': '710918-1******',
  '(8)주소': '서울특별시 은평구 수색로 100, 101동 1001호',
  '(9)임원여부': '미해당',
  '(10)퇴직연금가입일': '2018-01-01',
  '(11)2011퇴직금': '0',
  귀속연도_부터: '2026-01-01',
  귀속연도_까지: '2026-12-31',
  퇴직사유_정년퇴직: false,
  퇴직사유_정리해고: false,
  퇴직사유_자발적퇴직: true,
  퇴직사유_임원퇴직: false,
  퇴직사유_중간정산: false,
  퇴직사유_기타: false,
  '(13)근무처명_최종': '(주)대한테크',
  '(14)사업자등록번호_최종': '123-45-67890',
  '(15)퇴직급여_최종': '150000000',
  '(15)퇴직급여_정산': '150000000',
  '(16)비과세퇴직급여_최종': '0',
  '(16)비과세퇴직급여_정산': '0',
  '(17)과세대상퇴직급여_최종': '150000000',
  '(17)과세대상퇴직급여_정산': '150000000',
  과세이연여부_해당: true,
  과세이연여부_미해당: false,
  '(19)입사일_최종': '2011-03-02',
  '(20)기산일_최종': '2011-03-02',
  '(21)퇴사일_최종': '2026-06-30',
  '(22)지급일_최종': '2026-07-10',
  '(23)근속월수_최종': '184',
  '(24)제외월수_최종': '0',
  '(25)가산월수_최종': '0',
  '(27)근속연수_최종': '15',
  '(19)입사일_정산': '2011-03-02',
  '(20)기산일_정산': '2011-03-02',
  '(21)퇴사일_정산': '2026-06-30',
  '(23)근속월수_정산': '184',
  '(24)제외월수_정산': '0',
  '(25)가산월수_정산': '0',
  '(26)중복월수_정산': '0',
  '(27)근속연수_정산': '15',
  '(28)퇴직소득': '150000000',
  '(29)근속연수공제': '27500000',
  '(30)환산급여': '98000000',
  '(31)환산급여별공제': '60600000',
  '(32)퇴직소득과세표준': '37400000',
  '(33)환산산출세액': '4350000',
  '(34)퇴직소득산출세액': '5437500',
  '(35)세액공제': '0',
  '(36)기납부세액': '0',
  '(37)신고대상세액': '5437500',
  '(38)신고대상세액': '5437500',
  연금계좌취급자: '미래에셋증권',
  연금계좌_사업자등록번호: '101-81-12345',
  연금계좌_계좌번호: '123-45-678901',
  연금계좌_입금일: '2026-07-10',
  '(39)계좌입금금액_1': '100000000',
  연금계좌취급자_2: '',
  연금계좌_사업자등록번호_2: '',
  연금계좌_계좌번호_2: '',
  연금계좌_입금일_2: '',
  '(39)계좌입금금액_2': '',
  '(40)퇴직급여': '150000000',
  '(41)이연퇴직소득세': '3625000',
  '(43)신고대상세액_소득세': '5437500',
  '(43)신고대상세액_지방소득세': '543750',
  '(43)신고대상세액_농어촌특별세': '0',
  '(44)이연퇴직소득세_소득세': '3625000',
  '(44)이연퇴직소득세_지방소득세': '362500',
  '(44)이연퇴직소득세_농어촌특별세': '0',
  '(45)기납부원천징수세액_소득세': '0',
  '(45)기납부원천징수세액_지방소득세': '0',
  '(45)기납부원천징수세액_농어촌특별세': '0',
  '(46)차감원천징수세액_소득세': '1812500',
  '(46)차감원천징수세액_지방소득세': '181250',
  '(46)차감원천징수세액_농어촌특별세': '0',
  부표작성여부: false,
  작성일: '2026-07-10',
}

/** 이 서식을 열 때 함께 얹히는 도장(직인) — 징수(보고)의무자 (서명 또는 인) 자리 */
export const RETIREMENT_OVERLAY = {
  showStamp: true,
  showWatermark: true,
  stamps: [{ seal: 'corporate', name: '징수의무자 법인직인', x: 66, y: 88.5, size: 26, opacity: 0.93, rotation: -6 }],
  watermark: { text: '소득자 보관용', mode: 'tiled', size: 46, opacity: 0.06, rotation: -30, color: '#1e3a8a' },
}
