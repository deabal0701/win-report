/**
 * 국세청 소득세법 시행규칙 [별지 제23호서식(4)] <개정 2026. 3. 20.>
 * 「거주자의 기타소득 원천징수영수증 / 거주자의 기타소득 지급명세서」 (5쪽 중 제5쪽) 서식.
 *
 * ─ 원본 : 국가법령정보센터(법제처) 공식 별지 서식 PDF
 *        (downloads/nts-forms/other_withholding_law_2026.pdf — 위 PDF 15쪽을 그대로 떼어 낸 1쪽)
 *   · 같은 서식의 제1쪽(지급명세서 발행자 보고용)과 같은 묶음이며, 이 파일은
 *     소득자에게 발급하는 원천징수영수증 면(제5쪽)을 재현합니다.
 *   · pymupdf(fitz)로 읽은 가로·세로선 좌표를 644px 폭에 비례 배치했습니다.
 *     (원본 표 533.7pt × 739.5pt → 644px × 892px, 배율 1.2067)
 *   · 구역을 8개 표로 나눠 각 구역의 열 경계를 원본 좌표 그대로 잡았습니다.
 *        note(쪽 정보) · hdr(표제부) · parties(①~⑧) · codes(⑨ 소득구분코드)
 *        · ledger(⑩~⑳ 16줄) · footer(영수·서명) · guide(작성방법) · spec(용지 규격)
 *   · 원본 지급내역은 16줄이고 별도 합계 줄이 없으므로, 16줄을 그대로 두고
 *     임의의 합계 행은 넣지 않았습니다(샘플 합계는 아래 OTHER_DATA에 참고값으로만).
 *
 * ─ 라벨(고정 서식 글자)과 값을 분리했습니다.
 *   · 라벨 칸 : 회색 배경 + 항목 번호(①, ⑩ …)가 붙은 고정 글자
 *   · 값 칸   : formText · formNumber · formSelect · formDate · formCheckbox
 *   필드 이름은 서식의 항목 번호를 그대로 붙여 (1)사업자등록번호, (12)지급총액_1 처럼 씁니다.
 *   ⑨ 소득구분코드는 원본이 "해당코드에 √ 표시" 상자 목록이므로 코드마다 체크박스로 두었습니다.
 */

/* ------------------------------- 칸 폭 (px) ------------------------------- */
const COLS = {
  note: [540, 104],
  // 원본 머리글: 귀속연도 상자 · 제목 · 소득자 구분/내외국인 상자
  // (Tiptap 표 열은 25px 이상 정수만 유지하므로 좁은 여백 열은 두지 않고 폭을 정수로 맞춥니다)
  hdr: [83, 356, 76, 104, 25],
  parties: [45, 305, 174, 120],
  codes: [100, 544],
  // 원본 지급내역 표: 지급(연·월·일) / 귀속(연·월) / 지급총액 / 비과세 / 필요경비 / 소득금액
  //                   / 세율 / 소득세 / 지방소득세 / 농어촌특별세 / 계
  ledger: [25, 25, 25, 25, 25, 37, 34, 35, 48, 32, 82, 82, 82, 87],
  footer: [187, 276, 181],
  guide: [644],
  spec: [644],
}

/* ------------------------------ 칸 배경색 ------------------------------ */
const LBL = 'background-color: rgb(241, 245, 249)' // 항목 이름 칸
const BAR = 'background-color: rgb(187, 187, 187)' // 작성방법 띠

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

const table = (variant, rows) => `<table data-variant="${variant}"><tbody>\n${rows.join('\n')}\n</tbody></table>`
const rowsOf = (list) => list.map((row) => `<tr>${row.join('')}</tr>`)
const NO_LINE = { bare: 'data-cell-border="none"' }

/* ============================== 1. 쪽 정보 ============================== */
/* 원본 제5쪽은 오른쪽 위 "(5쪽 중 제5쪽)"만 있습니다. 서식 번호는 다른 쪽에만 있어
   1쪽(지급명세서)과 같은 서식임을 알 수 있도록 왼쪽에 함께 적었습니다. */
const NOTE_ROWS = rowsOf([
  [
    cell(COLS.note, 0, 0, '[별지 제23호서식(4)] &lt;개정 2026. 3. 20.&gt;', { ...NO_LINE, align: 'left' }),
    cell(COLS.note, 1, 1, '(5쪽 중 제5쪽)', { ...NO_LINE, align: 'right' }),
  ],
])

/* ================================ 2. 표제부 ================================ */
/*
 * 원본 표제부(42.4~116.3pt)
 *   · 왼쪽 '귀속연도' 상자   : x 34.5~98.5pt, y 66.8~91.8pt
 *   · 가운데 제목 3줄        : y 51.8~105.2pt
 *   · 오른쪽 분류 상자       : x 436.8~553.9pt, y 56.7~101.9pt
 *       (윗줄 '소득자 구분' 56.7~77.9 / 아랫줄 '내·외국인 구분' 77.9~101.9)
 */
const HDR_ROWS = rowsOf([
  // 0행 (42.4~56.7pt)
  [
    cell(COLS.hdr, 0, 0, '', NO_LINE),
    cell(
      COLS.hdr,
      1,
      1,
      `<h1 style="text-align: center">[${checkField('원천징수영수증', '거주자의 기타소득 원천징수영수증')}]</h1>` +
        `<h1 style="text-align: center">[${checkField('지급명세서', '거주자의 기타소득 지급명세서')}]</h1>` +
        `<p style="text-align: center">( ${checkField('소득자보관용', '소득자 보관용')} ${checkField(
          '발행자보관용',
          '발행자 보관용',
        )} )</p>`,
      { rowspan: 6, ...NO_LINE, raw: true },
    ),
    cell(COLS.hdr, 2, 4, '', NO_LINE),
  ],
  // 1행 (56.7~66.8pt): 오른쪽 상자 윗줄
  [
    cell(COLS.hdr, 0, 0, '', NO_LINE),
    cell(COLS.hdr, 2, 3, '소득자 구분', { rowspan: 2, style: LBL }),
    cell(COLS.hdr, 4, 4, '', NO_LINE),
  ],
  // 2행 (66.8~77.9pt): 왼쪽 '귀속연도' 상자 시작
  [
    cell(
      COLS.hdr,
      0,
      0,
      `<p style="text-align: left">귀속<br>연도&nbsp;${textField('귀속연도', '26px')}<span>년</span></p>`,
      { rowspan: 2, raw: true },
    ),
    cell(COLS.hdr, 4, 4, '', NO_LINE),
  ],
  // 3행 (77.9~91.8pt): 오른쪽 상자 아랫줄
  [
    cell(COLS.hdr, 2, 2, '내·외국인<br>구분', { rowspan: 2, style: LBL, raw: true }),
    cell(COLS.hdr, 3, 3, selectField('내외국인', ['내국인1', '외국인9'], '내국인1 / 외국인9'), { rowspan: 2 }),
    cell(COLS.hdr, 4, 4, '', NO_LINE),
  ],
  // 4행 (91.8~101.9pt): 왼쪽 상자 아래쪽 여백
  [
    cell(COLS.hdr, 0, 0, '', NO_LINE),
    cell(COLS.hdr, 4, 4, '', NO_LINE),
  ],
  // 5행 (101.9~116.3pt)
  [
    cell(COLS.hdr, 0, 0, '', NO_LINE),
    cell(COLS.hdr, 2, 4, '', NO_LINE),
  ],
])

/* ===================== 3. 징수의무자 ①~⑤ · 소득자 ⑥~⑧ ===================== */
const PARTY_ROWS = rowsOf([
  [
    cell(COLS.parties, 0, 0, '징&nbsp;&nbsp;수<br>의무자', { rowspan: 2, style: LBL, raw: true }),
    cell(COLS.parties, 1, 1, labelWith('① 사 업 자 등 록 번 호', textField('(1)사업자등록번호', '150px'))),
    cell(COLS.parties, 2, 2, labelWith('② 법인명 또는 상호', textField('(2)법인명또는상호', '52px'))),
    cell(COLS.parties, 3, 3, labelWith('③ 성명', textField('(3)성명', '52px'))),
  ],
  [
    cell(COLS.parties, 1, 1, labelWith('④ 주민(법인) 등록번호', textField('(4)주민법인등록번호', '110px'))),
    cell(COLS.parties, 2, 3, labelWith('⑤ 소재지 또는 주소', textField('(5)소재지또는주소', '164px'))),
  ],
  [
    cell(COLS.parties, 0, 0, '소득자', { rowspan: 2, style: LBL }),
    cell(COLS.parties, 1, 1, labelWith('⑥ 성&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;명', textField('(6)성명', '110px'))),
    cell(COLS.parties, 2, 3, labelWith('⑦ 주민(사업자)등록번호', textField('(7)주민사업자등록번호', '150px'))),
  ],
  [
    cell(COLS.parties, 1, 3, labelWith('⑧ 주&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;소', textField('(8)주소', '410px'))),
  ],
])

/* ======================= 4. ⑨ 소득구분코드 (체크 상자) ======================= */
const codeItem = (code, label) => checkField(`(9)소득구분코드_${code}`, `${code} ${label}`)
const codeLine = (...items) =>
  `<p style="text-align: left">${items
    .map((item) => (Array.isArray(item) ? codeItem(item[0], item[1]) : item))
    .join(', ')}</p>`

const CODES_ROWS = rowsOf([
  [
    cell(
      COLS.codes,
      0,
      0,
      '<p style="text-align: center">⑨소득구분코드</p><p style="text-align: center">* 해당코드에 √ 표시</p>',
      { style: LBL, raw: true },
    ),
    cell(
      COLS.codes,
      1,
      1,
      [
        codeLine(['68', '비과세 기타소득'], ['69', '분리과세 기타소득'], ['63', '소기업소상공인공제부금 해지 소득']),
        codeLine(
          ['60', '필요경비 없는 기타소득(61, 63, 65, 78 제외)'],
          ['61', '주식매수선택권 행사이익'],
          ['64', '서화·골동품 양도소득'],
        ),
        codeLine(
          ['65', '직무발명보상금'],
          ['71', '상금 및 부상'],
          ['72', '광업권 등'],
          ['73', '지역권등'],
          ['74', '주택입주지체상금'],
        ),
        codeLine(
          ['75', '원고료등'],
          ['76', '강연료등'],
          ['77', '종교인소득'],
          ['78', '사례금'],
          ['79', '자문료등'],
          ['80', '통신판매 대여소득'],
        ),
        codeLine(['62', '그 밖에 필요경비 있는 기타소득(64, 68, 69, 71 ~ 77, 79, 80 제외)']),
      ].join(''),
      { raw: true },
    ),
  ],
])

/* ====================== 5. ⑩~⑳ 지급내역 (16줄) ====================== */
const LEDGER_HEAD = rowsOf([
  [
    cell(COLS.ledger, 0, 2, '⑩ 지&nbsp;&nbsp;급<br>연 월 일', { style: LBL, raw: true }),
    cell(COLS.ledger, 3, 4, '⑪ 귀&nbsp;속<br>연 월 일', { style: LBL, raw: true }),
    cell(COLS.ledger, 5, 5, '⑫<br>지급<br>총액', { rowspan: 2, style: LBL, raw: true }),
    cell(COLS.ledger, 6, 6, '⑬<br>비과세<br>소득', { rowspan: 2, style: LBL, raw: true }),
    cell(COLS.ledger, 7, 7, '⑭<br>필요<br>경비', { rowspan: 2, style: LBL, raw: true }),
    cell(COLS.ledger, 8, 8, '⑮<br>소득<br>금액', { rowspan: 2, style: LBL, raw: true }),
    cell(COLS.ledger, 9, 9, '⑯<br>세율', { rowspan: 2, style: LBL, raw: true }),
    cell(COLS.ledger, 10, 13, '원 천 징 수 세 액', { style: LBL }),
  ],
  [
    cell(COLS.ledger, 0, 0, '연', { style: LBL }),
    cell(COLS.ledger, 1, 1, '월', { style: LBL }),
    cell(COLS.ledger, 2, 2, '일', { style: LBL }),
    cell(COLS.ledger, 3, 3, '연', { style: LBL }),
    cell(COLS.ledger, 4, 4, '월', { style: LBL }),
    cell(COLS.ledger, 10, 10, '⑰ 소득세', { style: LBL }),
    cell(COLS.ledger, 11, 11, '⑱ 지방소득세', { style: LBL }),
    cell(COLS.ledger, 12, 12, '⑲ 농어촌특별세', { style: LBL }),
    cell(COLS.ledger, 13, 13, '⑳ 계', { style: LBL }),
  ],
])

const LEDGER_DATA_ROWS = rowsOf(
  Array.from({ length: 16 }, (_, index) => {
    const n = index + 1
    return [
      cell(COLS.ledger, 0, 0, textField(`(10)지급연_${n}`)),
      cell(COLS.ledger, 1, 1, textField(`(10)지급월_${n}`)),
      cell(COLS.ledger, 2, 2, textField(`(10)지급일_${n}`)),
      cell(COLS.ledger, 3, 3, textField(`(11)귀속연_${n}`)),
      cell(COLS.ledger, 4, 4, textField(`(11)귀속월_${n}`)),
      cell(COLS.ledger, 5, 5, numberField(`(12)지급총액_${n}`)),
      cell(COLS.ledger, 6, 6, numberField(`(13)비과세소득_${n}`)),
      cell(COLS.ledger, 7, 7, numberField(`(14)필요경비_${n}`)),
      cell(COLS.ledger, 8, 8, numberField(`(15)소득금액_${n}`)),
      cell(COLS.ledger, 9, 9, textField(`(16)세율_${n}`)),
      cell(COLS.ledger, 10, 10, numberField(`(17)소득세_${n}`)),
      cell(COLS.ledger, 11, 11, numberField(`(18)지방소득세_${n}`)),
      cell(COLS.ledger, 12, 12, numberField(`(19)농어촌특별세_${n}`)),
      cell(COLS.ledger, 13, 13, numberField(`(20)계_${n}`)),
    ]
  }),
)

const LEDGER_ROWS = [...LEDGER_HEAD, ...LEDGER_DATA_ROWS]

/* =========================== 6. 영수 · 작성일 · 서명 =========================== */
const FOOTER_ROWS = rowsOf([
  [
    cell(COLS.footer, 0, 2, '위의 원천징수세액(수입금액)을 정히 영수(지급)합니다.', { ...NO_LINE, align: 'left' }),
  ],
  [
    cell(
      COLS.footer,
      0,
      2,
      `년&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;월&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;일&nbsp;&nbsp;${dateField('작성일', '96px')}`,
      { ...NO_LINE, align: 'right' },
    ),
  ],
  [
    cell(COLS.footer, 0, 0, '', NO_LINE),
    cell(COLS.footer, 1, 1, '징수(보고)의무자', { ...NO_LINE, align: 'left' }),
    cell(COLS.footer, 2, 2, '(서명 또는 인)', { ...NO_LINE, align: 'right' }),
  ],
  [
    cell(COLS.footer, 0, 2, '귀하', { ...NO_LINE, align: 'left' }),
  ],
])

/* ============================== 7. 작성방법 ============================== */
const GUIDE_ROWS = rowsOf([
  [cell(COLS.guide, 0, 0, '<p style="text-align: center">작 성 방 법</p>', { style: BAR, raw: true })],
  [
    cell(
      COLS.guide,
      0,
      0,
      [
        '<p style="text-align: left">1. 이 서식은 거주자에게 기타소득을 지급하는 경우에 사용하며, 이자ㆍ배당소득원천징수영수증[별지 제23호서식(1)]의 작성방법과 같습니다.</p>',
        '<p style="text-align: left">2. 징수의무자란의 ④ 주민(법인)등록번호는 소득자 보관용에는 적지 않습니다.</p>',
        '<p style="text-align: left">3. ⑫ 지급총액란은 「소득세법」 제12조제5호아목에 따라 비과세되는 종교인소득을 제외하고 적습니다.</p>',
        '<p style="text-align: left">4. ⑬ 비과세소득란에는 「소득세법 시행령」 제19조제3항제3호의 금액(종교관련종사자가 소속 종교단체의 규약 또는 소속 종교단체의 의결기구의 의결ㆍ승인 등을 통하여 결정된 지급 기준에 따라 종교 활동을 위하여 통상적으로 사용할 목적으로 지급받은 금액 및 물품)을 적습니다.</p>',
        '<p style="text-align: left">5. ⑰란부터 ⑳란까지 중 세액이 소액 부징수(1천원 미만을 말합니다)에 해당하는 경우에는 세액을 "0"으로 적습니다.</p>',
      ].join(''),
      { raw: true },
    ),
  ],
])

/* ============================ 8. 용지 규격 ============================ */
const SPEC_ROWS = rowsOf([
  [cell(COLS.spec, 0, 0, '210mm× 297mm(백상지 80g/㎡)', { ...NO_LINE, align: 'right' })],
])

/* --------------------------------- 문서 조립 --------------------------------- */
export const OTHER_TEMPLATE_HTML = [
  table('note', NOTE_ROWS),
  table('hdr', HDR_ROWS),
  table('parties', PARTY_ROWS),
  table('codes', CODES_ROWS),
  table('ledger', LEDGER_ROWS),
  table('footer', FOOTER_ROWS),
  table('guide', GUIDE_ROWS),
  table('spec', SPEC_ROWS),
].join('\n')

/**
 * 원본 서식에는 별도 합계 줄이 없어 {{변수}} 칸은 두지 않았습니다.
 * 대신 강연료(필요경비 60%) 2건 예시의 합계를 샘플 JSON에 참고값으로 담아 둡니다.
 */
export const OTHER_DATA = {
  지급총액합계: '3,000,000',
  비과세소득합계: '0',
  필요경비합계: '1,800,000',
  소득금액합계: '1,200,000',
  소득세합계: '240,000',
  지방소득세합계: '24,000',
  원천징수세액계: '264,000',
}

export const OTHER_DATA_TEXT = JSON.stringify(OTHER_DATA, null, 2)

/** 값 칸(form 컴포넌트)에 미리 채워 둘 샘플 값 — 강연료(필요경비 60%·세율 20%) 2건 예시 */
export const OTHER_FIELD_DEFAULTS = {
  귀속연도: '2026',
  원천징수영수증: true,
  지급명세서: false,
  소득자보관용: true,
  발행자보관용: false,
  내외국인: '내국인1',
  '(1)사업자등록번호': '123-45-67890',
  '(2)법인명또는상호': '(주)대한테크',
  '(3)성명': '김대한',
  '(4)주민법인등록번호': '',
  '(5)소재지또는주소': '서울특별시 은평구 통일로 123, 4층',
  '(6)성명': '홍길동',
  '(7)주민사업자등록번호': '710918-1******',
  '(8)주소': '서울특별시 은평구 수색로 100, 101동 1001호',
  '(9)소득구분코드_68': false,
  '(9)소득구분코드_69': false,
  '(9)소득구분코드_63': false,
  '(9)소득구분코드_60': false,
  '(9)소득구분코드_61': false,
  '(9)소득구분코드_64': false,
  '(9)소득구분코드_65': false,
  '(9)소득구분코드_71': false,
  '(9)소득구분코드_72': false,
  '(9)소득구분코드_73': false,
  '(9)소득구분코드_74': false,
  '(9)소득구분코드_75': false,
  '(9)소득구분코드_76': true,
  '(9)소득구분코드_77': false,
  '(9)소득구분코드_78': false,
  '(9)소득구분코드_79': false,
  '(9)소득구분코드_80': false,
  '(9)소득구분코드_62': false,
  '(10)지급연_1': '2026',
  '(10)지급월_1': '11',
  '(10)지급일_1': '30',
  '(11)귀속연_1': '2026',
  '(11)귀속월_1': '11',
  '(12)지급총액_1': '1000000',
  '(13)비과세소득_1': '0',
  '(14)필요경비_1': '600000',
  '(15)소득금액_1': '400000',
  '(16)세율_1': '20%',
  '(17)소득세_1': '80000',
  '(18)지방소득세_1': '8000',
  '(19)농어촌특별세_1': '0',
  '(20)계_1': '88000',
  '(10)지급연_2': '2026',
  '(10)지급월_2': '12',
  '(10)지급일_2': '15',
  '(11)귀속연_2': '2026',
  '(11)귀속월_2': '12',
  '(12)지급총액_2': '2000000',
  '(13)비과세소득_2': '0',
  '(14)필요경비_2': '1200000',
  '(15)소득금액_2': '800000',
  '(16)세율_2': '20%',
  '(17)소득세_2': '160000',
  '(18)지방소득세_2': '16000',
  '(19)농어촌특별세_2': '0',
  '(20)계_2': '176000',
  작성일: '2026-12-31',
}

/* 나머지 14줄은 빈 값으로 채워 서식과 필드 목록을 1:1로 맞춥니다. */
for (let n = 3; n <= 16; n += 1) {
  ;[
    '(10)지급연',
    '(10)지급월',
    '(10)지급일',
    '(11)귀속연',
    '(11)귀속월',
    '(12)지급총액',
    '(13)비과세소득',
    '(14)필요경비',
    '(15)소득금액',
    '(16)세율',
    '(17)소득세',
    '(18)지방소득세',
    '(19)농어촌특별세',
    '(20)계',
  ].forEach((name) => {
    OTHER_FIELD_DEFAULTS[`${name}_${n}`] = ''
  })
}

/** 이 서식을 열 때 함께 얹히는 도장(직인) — 징수(보고)의무자 (서명 또는 인) 자리 */
export const OTHER_OVERLAY = {
  showStamp: true,
  showWatermark: true,
  stamps: [{ seal: 'corporate', name: '징수의무자 법인직인', x: 78, y: 70.4, size: 22, opacity: 0.93, rotation: -6 }],
  watermark: { text: '소득자 보관용', mode: 'tiled', size: 46, opacity: 0.06, rotation: -30, color: '#1e3a8a' },
}
