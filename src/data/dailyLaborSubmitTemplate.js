/**
 * 국세청 소득세법 시행규칙 [별지 제24호서식(4)] <개정 2023. 3. 20.>
 * 「일용근로소득 지급명세서(지급자제출용)」 (4쪽 중 제1쪽) 서식.
 *
 * ─ 원본 : 국세청 주요서식 「일용근로소득 지급명세서(원천징수영수증, 지급자제출용).hwp」
 *        → downloads/nts-forms/daily_labor_2026.hwp 제4쪽
 *        (같은 내용이 국가법령정보센터 PDF `law_go_kr_2024_bundle.pdf` 15쪽에도 있습니다)
 *   · 이 한글 파일의 쪽 구성
 *       제1~3쪽 : [별지 제24호서식(3)] 일용근로소득 지급명세서(원천징수영수증)
 *       제4쪽   : [별지 제24호서식(4)] 일용근로소득 지급명세서(지급자제출용) ← 이 템플릿
 *       제5~6쪽 : 위 서식의 작성방법
 *       제7쪽   : 같은 서식의 부표(11번~24번 소득자, 4쪽 중 제4쪽)
 *     제4쪽은 머리말부터 용지 규격까지 스스로 완결되는 1쪽 서식입니다(부표 없이 그대로 제출).
 *   · rhwp dump 로 읽은 표 격자(40행×26열, 셀 306개)와 셀별 폭·높이(HWPUNIT, 100 HU = 1pt)를
 *     644px 폭에 비례 배치했습니다(원본 표 185.4mm × 278.6mm, 배율 644/525.41 = 1.2257).
 *   · 구역을 11개 표로 나눠 각 구역의 열 경계를 원본 좌표대로 잡았습니다.
 *        note(서식 번호·쪽 정보) · head(제목 2줄) · parties(지급자 ①~⑦)
 *        · sect1(➊ 월별 원천징수 집계현황) · period(⑧ 귀속연도 · ⑨ 지급월 12칸)
 *        · totals(⑩~⑮ 합계) · sect2(➋ 소득자 인적사항 및 일용근로소득 지급내용)
 *        · people(⑯~㉗ 머리 2줄 + 소득자 10줄) · footer(제출문·작성일·서명)
 *        · caution(안내) · spec(용지 규격)
 *   · 편집기 표의 최소 열 폭이 25px 이라, 원본의 좁은 칸(번호 22px 등)은 25px 로 올리고
 *     같은 폭만큼 옆 칸에서 덜어 총 644px 을 유지했습니다. ⑰·⑱ 칸은 전화번호 13자리가
 *     잘리지 않도록 원본(37.3pt)보다 조금 넓히고 ㉔·㉕ 칸에서 그만큼 덜었습니다.
 *   · 원본 ⑳ 주민등록번호 칸은 점선으로 나눈 6칸짜리 기재 상자 2줄(앞 6자리/뒤 7자리)이며
 *     첫 줄 오른쪽에 붙임표(-)가 있습니다. 그래서 소득자마다 앞자리·뒷자리 두 칸으로 나눴습니다.
 *
 * ─ 라벨(고정 서식 글자)과 값을 분리했습니다.
 *   · 라벨 칸 : 옅은 회색 배경 + 항목 번호(①, ⑯ …)가 붙은 고정 글자
 *   · 값 칸   : formText · formNumber · formDate · formCheckbox,
 *               합계 칸(⑫~⑮)은 계산되어 들어가는 {{변수}}
 *   필드 이름은 서식의 항목 번호를 그대로 붙여 (1)상호, (24)과세소득_1 처럼 씁니다.
 *
 * ─ 원본 작성방법(제5~6쪽) 중 이 서식에 반영한 것
 *   · ⑧ 귀속연도는 근로를 제공받은 연도, ⑨ 지급월은 급여를 지급한 월에 ○ (12월 말까지 미지급이면 12월)
 *   · ⑩ 일용근로자수 = ⑯번호 칸의 개수(동일인은 1명), ⑪ 제출자료건수 = ⑰성명 칸의 개수
 *   · ⑫ 과세소득 합계는 월급여액 합계(1일 15만원 근로소득공제를 빼지 않음)
 *   · ㉖ 소득세 = [(일급여액 - 150,000) × 6%] × 45% 의 월별 합계 (약식 2.7%), ㉗ 은 그 10%
 *   · ⑲ 외국인 여부는 외국인일 때만 ○, ⑳ 에는 외국인등록번호·여권번호를 적습니다
 *   · 1일 15만원 이하이거나 세액이 1,000원 미만이면 소액 부징수로 ㉔·㉕만 적습니다
 */

/* ------------------------------- 칸 폭 (px) ------------------------------- */
const COLS = {
  // 서식 번호 / 쪽 정보
  note: [411, 233],
  // 제목 2줄
  head: [644],
  // 지급자 : 지급자 | ① ④ ⑥ 이름 | 기재 | ② ⑤ ⑦ 이름 | 기재 | ③ 이름 | 기재
  parties: [25, 85, 122, 135, 54, 77, 146],
  // ➊ 월별 원천징수 집계현황
  sect1: [644],
  // ⑧ 귀속연도 | 기재 | ⑨ 지급월 | 1~12월
  period: [75, 86, 116, 367],
  // ⑩ 일용근로자수 | ⑪ 제출자료건수 | ⑫ 과세소득 | ⑬ 비과세소득 | ⑭ 소득세 | ⑮ 지방소득세
  totals: [106, 126, 153, 105, 77, 77],
  // ➋ 소득자 인적사항 및 일용근로소득 지급내용
  sect2: [644],
  // ⑯ 번호 | ⑰ 성명·⑱ 전화번호 | ⑲ 외국인 | ⑳ 주민등록번호 | ㉑ 근무월 | ㉒ 근무일수
  // ㉓ 최종근무일 | ㉔ 과세소득 | ㉕ 비과세소득 | ㉖ 소득세 | ㉗ 지방소득세
  people: [25, 58, 36, 76, 46, 43, 43, 82, 81, 77, 77],
  footer: [242, 160, 100, 142],
  caution: [644],
  spec: [644],
}

/* ------------------------------ 칸 배경색 ------------------------------ */
const LBL = 'background-color: rgb(241, 245, 249)' // 항목 이름 칸
const SUM = 'background-color: rgb(226, 232, 240)' // 합계 칸
const NO_LINE = { bare: 'data-cell-border="none"' }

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

/* ===================== 1. 서식 번호 · 쪽 정보 ===================== */
const NOTE_ROWS = rowsOf([
  [
    cell(COLS.note, 0, 0, '■ 소득세법 시행규칙 [별지 제24호서식(4)] &lt;개정 2023. 3. 20.&gt;', {
      ...NO_LINE,
      align: 'left',
    }),
    cell(COLS.note, 1, 1, '（4쪽 중 제1쪽)', { ...NO_LINE, align: 'right' }),
  ],
])

/* ===================== 2. 제목 2줄 ===================== */
const HEAD_ROWS = rowsOf([
  [
    cell(
      COLS.head,
      0,
      0,
      `<h1 style="text-align: center">일용근로소득 지급명세서(지급자제출용)</h1>` +
        `<h1 style="text-align: center">[일용근로소득 지급명세서(원천징수영수증) 월별 제출집계표]</h1>`,
      { ...NO_LINE, raw: true },
    ),
  ],
])

/* ===================== 3. 지급자 ①~⑦ ===================== */
const PARTY_ROWS = rowsOf([
  [
    cell(COLS.parties, 0, 0, '지<br>급<br>자', { rowspan: 3, style: LBL, raw: true }),
    cell(COLS.parties, 1, 1, '<p style="text-align: left">① 상&nbsp;&nbsp;호<br>(법인명)</p>', {
      style: LBL,
      raw: true,
    }),
    cell(COLS.parties, 2, 2, textField('(1)상호')),
    cell(COLS.parties, 3, 3, '<p style="text-align: left">② 성&nbsp;&nbsp;명<br>(대표자)</p>', {
      style: LBL,
      raw: true,
    }),
    cell(COLS.parties, 4, 4, textField('(2)성명')),
    cell(COLS.parties, 5, 5, '<p style="text-align: left">③ 사&nbsp;업&nbsp;자<br>등록번호</p>', {
      style: LBL,
      raw: true,
    }),
    cell(COLS.parties, 6, 6, textField('(3)사업자등록번호')),
  ],
  [
    cell(COLS.parties, 1, 1, '<p style="text-align: left">④ 주민(법인)<br>등록번호</p>', {
      style: LBL,
      raw: true,
    }),
    cell(COLS.parties, 2, 2, textField('(4)주민등록번호')),
    cell(COLS.parties, 3, 3, '<p style="text-align: left">⑤ 소재지<br>(주&nbsp;&nbsp;소)</p>', {
      style: LBL,
      raw: true,
    }),
    cell(COLS.parties, 4, 6, textField('(5)소재지')),
  ],
  [
    cell(COLS.parties, 1, 1, '⑥ 전화번호', { style: LBL }),
    cell(COLS.parties, 2, 2, textField('(6)전화번호')),
    cell(COLS.parties, 3, 3, '⑦ 전자우편주소', { style: LBL }),
    cell(COLS.parties, 4, 6, textField('(7)전자우편주소')),
  ],
])

/* ===================== 4. ➊ 월별 원천징수 집계현황 ===================== */
const SECT1_ROWS = rowsOf([
  [cell(COLS.sect1, 0, 0, '<p style="text-align: left">➊ 월별 원천징수 집계현황</p>', { ...NO_LINE, raw: true })],
])

/* ===================== 5. ⑧ 귀속연도 · ⑨ 지급월 ===================== */
const monthChecks = (from, to) =>
  `<p style="text-align: left">${Array.from({ length: to - from + 1 }, (_, index) => {
    const month = from + index
    return `[${checkField(`(9)지급월_${month}`, `${month}월`)}]`
  }).join('&nbsp;&nbsp;')}</p>`

const PERIOD_ROWS = rowsOf([
  [
    cell(COLS.period, 0, 0, '⑧&nbsp;귀속연도', { style: LBL, raw: true }),
    cell(COLS.period, 1, 1, textField('(8)귀속연도')),
    cell(COLS.period, 2, 2, '<p style="text-align: center">⑨ 지급월<br>(해당 월에 “○”)</p>', {
      style: LBL,
      raw: true,
    }),
    cell(COLS.period, 3, 3, `${monthChecks(1, 6)}${monthChecks(7, 12)}`, { raw: true }),
  ],
])

/* ===================== 6. ⑩~⑮ 합계 ===================== */
const TOTALS_ROWS = rowsOf([
  [
    cell(COLS.totals, 0, 0, '⑩ 일용근로자수<br><span class="pf-sub">(⑯번에 적은 칸의 개수. 다만, 동일인의 경우 1명으로 합계)</span>', {
      rowspan: 2,
      style: LBL,
      raw: true,
    }),
    cell(COLS.totals, 1, 1, '⑪ 제출자료건수<br><span class="pf-sub">(⑰번에 적은 칸의 개수)</span>', {
      rowspan: 2,
      style: LBL,
      raw: true,
    }),
    cell(COLS.totals, 2, 2, '⑫ 과세소득 합계<br><span class="pf-sub">(㉔번 합계)</span>', {
      rowspan: 2,
      style: LBL,
      raw: true,
    }),
    cell(COLS.totals, 3, 3, '⑬ 비과세소득 합계<br><span class="pf-sub">(㉕번 합계)</span>', {
      rowspan: 2,
      style: LBL,
      raw: true,
    }),
    cell(COLS.totals, 4, 5, '원천징수세액 합계', { style: LBL }),
  ],
  [
    cell(COLS.totals, 4, 4, '⑭ 소득세<br><span class="pf-sub">(㉖번 합계)</span>', { style: LBL, raw: true }),
    cell(COLS.totals, 5, 5, '⑮ 지방소득세<br><span class="pf-sub">(㉗번 합계)</span>', { style: LBL, raw: true }),
  ],
  [
    cell(COLS.totals, 0, 0, `<p style="text-align: center">${numberField('(10)일용근로자수', '44px')} 명</p>`, {
      raw: true,
    }),
    cell(COLS.totals, 1, 1, `<p style="text-align: center">${numberField('(11)제출자료건수', '44px')} 건</p>`, {
      raw: true,
    }),
    cell(COLS.totals, 2, 2, '{{과세소득합계}}', { style: SUM }),
    cell(COLS.totals, 3, 3, '{{비과세소득합계}}', { style: SUM }),
    cell(COLS.totals, 4, 4, '{{소득세합계}}', { style: SUM }),
    cell(COLS.totals, 5, 5, '{{지방소득세합계}}', { style: SUM }),
  ],
])

/* ===================== 7. ➋ 소득자 인적사항 및 일용근로소득 지급내용 ===================== */
const SECT2_ROWS = rowsOf([
  [
    cell(
      COLS.sect2,
      0,
      0,
      '<p style="text-align: left">➋ 소득자 인적사항 및 일용근로소득 지급내용</p>' +
        '<p style="text-align: left">[일용근로소득 지급명세서(원천징수영수증)에 작성한 내용과 동일하게 작성합니다]</p>',
      { ...NO_LINE, raw: true },
    ),
  ],
])

/* ===================== 8. ⑯~㉗ 머리 2줄 + 소득자 10줄 ===================== */
const PEOPLE_HEAD = rowsOf([
  [
    cell(COLS.people, 0, 0, '⑯<br>번<br>호', { rowspan: 2, style: LBL, raw: true }),
    cell(COLS.people, 1, 1, '⑰ 성명', { style: LBL }),
    cell(COLS.people, 2, 2, '⑲<br>외국인<br>여부<br><span class="pf-sub">(외국인 “○”)</span>', {
      rowspan: 2,
      style: LBL,
      raw: true,
    }),
    cell(COLS.people, 3, 3, '⑳<br>주민등록<br>번호', { rowspan: 2, style: LBL, raw: true }),
    cell(COLS.people, 4, 6, '귀&nbsp;&nbsp;&nbsp;속', { style: LBL, raw: true }),
    cell(COLS.people, 7, 7, '㉔ 과세소득', { rowspan: 2, style: LBL }),
    cell(COLS.people, 8, 8, '㉕ 비과세소득', { rowspan: 2, style: LBL }),
    cell(COLS.people, 9, 10, '원천징수세액', { style: LBL }),
  ],
  [
    cell(COLS.people, 1, 1, '⑱ 전화번호', { style: LBL }),
    cell(COLS.people, 4, 4, '㉑<br>근무<br>월', { style: LBL, raw: true }),
    cell(COLS.people, 5, 5, '㉒<br>근무<br>일수', { style: LBL, raw: true }),
    cell(COLS.people, 6, 6, '㉓<br>최종<br>근무일', { style: LBL, raw: true }),
    cell(COLS.people, 9, 9, '㉖ 소득세', { style: LBL }),
    cell(COLS.people, 10, 10, '㉗ 지방소득세', { style: LBL }),
  ],
])

/* 소득자 한 사람은 두 줄입니다 — 윗줄 ⑰ 성명 · ⑱ 앞자리, 아랫줄 ⑱ 전화번호 · ⑳ 뒷자리. */
const PEOPLE_ROWS = Array.from({ length: 10 }, (_, index) => {
  const n = index + 1
  const upper = rowsOf([
    [
      cell(COLS.people, 0, 0, String(n), { rowspan: 2 }),
      cell(COLS.people, 1, 1, textField(`(17)성명_${n}`)),
      cell(COLS.people, 2, 2, checkField(`(19)외국인여부_${n}`, '○'), { rowspan: 2, raw: true }),
      cell(COLS.people, 3, 3, `<p style="text-align: right">${textField(`(20)주민등록번호_${n}_앞`, '58px')} -</p>`, {
        raw: true,
      }),
      cell(COLS.people, 4, 4, textField(`(21)근무월_${n}`), { rowspan: 2 }),
      cell(COLS.people, 5, 5, textField(`(22)근무일수_${n}`), { rowspan: 2 }),
      cell(COLS.people, 6, 6, textField(`(23)최종근무일_${n}`), { rowspan: 2 }),
      cell(COLS.people, 7, 7, numberField(`(24)과세소득_${n}`), { rowspan: 2 }),
      cell(COLS.people, 8, 8, numberField(`(25)비과세소득_${n}`), { rowspan: 2 }),
      cell(COLS.people, 9, 9, numberField(`(26)소득세_${n}`), { rowspan: 2 }),
      cell(COLS.people, 10, 10, numberField(`(27)지방소득세_${n}`), { rowspan: 2 }),
    ],
  ])
  const lower = rowsOf([
    [
      cell(COLS.people, 1, 1, textField(`(18)전화번호_${n}`)),
      cell(COLS.people, 3, 3, `<p style="text-align: right">${textField(`(20)주민등록번호_${n}_뒤`)}</p>`, {
        raw: true,
      }),
    ],
  ])
  return [...upper, ...lower]
}).flat()

const PEOPLE_ALL = [...PEOPLE_HEAD, ...PEOPLE_ROWS]

/* ===================== 9. 제출문 · 작성일 · 서명 ===================== */
const FOOTER_ROWS = rowsOf([
  [
    cell(COLS.footer, 0, 3, '위와 같이 제출합니다.', { ...NO_LINE, align: 'left', raw: true }),
  ],
  [
    cell(
      COLS.footer,
      0,
      3,
      `<p style="text-align: right">년&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;월&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;일&nbsp;&nbsp;${dateField(
        '작성일',
        '86px',
      )}</p>`,
      { ...NO_LINE, raw: true },
    ),
  ],
  [
    cell(COLS.footer, 0, 0, '', NO_LINE),
    cell(COLS.footer, 1, 1, '징수의무자(지급자)', NO_LINE),
    cell(COLS.footer, 2, 2, '', NO_LINE),
    cell(COLS.footer, 3, 3, '(서명 또는 인)', NO_LINE),
  ],
])

/* ============================== 10. 안내 ============================== */
const CAUTION_ROWS = rowsOf([
  [
    cell(COLS.caution, 0, 0, '※ 서식작성에 관한 설명은 제2~3쪽의 작성방법을 참고하시기 바랍니다.', {
      align: 'left',
    }),
  ],
])

/* ============================ 11. 용지 규격 ============================ */
const SPEC_ROWS = rowsOf([
  [cell(COLS.spec, 0, 0, '210mm×297mm[백상지80g/㎡ 또는 중질지80g/㎡]', { ...NO_LINE, align: 'right' })],
])

/* --------------------------------- 문서 조립 --------------------------------- */
export const DAILY_SUBMIT_TEMPLATE_HTML = [
  table('note', NOTE_ROWS),
  table('head', HEAD_ROWS),
  table('parties', PARTY_ROWS),
  table('sect1', SECT1_ROWS),
  table('period', PERIOD_ROWS),
  table('totals', TOTALS_ROWS),
  table('sect2', SECT2_ROWS),
  table('people', PEOPLE_ALL),
  table('footer', FOOTER_ROWS),
  table('caution', CAUTION_ROWS),
  table('spec', SPEC_ROWS),
].join('\n')

/**
 * 합계 칸(⑫~⑮)에 {{변수}}로 들어가는 값 — 소득자 3명 샘플의 합계.
 * ⑩·⑪ 은 값을 직접 적는 칸이라 formNumber 로 두었습니다.
 */
export const DAILY_SUBMIT_DATA = {
  과세소득합계: '5,650,000',
  비과세소득합계: '0',
  소득세합계: '39,150',
  지방소득세합계: '3,910',
}

export const DAILY_SUBMIT_DATA_TEXT = JSON.stringify(DAILY_SUBMIT_DATA, null, 2)

/**
 * 값 칸에 미리 채워 둘 샘플 값 — 2026년 12월에 지급한 일용근로자 3명.
 * 1일 소득세 = (일급여액 - 150,000) × 6% × 45% (약식 2.7%), 지방소득세는 그 10%(10원 미만 절사)
 *   1) 홍길동  일당 200,000 × 8일  = 1,600,000 → 10,800 + 1,080
 *   2) 김철수  일당 200,000 × 15일 = 3,000,000 → 20,250 + 2,020
 *   3) 박영희  일당 210,000 × 5일  = 1,050,000 →  8,100 +   810
 *   합계 5,650,000 · 소득세 39,150 · 지방소득세 3,910
 */
export const DAILY_SUBMIT_FIELD_DEFAULTS = {
  '(1)상호': '(주)대한건설',
  '(2)성명': '김대한',
  '(3)사업자등록번호': '123-45-67890',
  '(4)주민등록번호': '110111-1234567',
  '(5)소재지': '서울특별시 은평구 수색로 100',
  '(6)전화번호': '02-3150-1234',
  '(7)전자우편주소': 'tax@daehan-const.co.kr',
  '(8)귀속연도': '2026',
  '(10)일용근로자수': '3',
  '(11)제출자료건수': '3',
  '(17)성명_1': '홍길동',
  '(18)전화번호_1': '010-5495-7903',
  '(19)외국인여부_1': false,
  '(20)주민등록번호_1_앞': '710918',
  '(20)주민등록번호_1_뒤': '1******',
  '(21)근무월_1': '12',
  '(22)근무일수_1': '8',
  '(23)최종근무일_1': '26',
  '(24)과세소득_1': '1600000',
  '(25)비과세소득_1': '',
  '(26)소득세_1': '10800',
  '(27)지방소득세_1': '1080',
  '(17)성명_2': '김철수',
  '(18)전화번호_2': '010-2345-6789',
  '(19)외국인여부_2': false,
  '(20)주민등록번호_2_앞': '850304',
  '(20)주민등록번호_2_뒤': '1******',
  '(21)근무월_2': '12',
  '(22)근무일수_2': '15',
  '(23)최종근무일_2': '24',
  '(24)과세소득_2': '3000000',
  '(25)비과세소득_2': '',
  '(26)소득세_2': '20250',
  '(27)지방소득세_2': '2020',
  '(17)성명_3': '박영희',
  '(18)전화번호_3': '010-3456-7890',
  '(19)외국인여부_3': false,
  '(20)주민등록번호_3_앞': '920715',
  '(20)주민등록번호_3_뒤': '2******',
  '(21)근무월_3': '12',
  '(22)근무일수_3': '5',
  '(23)최종근무일_3': '19',
  '(24)과세소득_3': '1050000',
  '(25)비과세소득_3': '',
  '(26)소득세_3': '8100',
  '(27)지방소득세_3': '810',
  작성일: '2026-12-31',
}

/* ⑨ 지급월 12개 — 12월에 지급한 예시이므로 12월만 표시합니다. */
for (let month = 1; month <= 12; month += 1) {
  DAILY_SUBMIT_FIELD_DEFAULTS[`(9)지급월_${month}`] = month === 12
}

/* 나머지 7줄은 빈 값으로 채워 서식과 필드 목록을 1:1로 맞춥니다. */
for (let n = 4; n <= 10; n += 1) {
  ;[
    '(17)성명',
    '(18)전화번호',
    '(21)근무월',
    '(22)근무일수',
    '(23)최종근무일',
    '(24)과세소득',
    '(25)비과세소득',
    '(26)소득세',
    '(27)지방소득세',
  ].forEach((name) => {
    DAILY_SUBMIT_FIELD_DEFAULTS[`${name}_${n}`] = ''
  })
  DAILY_SUBMIT_FIELD_DEFAULTS[`(20)주민등록번호_${n}_앞`] = ''
  DAILY_SUBMIT_FIELD_DEFAULTS[`(20)주민등록번호_${n}_뒤`] = ''
  DAILY_SUBMIT_FIELD_DEFAULTS[`(19)외국인여부_${n}`] = false
}

/** 이 서식을 열 때 함께 얹히는 도장(직인) — 징수의무자(지급자) (서명 또는 인) 자리 */
export const DAILY_SUBMIT_OVERLAY = {
  showStamp: true,
  showWatermark: true,
  stamps: [{ seal: 'corporate', name: '징수의무자 법인직인', x: 69, y: 77.6, size: 17, opacity: 0.9, rotation: -6 }],
  watermark: { text: '세무서 제출용', mode: 'tiled', size: 46, opacity: 0.06, rotation: -30, color: '#1e3a8a' },
}
