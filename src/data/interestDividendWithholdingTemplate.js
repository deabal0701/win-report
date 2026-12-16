/**
 * 국세청 소득세법 시행규칙 [별지 제23호서식(1)] <개정 2026. 5. 22.>
 * 「이자·배당소득 원천징수영수증 / 이자·배당소득 지급명세서」 (4쪽 중 제1쪽) 서식.
 *
 * ─ 원본 : 국가법령정보센터(법제처) 공식 별지 서식 PDF
 *        (downloads/nts-forms/interest_withholding_law_2026.pdf — 2026년 소득세법 시행규칙
 *         별지 묶음 `business_withholding_law_2026.pdf`의 1쪽을 그대로 떼어 낸 1쪽)
 *   · pymupdf(fitz)로 읽은 가로·세로선 좌표를 644px 폭에 비례 배치했습니다.
 *     (원본 표 519.4pt 폭 → 644px, 배율 1.2399)
 *   · 구역을 8개 표로 나눠 각 구역의 열 경계를 원본 좌표 그대로 잡았습니다.
 *        note(서식 번호·제목·안내) · receipt(접수번호 띠) · parties(징수의무자 ①~⑤ / 소득자 ⑥~⑬)
 *        · sect(지급명세 띠) · ledger(⑭~㉚ 9줄) · footer(영수·서명) · caution(유의사항) · spec(용지 규격)
 *   · 지급명세 표는 머리 2줄 + 입력 9줄입니다. 원본에 합계 줄이 없으므로 임의의 합계 행은 넣지 않았습니다
 *     (샘플 합계는 `INTEREST_DATA`에 참고값으로만 담아 둡니다).
 *
 * ─ 라벨(고정 서식 글자)과 값을 분리했습니다.
 *   · 라벨 칸 : 회색 배경 + 항목 번호(①, ⑭ …)가 붙은 고정 글자
 *   · 값 칸   : formText · formNumber · formDate · formCheckbox
 *   필드 이름은 서식의 항목 번호를 그대로 붙여 (3)사업자등록번호, (24)지급액_1 처럼 씁니다.
 *
 * ─ 좁은 칸 : 원본의 지급일(연·월·일)·귀속연월(연·월) 칸은 11~22pt(14~22px)로 아주 좁아
 *   편집기 표의 최소 열 폭(25px)에 맞춰 25px로 넓히고, 그만큼 ⑳·㉔ 같은 넓은 칸에서 덜어냈습니다.
 *   (다른 국세청 서식 템플릿과 같은 방식)
 */

/* ------------------------------- 칸 폭 (px) ------------------------------- */
const COLS = {
  // 서식 번호 줄 / 제목·보관용 상자 / 안내 줄
  note: [390, 254],
  // 접수번호 · 접수일 · 관리번호 · 처리기간(즉시)
  receipt: [53, 94, 69, 81, 99, 138, 51, 59],
  // 징수의무자·소득자 — ①~⑬ 의 칸 경계를 그대로 옮긴 9열
  parties: [39, 177, 130, 51, 29, 62, 47, 61, 48],
  sect: [644],
  // 지급명세: 지급(연·월·일) / 귀속(연·월) / ⑯~⑲ / ⑳ / ㉑ / ㉒ / ㉓ / ㉔ / ㉕ / ㉖~㉚
  ledger: [25, 25, 25, 25, 25, 26, 25, 25, 25, 46, 25, 35, 32, 66, 25, 41, 43, 34, 34, 37],
  footer: [150, 234, 100, 160],
  caution: [644],
  spec: [644],
}

/* ------------------------------ 칸 배경색 ------------------------------ */
const LBL = 'background-color: rgb(241, 245, 249)' // 항목 이름 칸
const BAR = 'background-color: rgb(187, 187, 187)' // 머리 띠(지급명세·유의사항)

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

const table = (variant, rows) => `<table data-variant="${variant}"><tbody>\n${rows.join('\n')}\n</tbody></table>`
const rowsOf = (list) => list.map((row) => `<tr>${row.join('')}</tr>`)
const NO_LINE = { bare: 'data-cell-border="none"' }

/* ========================= 1. 서식 번호 · 제목 · 안내 ========================= */
/*
 * 원본 위쪽(59.3~133.3pt)에는 괘선이 없습니다.
 *   · 왼쪽 위 : ■ 소득세법 시행규칙 [별지 제23호서식(1)] <개정 2026. 5. 22.>
 *   · 가운데  : 제목 2줄( [ ] 이자·배당소득 원천징수영수증 / [ ] 이자·배당소득 지 급 명 세 서 )
 *   · 오른쪽 : [ ] 소득자 보관용 / [ ] 발행자 보관용 / [ ] 발행자 보고용
 *   · 안내 줄 : ※ 제2쪽, 제3쪽의 작성방법을 … / (4쪽 중 제1쪽)
 */
const NOTE_ROWS = rowsOf([
  [
    cell(COLS.note, 0, 1, '■ 소득세법 시행규칙 [별지 제23호서식(1)] &lt;개정 2026. 5. 22.&gt;', {
      ...NO_LINE,
      align: 'left',
    }),
  ],
  [
    cell(
      COLS.note,
      0,
      0,
      `<h1 style="text-align: center">[${checkField('원천징수영수증', '이자·배당소득 원천징수영수증')}]</h1>` +
        `<h1 style="text-align: center">[${checkField('지급명세서', '이자·배당소득 지 급 명 세 서')}]</h1>`,
      { ...NO_LINE, raw: true, rowspan: 1 },
    ),
    cell(
      COLS.note,
      1,
      1,
      [
        `<p style="text-align: left">[${checkField('소득자보관용', '소득자 보관용')}]</p>`,
        `<p style="text-align: left">[${checkField('발행자보관용', '발행자 보관용')}]</p>`,
        `<p style="text-align: left">[${checkField('발행자보고용', '발행자 보고용')}]</p>`,
      ].join(''),
      { ...NO_LINE, raw: true },
    ),
  ],
  [
    cell(
      COLS.note,
      0,
      0,
      '※ 제2쪽, 제3쪽의 작성방법을 읽고 작성하여 주시기 바라며, [ ]에는 해당되는 곳에 √표를 합니다.',
      { ...NO_LINE, align: 'left' },
    ),
    cell(COLS.note, 1, 1, '(4쪽 중 제1쪽)', { ...NO_LINE, align: 'right' }),
  ],
])

/* ============================ 2. 접수번호 · 관리번호 띠 ============================ */
/* 원본 y 134.9~152.1pt — 접수번호 | (기재란) | 접수일 | (기재란) | 관리번호 | (기재란) | 처리기간 | 즉시
   이 띠는 접수처(세무서)가 적는 자리이므로 빈칸은 값 컴포넌트 없이 두었습니다. */
const RECEIPT_ROWS = rowsOf([
  [
    cell(COLS.receipt, 0, 0, '접수번호', { style: LBL }),
    cell(COLS.receipt, 1, 1, ''),
    cell(COLS.receipt, 2, 2, '접수일', { style: LBL }),
    cell(COLS.receipt, 3, 3, ''),
    cell(COLS.receipt, 4, 4, '관리번호', { style: LBL }),
    cell(COLS.receipt, 5, 5, ''),
    cell(COLS.receipt, 6, 6, '처리기간', { style: LBL }),
    cell(COLS.receipt, 7, 7, '즉시'),
  ],
])

/* ================== 3. 징수의무자 ①~⑤ · 소득자 ⑥~⑬ ================== */
/*
 * 원본 y 157.4~307.1pt. 두 구역 사이(222.6 / 227.5pt)와 지급명세 띠 앞(307.1 / 312.0pt)은
 * 겹괘선이라 4.9pt(6px) 빈 줄을 넣어 두 줄로 보이게 했습니다.
 */
const PARTY_ROWS = rowsOf([
  // 0행 (157.4~190.0pt)
  [
    cell(COLS.parties, 0, 0, '징&nbsp;&nbsp;수<br>의무자', { rowspan: 2, style: LBL, raw: true }),
    cell(COLS.parties, 1, 1, labelWith('① 법 인 명 ( 상 호 )', textField('(1)법인명상호', '92px'))),
    cell(
      COLS.parties,
      2,
      3,
      labelWith('①-1 영문법인명(상호)', textField('(1-1)영문법인명상호', '48px')),
    ),
    cell(COLS.parties, 4, 6, labelWith('② 대표자(성명)', textField('(2)대표자성명', '40px'))),
    cell(COLS.parties, 7, 8, labelWith('③ 사업자등록번호', textField('(3)사업자등록번호', '54px'))),
  ],
  // 1행 (190.0~222.6pt)
  [
    cell(COLS.parties, 1, 1, labelWith('④ 주민(법인) 등록번호', textField('(4)주민법인등록번호', '56px'))),
    cell(COLS.parties, 2, 8, labelWith('⑤ 소재지 또는 주소', textField('(5)소재지또는주소', '360px'))),
  ],
  // 두 구역 사이 겹괘선 (222.6 / 227.5pt)
  [cell(COLS.parties, 0, 8, '', { ...NO_LINE })],
  // 2행 (227.5~260.1pt)
  [
    cell(COLS.parties, 0, 0, '소득자', { rowspan: 2, style: LBL }),
    cell(COLS.parties, 1, 1, labelWith('⑥ 성 명 ( 상 호 )', textField('(6)성명상호', '92px'))),
    cell(COLS.parties, 2, 3, labelWith('⑦ 주민(사업자)등록번호', textField('(7)주민사업자등록번호', '88px'))),
    cell(COLS.parties, 4, 6, labelWith('⑦-1 비거주자 생년월일', textField('(7-1)비거주자생년월일', '40px'))),
    cell(COLS.parties, 7, 8, labelWith('⑧ 소득자구분코드', textField('(8)소득자구분코드', '34px'))),
  ],
  // 3행 (260.1~307.1pt)
  [
    cell(COLS.parties, 1, 2, `<p style="text-align: left">⑨ 주&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;소</p><p>${textField('(9)주소', '250px')}</p>`, {
      raw: true,
    }),
    cell(
      COLS.parties,
      3,
      4,
      `<p style="text-align: center">⑩ 거주구분</p>` +
        `<p style="text-align: center">[${checkField('(10)거주구분_거주자', '거주자')}]</p>` +
        `<p style="text-align: center">[${checkField('(10)거주구분_비거주자', '비거주자')}]</p>`,
      { raw: true },
    ),
    cell(
      COLS.parties,
      5,
      5,
      `<p style="text-align: center">⑪<br>거주지국</p><p style="text-align: center">${textField('(11)거주지국', '48px')}</p>`,
      { raw: true },
    ),
    cell(
      COLS.parties,
      6,
      6,
      `<p style="text-align: center">⑪-1<br>거주지국코드</p><p style="text-align: center">${textField('(11-1)거주지국코드', '32px')}</p>`,
      { raw: true },
    ),
    cell(
      COLS.parties,
      7,
      7,
      `<p style="text-align: center">⑫ 계좌번호<br>(발행번호)</p><p style="text-align: center">${textField('(12)계좌번호', '56px')}</p>`,
      { raw: true },
    ),
    cell(
      COLS.parties,
      8,
      8,
      `<p style="text-align: center">⑬ 신탁<br>이익 여부</p>` +
        `<p style="text-align: center">${checkField('(13)신탁이익_여', '여')} ${checkField('(13)신탁이익_부', '부')}</p>`,
      { raw: true },
    ),
  ],
])

/* ============================== 4. 지급명세 띠 ============================== */
/* 원본 y 307.1~312.0pt(겹괘선 사이 빈 줄) 아래 312.0~324.8pt 에 '지 급 명 세' 띠가 있습니다. */
const SECT_ROWS = rowsOf([
  [cell(COLS.sect, 0, 0, '', NO_LINE)],
  [cell(COLS.sect, 0, 0, '<p style="text-align: center">지&nbsp;&nbsp;&nbsp;&nbsp;급&nbsp;&nbsp;&nbsp;&nbsp;명&nbsp;&nbsp;&nbsp;&nbsp;세</p>', { raw: true })],
])

/* ====================== 5. ⑭~㉚ 지급명세 (머리 2줄 + 9줄) ====================== */
const LEDGER_HEAD = rowsOf([
  [
    cell(COLS.ledger, 0, 2, '⑭<br>지급일', { style: LBL, raw: true }),
    cell(COLS.ledger, 3, 4, '⑮<br>귀속연월', { style: LBL, raw: true }),
    cell(COLS.ledger, 5, 5, '⑯<br>과세<br>구분', { rowspan: 2, style: LBL, raw: true }),
    cell(COLS.ledger, 6, 6, '⑰<br>소득<br>의<br>종류', { rowspan: 2, style: LBL, raw: true }),
    cell(COLS.ledger, 7, 7, '⑱<br>조세<br>특례<br>등', { rowspan: 2, style: LBL, raw: true }),
    cell(COLS.ledger, 8, 8, '⑲<br>금융<br>상품<br>코드', { rowspan: 2, style: LBL, raw: true }),
    cell(COLS.ledger, 9, 9, '⑳<br>유가증권<br>표준코드<br>(유가증권<br>발행사업자<br>등록번호)', {
      rowspan: 2,
      style: LBL,
      raw: true,
    }),
    cell(COLS.ledger, 10, 10, '㉑<br>채권<br>이자<br>구분', { rowspan: 2, style: LBL, raw: true }),
    cell(COLS.ledger, 11, 11, '㉒<br>지급<br>대상<br>기간', { rowspan: 2, style: LBL, raw: true }),
    cell(COLS.ledger, 12, 12, '㉓<br>이자율<br>등', { rowspan: 2, style: LBL, raw: true }),
    cell(COLS.ledger, 13, 13, '㉔<br>지급액<br>(소득금액)', { rowspan: 2, style: LBL, raw: true }),
    cell(COLS.ledger, 14, 14, '㉕<br>세율<br>(%)', { rowspan: 2, style: LBL, raw: true }),
    cell(COLS.ledger, 15, 19, '원&nbsp;천&nbsp;징&nbsp;수&nbsp;세&nbsp;액', { style: LBL, raw: true }),
  ],
  [
    cell(COLS.ledger, 0, 0, '연', { style: LBL }),
    cell(COLS.ledger, 1, 1, '월', { style: LBL }),
    cell(COLS.ledger, 2, 2, '일', { style: LBL }),
    cell(COLS.ledger, 3, 3, '연', { style: LBL }),
    cell(COLS.ledger, 4, 4, '월', { style: LBL }),
    cell(COLS.ledger, 15, 15, '㉖<br>소득세', { style: LBL, raw: true }),
    cell(COLS.ledger, 16, 16, '㉗<br>법인세', { style: LBL, raw: true }),
    cell(COLS.ledger, 17, 17, '㉘<br>지방<br>소득세', { style: LBL, raw: true }),
    cell(COLS.ledger, 18, 18, '㉙<br>농어촌<br>특별세', { style: LBL, raw: true }),
    cell(COLS.ledger, 19, 19, '㉚<br>계', { style: LBL, raw: true }),
  ],
])

const LEDGER_DATA_ROWS = rowsOf(
  Array.from({ length: 9 }, (_, index) => {
    const n = index + 1
    return [
      cell(COLS.ledger, 0, 0, textField(`(14)지급연_${n}`)),
      cell(COLS.ledger, 1, 1, textField(`(14)지급월_${n}`)),
      cell(COLS.ledger, 2, 2, textField(`(14)지급일_${n}`)),
      cell(COLS.ledger, 3, 3, textField(`(15)귀속연_${n}`)),
      cell(COLS.ledger, 4, 4, textField(`(15)귀속월_${n}`)),
      cell(COLS.ledger, 5, 5, textField(`(16)과세구분_${n}`)),
      cell(COLS.ledger, 6, 6, textField(`(17)소득의종류_${n}`)),
      cell(COLS.ledger, 7, 7, textField(`(18)조세특례_${n}`)),
      cell(COLS.ledger, 8, 8, textField(`(19)금융상품코드_${n}`)),
      cell(COLS.ledger, 9, 9, textField(`(20)유가증권표준코드_${n}`)),
      cell(COLS.ledger, 10, 10, textField(`(21)채권이자구분_${n}`)),
      cell(COLS.ledger, 11, 11, textField(`(22)지급대상기간_${n}`)),
      cell(COLS.ledger, 12, 12, textField(`(23)이자율등_${n}`)),
      cell(COLS.ledger, 13, 13, numberField(`(24)지급액_${n}`)),
      cell(COLS.ledger, 14, 14, textField(`(25)세율_${n}`)),
      cell(COLS.ledger, 15, 15, numberField(`(26)소득세_${n}`)),
      cell(COLS.ledger, 16, 16, numberField(`(27)법인세_${n}`)),
      cell(COLS.ledger, 17, 17, numberField(`(28)지방소득세_${n}`)),
      cell(COLS.ledger, 18, 18, numberField(`(29)농어촌특별세_${n}`)),
      cell(COLS.ledger, 19, 19, numberField(`(30)계_${n}`)),
    ]
  }),
)

const LEDGER_ROWS = [...LEDGER_HEAD, ...LEDGER_DATA_ROWS]

/* =========================== 6. 영수 · 작성일 · 서명 =========================== */
/* 원본 y 551.2~632.4pt — 좌우 괘선만 있고 안에 괘선은 없습니다. */
const FOOTER_ROWS = rowsOf([
  [
    cell(COLS.footer, 0, 3, '위의 원천징수세액(수입금액)을 정히 영수(지급)합니다.', {
      ...NO_LINE,
      align: 'left',
    }),
  ],
  [
    cell(
      COLS.footer,
      0,
      3,
      `년&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;월&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;일&nbsp;&nbsp;${dateField('작성일', '110px')}`,
      { ...NO_LINE, align: 'right' },
    ),
  ],
  [
    cell(COLS.footer, 0, 0, '', NO_LINE),
    cell(COLS.footer, 1, 1, '징수(보고)의무자', NO_LINE),
    cell(COLS.footer, 2, 3, '(서명 또는 인)', { ...NO_LINE, align: 'right' }),
  ],
  [
    cell(COLS.footer, 0, 3, '<strong>세무서장</strong>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;귀하', {
      ...NO_LINE,
      align: 'left',
      raw: true,
    }),
  ],
])

/* ============================== 7. 유의사항 ============================== */
const CAUTION_ROWS = rowsOf([
  [cell(COLS.caution, 0, 0, '유&nbsp;&nbsp;의&nbsp;&nbsp;사&nbsp;&nbsp;항', { style: BAR })],
  [
    cell(
      COLS.caution,
      0,
      0,
      [
        '<p style="text-align: left">※ ⑯ 과세구분란의 코드가 "E, L, H, R, O, B, N"인 경우 종합소득과세표준을 계산할 때 합산하지 않으며, "G"인 경우 「소득세법」 제17조제3항 단서(Gross-up)의 적용대상 배당소득에 해당합니다.</p>',
        '<p style="text-align: left">※ ⑰ 소득의 종류가 "11∼49"인 경우 이자소득, "51∼99"인 경우 배당소득입니다.</p>',
        '<p style="text-align: left">※ ⑳ 유가증권표준코드란은 유가증권표준코드가 없는 경우 소득이 발생한 유가증권을 발행한 사업자의 사업자등록번호 등을 적습니다(제3쪽의 작성방법 참고).</p>',
        '<p style="text-align: left">※ 「조세특례제한법」 제21조(국제금융거래에 따른 이자소득 등에 대한 법인세 등의 면제)제1항제1호에 따라 소득세 또는 법인세를 면제하고, 「법인세법 시행령」 제162조의2제1항제1호가목에 따라 지급명세서를 제출할 때, 국외에서 발행하는 외화표시채권의 이자 및 수수료를 외국에 소재하는 국제증권예탁결제기관 등을 통해 지급하면서 외국의 개인정보 보호 규제 등에 따라 최종적으로 소득을 지급받는 자(비거주자, 외국법인 등)의 인적사항 등을 파악할 수 없는 경우에는 이에 대한 기재를 생략하거나, 확인되는 중간 지급자를 소득자로 대신 기재하여 제출할 수 있습니다.</p>',
      ].join(''),
      { raw: true },
    ),
  ],
])

/* ============================ 8. 용지 규격 ============================ */
const SPEC_ROWS = rowsOf([
  [cell(COLS.spec, 0, 0, '210mm×297mm[백상지80g/㎡ 또는 중질지80g/㎡]', { ...NO_LINE, align: 'right' })],
])

/* --------------------------------- 문서 조립 --------------------------------- */
export const INTEREST_TEMPLATE_HTML = [
  table('note', NOTE_ROWS),
  table('receipt', RECEIPT_ROWS),
  table('parties', PARTY_ROWS),
  table('sect', SECT_ROWS),
  table('ledger', LEDGER_ROWS),
  table('footer', FOOTER_ROWS),
  table('caution', CAUTION_ROWS),
  table('spec', SPEC_ROWS),
].join('\n')

/**
 * 원본 서식에는 합계 줄이 없어 {{변수}} 칸은 두지 않았습니다.
 * 정기예금 이자 1건 + 배당 1건 예시의 합계를 샘플 JSON에 참고값으로 담아 둡니다.
 */
export const INTEREST_DATA = {
  지급액합계: '1,500,000',
  소득세합계: '210,000',
  법인세합계: '0',
  지방소득세합계: '21,000',
  농어촌특별세합계: '0',
  원천징수세액계: '231,000',
}

export const INTEREST_DATA_TEXT = JSON.stringify(INTEREST_DATA, null, 2)

/**
 * 값 칸(form 컴포넌트)에 미리 채워 둘 샘플 값.
 * 1줄: 정기예금 이자 1,000,000 → 소득세 14%(140,000) + 지방소득세 1.4%(14,000) = 154,000
 * 2줄: 내국법인 배당 500,000 → 같은 15.4% → 70,000 + 7,000 = 77,000
 * (⑯ 과세구분 O = 개인 분리과세 일반세율 14%, ⑰ 소득의 종류 13 = 예금 이자 / 51 = 내국법인 배당)
 */
export const INTEREST_FIELD_DEFAULTS = {
  원천징수영수증: true,
  지급명세서: false,
  소득자보관용: true,
  발행자보관용: false,
  발행자보고용: false,
  '(1)법인명상호': '(주)대한은행',
  '(1-1)영문법인명상호': '',
  '(2)대표자성명': '김대한',
  '(3)사업자등록번호': '123-45-67890',
  '(4)주민법인등록번호': '',
  '(5)소재지또는주소': '서울특별시 중구 세종대로 100',
  '(6)성명상호': '홍길동',
  '(7)주민사업자등록번호': '710918-1******',
  '(7-1)비거주자생년월일': '',
  '(8)소득자구분코드': '111',
  '(9)주소': '서울특별시 은평구 수색로 100, 101동 1001호',
  '(10)거주구분_거주자': true,
  '(10)거주구분_비거주자': false,
  '(11)거주지국': '',
  '(11-1)거주지국코드': '',
  '(12)계좌번호': '110-123-456789',
  '(13)신탁이익_여': false,
  '(13)신탁이익_부': true,
  '(14)지급연_1': '2026',
  '(14)지급월_1': '12',
  '(14)지급일_1': '15',
  '(15)귀속연_1': '2026',
  '(15)귀속월_1': '12',
  '(16)과세구분_1': 'O',
  '(17)소득의종류_1': '13',
  '(18)조세특례_1': 'NN',
  '(19)금융상품코드_1': '',
  '(20)유가증권표준코드_1': '',
  '(21)채권이자구분_1': '',
  '(22)지급대상기간_1': '07~12',
  '(23)이자율등_1': '3.5',
  '(24)지급액_1': '1000000',
  '(25)세율_1': '14',
  '(26)소득세_1': '140000',
  '(27)법인세_1': '0',
  '(28)지방소득세_1': '14000',
  '(29)농어촌특별세_1': '0',
  '(30)계_1': '154000',
  '(14)지급연_2': '2026',
  '(14)지급월_2': '12',
  '(14)지급일_2': '20',
  '(15)귀속연_2': '2026',
  '(15)귀속월_2': '12',
  '(16)과세구분_2': 'O',
  '(17)소득의종류_2': '51',
  '(18)조세특례_2': 'NN',
  '(19)금융상품코드_2': '',
  '(20)유가증권표준코드_2': '',
  '(21)채권이자구분_2': '',
  '(22)지급대상기간_2': '',
  '(23)이자율등_2': '',
  '(24)지급액_2': '500000',
  '(25)세율_2': '14',
  '(26)소득세_2': '70000',
  '(27)법인세_2': '0',
  '(28)지방소득세_2': '7000',
  '(29)농어촌특별세_2': '0',
  '(30)계_2': '77000',
  작성일: '2026-12-31',
}

/* 나머지 7줄은 빈 값으로 채워 서식과 필드 목록을 1:1로 맞춥니다. */
for (let n = 3; n <= 9; n += 1) {
  ;[
    '(14)지급연',
    '(14)지급월',
    '(14)지급일',
    '(15)귀속연',
    '(15)귀속월',
    '(16)과세구분',
    '(17)소득의종류',
    '(18)조세특례',
    '(19)금융상품코드',
    '(20)유가증권표준코드',
    '(21)채권이자구분',
    '(22)지급대상기간',
    '(23)이자율등',
    '(24)지급액',
    '(25)세율',
    '(26)소득세',
    '(27)법인세',
    '(28)지방소득세',
    '(29)농어촌특별세',
    '(30)계',
  ].forEach((name) => {
    INTEREST_FIELD_DEFAULTS[`${name}_${n}`] = ''
  })
}

/** 이 서식을 열 때 함께 얹히는 도장(직인) — 징수(보고)의무자 (서명 또는 인) 자리 */
export const INTEREST_OVERLAY = {
  showStamp: true,
  showWatermark: true,
  stamps: [{ seal: 'corporate', name: '징수의무자 법인직인', x: 88, y: 60.5, size: 22, opacity: 0.93, rotation: -6 }],
  watermark: { text: '소득자 보관용', mode: 'tiled', size: 46, opacity: 0.06, rotation: -30, color: '#1e3a8a' },
}
