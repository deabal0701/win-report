/**
 * 국세청 소득세법 시행규칙 [별지 제24호서식(1)]
 * 「근로소득 원천징수영수증 / 근로소득 지급명세서」 (9쪽 중 제1쪽) 양식.
 *
 * - 원본 서식(2026. 3. 20. 개정)의 1쪽 구성을 그대로 옮겼습니다.
 *   관리번호 · 표제부(보관용 선택) · 거주구분/내외국인 등 신상 구분
 *   → 징수의무자 ①~⑤, 소득자 ⑥~⑧
 *   → Ⅰ. 근무처별 소득명세 ⑨~⑯ (주(현)/종(전)/종(전)/⑯-1 납세조합/합계)
 *   → Ⅱ. 비과세 및 감면소득 명세 ⑱~⑳-1
 *   → Ⅲ. 세액명세 71~75 (소득세/지방소득세/농어촌특별세)
 *   → 영수 문구 · 작성일 · 징수(보고)의무자 서명 · 세무서장 귀하
 * - 표제(h1)·구역 이름(h3)은 문서 전용 CSS(`doc-withholding`)가 크기를 정합니다.
 *   (글자 크기를 인라인 span으로 주면 편집기 스키마가 style을 떨어뜨립니다)
 * - 주요 칸에는 formText/formNumber/formSelect/formCheckbox/formDate 컴포넌트를 넣어
 *   미리보기·작성 모드에서 바로 채워 넣을 수 있게 했습니다.
 */

const T = 'background-color: rgb(241, 245, 249)'
const T2 = 'background-color: rgb(248, 250, 252)'

/** formText 셀 */
const text = (field, width = '100%') =>
  `<input data-pf-node="formText" data-pf-field="${field}" placeholder="${field}" class="pf-control pf-text" style="width: ${width}">`
/** formNumber 셀 */
const number = (field, width = '100%') =>
  `<input data-pf-node="formNumber" data-pf-field="${field}" placeholder="0" class="pf-control pf-number" style="width: ${width}">`
/** formDate 셀 */
const date = (field, width = '100%') =>
  `<input data-pf-node="formDate" data-pf-field="${field}" class="pf-control pf-date" style="width: ${width}">`
/** formSelect 셀 */
const select = (field, options, placeholder) =>
  `<select data-pf-node="formSelect" data-pf-field="${field}" data-pf-placeholder="${placeholder}" class="pf-control pf-select" style="width: 100%">` +
  `<option value="">${placeholder}</option>` +
  options.map((option) => `<option value="${option}">${option}</option>`).join('') +
  `</select>`
/** formCheckbox 셀 */
const check = (field, label) =>
  `<label data-pf-node="formCheckbox" data-pf-field="${field}" data-pf-label="${label}" class="pf-checkbox">` +
  `<input type="checkbox" class="pf-checkbox-input" data-pf-check="${field}">` +
  `<span class="pf-checkbox-label">${label}</span></label>`

const P = (inner, align = 'center') => `<p style="text-align: ${align}">${inner}</p>`
/** 구역 이름 세로쓰기 (예: Ⅰ. / 근무처별 / 소득명세) */
const SECTION = (lines) =>
  `<h3 style="text-align: center">${lines.join('<br>')}</h3>`

export const WITHHOLDING_TEMPLATE_HTML = `
<table>
  <tbody>
    <tr>
      <td colspan="1" rowspan="11" colwidth="68" style="${T}">
        ${P('관리<br>번호')}
        ${P(text('관리번호', '100%'))}
      </td>
      <td colspan="1" rowspan="11" colwidth="257">
        <h1 style="text-align: center">[ ]근로소득 원천징수영수증</h1>
        <h1 style="text-align: center">[ ]근로소득 지&nbsp;급&nbsp;명&nbsp;세&nbsp;서</h1>
        ${P(`( ${check('소득자보관용', '소득자 보관용')} ${check('발행자보관용', '발행자 보관용')} ${check('발행자보고용', '발행자 보고용')} )`)}
      </td>
      <td colspan="1" rowspan="1" colwidth="189" style="${T}">${P('거주구분')}</td>
      <td colspan="1" rowspan="1" colwidth="166">${P(select('거주구분', ['거주자1', '비거주자2'], '거주자1/비거주자2'))}</td>
    </tr>
    <tr>
      <td colspan="1" rowspan="1" style="${T}">${P('거주지국')}</td>
      <td colspan="1" rowspan="1">${P('{{거주지국}}')}</td>
    </tr>
    <tr>
      <td colspan="1" rowspan="1" style="${T}">${P('거주지국코드')}</td>
      <td colspan="1" rowspan="1">${P('{{거주지국코드}}')}</td>
    </tr>
    <tr>
      <td colspan="1" rowspan="1" style="${T}">${P('내ㆍ외국인')}</td>
      <td colspan="1" rowspan="1">${P(select('내외국인', ['내국인1', '외국인9'], '내국인1 / 외국인9'))}</td>
    </tr>
    <tr>
      <td colspan="1" rowspan="1" style="${T}">${P('외국인 단일세율 적용')}</td>
      <td colspan="1" rowspan="1">${P(select('외국인단일세율', ['해당1', '미해당2'], '해당1 / 미해당2'))}</td>
    </tr>
    <tr>
      <td colspan="1" rowspan="1" style="${T}">${P('외국법인 소속 파견근로자 여부')}</td>
      <td colspan="1" rowspan="1">${P(select('파견근로자여부', ['해당1', '미해당2'], '해당1 / 미해당2'))}</td>
    </tr>
    <tr>
      <td colspan="1" rowspan="1" style="${T}">${P('종교관련종사자 여부')}</td>
      <td colspan="1" rowspan="1">${P(select('종교관련종사자여부', ['해당1', '미해당2'], '해당1 / 미해당2'))}</td>
    </tr>
    <tr>
      <td colspan="1" rowspan="1" style="${T}">${P('국적')}</td>
      <td colspan="1" rowspan="1">${P('{{국적}}')}</td>
    </tr>
    <tr>
      <td colspan="1" rowspan="1" style="${T}">${P('국적코드')}</td>
      <td colspan="1" rowspan="1">${P('{{국적코드}}')}</td>
    </tr>
    <tr>
      <td colspan="1" rowspan="1" style="${T}">${P('세대주 여부')}</td>
      <td colspan="1" rowspan="1">${P(select('세대주여부', ['세대주1', '세대원2', '세대주의 배우자3'], '세대주1, 세대원2, 세대주의 배우자3'))}</td>
    </tr>
    <tr>
      <td colspan="1" rowspan="1" style="${T}">${P('연말정산 구분')}</td>
      <td colspan="1" rowspan="1">${P(select('연말정산구분', ['계속근로1', '중도퇴사2'], '계속근로1, 중도퇴사2'))}</td>
    </tr>
  </tbody>
</table>
<table>
  <tbody>
    <tr>
      <td colspan="1" rowspan="4" colwidth="30" style="${T}">${SECTION(['징 수', '의무자'])}</td>
      <td colspan="1" rowspan="1" colwidth="121" style="${T2}">${P('① 법인명(상호)', 'left')}</td>
      <td colspan="1" rowspan="1" colwidth="189">${P('{{법인명}}', 'left')}</td>
      <td colspan="1" rowspan="1" colwidth="121" style="${T2}">${P('② 대표자(성명)', 'left')}</td>
      <td colspan="1" rowspan="1" colwidth="219">${P('{{대표자}}', 'left')}</td>
    </tr>
    <tr>
      <td colspan="1" rowspan="1" style="${T2}">${P('③ 사업자등록번호', 'left')}</td>
      <td colspan="1" rowspan="1">${P('{{사업자등록번호}}', 'left')}</td>
      <td colspan="1" rowspan="1" style="${T2}">${P('④ 주민등록번호', 'left')}</td>
      <td colspan="1" rowspan="1">${P('{{법인주민등록번호}}', 'left')}</td>
    </tr>
    <tr>
      <td colspan="1" rowspan="1" style="${T2}">${P('③-1 사업자단위과세자 여부', 'left')}</td>
      <td colspan="1" rowspan="1">${P(select('사업자단위과세', ['해당1', '미해당2'], '해당1 / 미해당2'))}</td>
      <td colspan="1" rowspan="1" style="${T2}">${P('③-2 종사업장 일련번호', 'left')}</td>
      <td colspan="1" rowspan="1">${P('{{종사업장일련번호}}', 'left')}</td>
    </tr>
    <tr>
      <td colspan="1" rowspan="1" style="${T2}">${P('⑤ 소재지(주소)', 'left')}</td>
      <td colspan="3" rowspan="1">${P('{{소재지}}', 'left')}</td>
    </tr>
    <tr>
      <td colspan="1" rowspan="2" style="${T}">${SECTION(['소득자'])}</td>
      <td colspan="1" rowspan="1" style="${T2}">${P('⑥ 성명', 'left')}</td>
      <td colspan="1" rowspan="1">${P(text('소득자성명'), 'left')}</td>
      <td colspan="1" rowspan="1" style="${T2}">${P('⑦ 주민등록번호(외국인등록번호)', 'left')}</td>
      <td colspan="1" rowspan="1">${P(text('소득자주민등록번호'), 'left')}</td>
    </tr>
    <tr>
      <td colspan="1" rowspan="1" style="${T2}">${P('⑧ 주소', 'left')}</td>
      <td colspan="3" rowspan="1">${P(text('소득자주소'), 'left')}</td>
    </tr>
  </tbody>
</table>
<table>
  <tbody>
    <tr>
      <td colspan="1" rowspan="13" colwidth="30" style="${T}">${SECTION(['Ⅰ.', '근무', '처별', '소득', '명세'])}</td>
      <td colspan="1" rowspan="1" colwidth="174" style="${T2}">${P('구분')}</td>
      <td colspan="1" rowspan="1" colwidth="95" style="${T2}">${P('주(현)')}</td>
      <td colspan="1" rowspan="1" colwidth="95" style="${T2}">${P('종(전)')}</td>
      <td colspan="1" rowspan="1" colwidth="95" style="${T2}">${P('종(전)')}</td>
      <td colspan="1" rowspan="1" colwidth="95" style="${T2}">${P('⑯-1 납세조합')}</td>
      <td colspan="1" rowspan="1" colwidth="96" style="${T2}">${P('합계')}</td>
    </tr>
    <tr>
      <td colspan="1" rowspan="1">${P('⑨ 근무처명', 'left')}</td>
      <td colspan="1" rowspan="1">${P(text('근무처명'))}</td>
      <td colspan="1" rowspan="1">${P('')}</td>
      <td colspan="1" rowspan="1">${P('')}</td>
      <td colspan="1" rowspan="1">${P('')}</td>
      <td colspan="1" rowspan="1">${P('')}</td>
    </tr>
    <tr>
      <td colspan="1" rowspan="1">${P('⑩ 사업자등록번호', 'left')}</td>
      <td colspan="1" rowspan="1">${P(text('근무처사업자등록번호'))}</td>
      <td colspan="1" rowspan="1">${P('')}</td>
      <td colspan="1" rowspan="1">${P('')}</td>
      <td colspan="1" rowspan="1">${P('')}</td>
      <td colspan="1" rowspan="1">${P('')}</td>
    </tr>
    <tr>
      <td colspan="1" rowspan="1">${P('⑪ 근무기간', 'left')}</td>
      <td colspan="1" rowspan="1">${P(text('근무기간'))}</td>
      <td colspan="1" rowspan="1">${P('~')}</td>
      <td colspan="1" rowspan="1">${P('~')}</td>
      <td colspan="1" rowspan="1">${P('~')}</td>
      <td colspan="1" rowspan="1">${P('~')}</td>
    </tr>
    <tr>
      <td colspan="1" rowspan="1">${P('⑫ 감면기간', 'left')}</td>
      <td colspan="1" rowspan="1">${P('~')}</td>
      <td colspan="1" rowspan="1">${P('~')}</td>
      <td colspan="1" rowspan="1">${P('~')}</td>
      <td colspan="1" rowspan="1">${P('~')}</td>
      <td colspan="1" rowspan="1">${P('~')}</td>
    </tr>
    <tr>
      <td colspan="1" rowspan="1">${P('⑬ 급여', 'left')}</td>
      <td colspan="1" rowspan="1">${P(number('급여'))}</td>
      <td colspan="1" rowspan="1">${P('')}</td>
      <td colspan="1" rowspan="1">${P('')}</td>
      <td colspan="1" rowspan="1">${P('')}</td>
      <td colspan="1" rowspan="1">${P('{{급여합계}}')}</td>
    </tr>
    <tr>
      <td colspan="1" rowspan="1">${P('⑭ 상여', 'left')}</td>
      <td colspan="1" rowspan="1">${P(number('상여'))}</td>
      <td colspan="1" rowspan="1">${P('')}</td>
      <td colspan="1" rowspan="1">${P('')}</td>
      <td colspan="1" rowspan="1">${P('')}</td>
      <td colspan="1" rowspan="1">${P('{{상여합계}}')}</td>
    </tr>
    <tr>
      <td colspan="1" rowspan="1">${P('⑮ 인정상여', 'left')}</td>
      <td colspan="1" rowspan="1">${P(number('인정상여'))}</td>
      <td colspan="1" rowspan="1">${P('')}</td>
      <td colspan="1" rowspan="1">${P('')}</td>
      <td colspan="1" rowspan="1">${P('')}</td>
      <td colspan="1" rowspan="1">${P('0')}</td>
    </tr>
    <tr>
      <td colspan="1" rowspan="1">${P('⑮-1 주식매수선택권 행사이익', 'left')}</td>
      <td colspan="1" rowspan="1">${P('')}</td>
      <td colspan="1" rowspan="1">${P('')}</td>
      <td colspan="1" rowspan="1">${P('')}</td>
      <td colspan="1" rowspan="1">${P('')}</td>
      <td colspan="1" rowspan="1">${P('0')}</td>
    </tr>
    <tr>
      <td colspan="1" rowspan="1">${P('⑮-2 우리사주조합인출금', 'left')}</td>
      <td colspan="1" rowspan="1">${P('')}</td>
      <td colspan="1" rowspan="1">${P('')}</td>
      <td colspan="1" rowspan="1">${P('')}</td>
      <td colspan="1" rowspan="1">${P('')}</td>
      <td colspan="1" rowspan="1">${P('0')}</td>
    </tr>
    <tr>
      <td colspan="1" rowspan="1">${P('⑮-3 임원 퇴직소득금액 한도초과액', 'left')}</td>
      <td colspan="1" rowspan="1">${P('')}</td>
      <td colspan="1" rowspan="1">${P('')}</td>
      <td colspan="1" rowspan="1">${P('')}</td>
      <td colspan="1" rowspan="1">${P('')}</td>
      <td colspan="1" rowspan="1">${P('0')}</td>
    </tr>
    <tr>
      <td colspan="1" rowspan="1">${P('⑮-4 직무발명보상금', 'left')}</td>
      <td colspan="1" rowspan="1">${P('')}</td>
      <td colspan="1" rowspan="1">${P('')}</td>
      <td colspan="1" rowspan="1">${P('')}</td>
      <td colspan="1" rowspan="1">${P('')}</td>
      <td colspan="1" rowspan="1">${P('0')}</td>
    </tr>
    <tr>
      <td colspan="1" rowspan="1" style="${T2}">${P('⑯ 계', 'left')}</td>
      <td colspan="1" rowspan="1" style="${T2}">${P(number('급여계'))}</td>
      <td colspan="1" rowspan="1" style="${T2}">${P('')}</td>
      <td colspan="1" rowspan="1" style="${T2}">${P('')}</td>
      <td colspan="1" rowspan="1" style="${T2}">${P('')}</td>
      <td colspan="1" rowspan="1" style="${T2}">${P('{{급여계합계}}')}</td>
    </tr>
  </tbody>
</table>
<table>
  <tbody>
    <tr>
      <td colspan="1" rowspan="10" colwidth="30" style="${T}">${SECTION(['Ⅱ.', '비과', '세 및', '감면', '소득', '명세'])}</td>
      <td colspan="1" rowspan="1" colwidth="151">${P('⑱ 국외근로', 'left')}</td>
      <td colspan="1" rowspan="1" colwidth="53">${P('M0X')}</td>
      <td colspan="1" rowspan="1" colwidth="446">${P('')}</td>
    </tr>
    <tr>
      <td colspan="1" rowspan="1">${P('⑱-1 야간근로수당', 'left')}</td>
      <td colspan="1" rowspan="1">${P('O0X')}</td>
      <td colspan="1" rowspan="1">${P('')}</td>
    </tr>
    <tr>
      <td colspan="1" rowspan="1">${P('⑱-2 보육수당', 'left')}</td>
      <td colspan="1" rowspan="1">${P('Q0X')}</td>
      <td colspan="1" rowspan="1">${P('')}</td>
    </tr>
    <tr>
      <td colspan="1" rowspan="1">${P('⑱-3 출산지원금', 'left')}</td>
      <td colspan="1" rowspan="1">${P('Q0X')}</td>
      <td colspan="1" rowspan="1">${P('')}</td>
    </tr>
    <tr>
      <td colspan="1" rowspan="1">${P('⑱-4 연구보조비', 'left')}</td>
      <td colspan="1" rowspan="1">${P('H0X')}</td>
      <td colspan="1" rowspan="1">${P('')}</td>
    </tr>
    <tr>
      <td colspan="1" rowspan="1">${P('⑱-5 ~ ⑱-40', 'left')}</td>
      <td colspan="1" rowspan="1">${P('')}</td>
      <td colspan="1" rowspan="1">${P('')}</td>
    </tr>
    <tr>
      <td colspan="1" rowspan="1">${P('⑱-41 임원등 할인금액', 'left')}</td>
      <td colspan="1" rowspan="1">${P('W01')}</td>
      <td colspan="1" rowspan="1">${P('')}</td>
    </tr>
    <tr>
      <td colspan="1" rowspan="1">${P('⑲ 수련보조수당', 'left')}</td>
      <td colspan="1" rowspan="1">${P('Y22')}</td>
      <td colspan="1" rowspan="1">${P('')}</td>
    </tr>
    <tr>
      <td colspan="1" rowspan="1" style="${T2}">${P('⑳ 비과세소득 계', 'left')}</td>
      <td colspan="1" rowspan="1" style="${T2}">${P('')}</td>
      <td colspan="1" rowspan="1" style="${T2}">${P(number('비과세소득계'))}</td>
    </tr>
    <tr>
      <td colspan="1" rowspan="1" style="${T2}">${P('⑳-1 감면소득 계', 'left')}</td>
      <td colspan="1" rowspan="1" style="${T2}">${P('')}</td>
      <td colspan="1" rowspan="1" style="${T2}">${P('{{감면소득계}}')}</td>
    </tr>
  </tbody>
</table>
<table>
  <tbody>
    <tr>
      <td colspan="1" rowspan="6" colwidth="30" style="${T}">${SECTION(['Ⅲ.', '세액', '명세'])}</td>
      <td colspan="4" rowspan="1" colwidth="38,113,53,76" style="${T2}">${P('구분')}</td>
      <td colspan="1" rowspan="1" colwidth="123" style="${T2}">${P('77 소득세')}</td>
      <td colspan="1" rowspan="1" colwidth="123" style="${T2}">${P('78 지방소득세')}</td>
      <td colspan="1" rowspan="1" colwidth="124" style="${T2}">${P('79 농어촌특별세')}</td>
    </tr>
    <tr>
      <td colspan="4" rowspan="1">${P('71 결정세액', 'left')}</td>
      <td colspan="1" rowspan="1">${P(number('결정세액소득세'))}</td>
      <td colspan="1" rowspan="1">${P(number('결정세액지방소득세'))}</td>
      <td colspan="1" rowspan="1">${P('{{결정세액농특세}}')}</td>
    </tr>
    <tr>
      <td colspan="1" rowspan="2">${P('기납부<br>세액')}</td>
      <td colspan="1" rowspan="1">${P('72 종(전)근무지', 'left')}${P('(결정세액란의 세액을 적습니다)', 'left')}</td>
      <td colspan="1" rowspan="1">${P('사업자<br>등록<br>번호')}</td>
      <td colspan="1" rowspan="1">${P('{{기납부종전사업자등록번호}}')}</td>
      <td colspan="1" rowspan="1">${P('{{기납부종전소득세}}')}</td>
      <td colspan="1" rowspan="1">${P('{{기납부종전지방소득세}}')}</td>
      <td colspan="1" rowspan="1">${P('0')}</td>
    </tr>
    <tr>
      <td colspan="3" rowspan="1">${P('73 주(현)근무지', 'left')}</td>
      <td colspan="1" rowspan="1">${P(number('기납부주현소득세'))}</td>
      <td colspan="1" rowspan="1">${P(number('기납부주현지방소득세'))}</td>
      <td colspan="1" rowspan="1">${P('{{기납부주현농특세}}')}</td>
    </tr>
    <tr>
      <td colspan="4" rowspan="1">${P('74 납부특례세액', 'left')}</td>
      <td colspan="1" rowspan="1">${P('{{납부특례소득세}}')}</td>
      <td colspan="1" rowspan="1">${P('{{납부특례지방소득세}}')}</td>
      <td colspan="1" rowspan="1">${P('0')}</td>
    </tr>
    <tr>
      <td colspan="4" rowspan="1" style="${T2}">${P('75 차감징수세액(71-72-73-74)', 'left')}</td>
      <td colspan="1" rowspan="1" style="${T2}">${P(number('차감징수소득세'))}</td>
      <td colspan="1" rowspan="1" style="${T2}">${P(number('차감징수지방소득세'))}</td>
      <td colspan="1" rowspan="1" style="${T2}">${P('{{차감징수농특세}}')}</td>
    </tr>
    <tr>
      <td colspan="8" rowspan="1">${P('위의 원천징수액(근로소득)을 정히 영수(지급)합니다.', 'left')}</td>
    </tr>
    <tr>
      <td colspan="4" rowspan="1">${P('')}</td>
      <td colspan="4" rowspan="1">${P('년 &nbsp;&nbsp; 월 &nbsp;&nbsp; 일')}${P(date('작성일', '55%'))}</td>
    </tr>
    <tr>
      <td colspan="4" rowspan="1">${P('세무서장 <strong>귀하</strong>')}</td>
      <td colspan="4" rowspan="1">${P('징수(보고)의무자 &nbsp;&nbsp;&nbsp; (서명 또는 인)')}</td>
    </tr>
  </tbody>
</table>
`.trim()

export const WITHHOLDING_DATA = {
  거주지국: '대한민국',
  거주지국코드: 'KR',
  국적: '대한민국',
  국적코드: 'KR',
  법인명: '(주)대한테크',
  대표자: '김대한',
  사업자등록번호: '123-45-67890',
  법인주민등록번호: '110-81-12345',
  종사업장일련번호: '-',
  소재지: '서울특별시 은평구 통일로 123, 4층',
  급여합계: '48,000,000',
  상여합계: '6,000,000',
  급여계합계: '54,000,000',
  감면소득계: '0',
  결정세액농특세: '0',
  기납부종전사업자등록번호: '-',
  기납부종전소득세: '0',
  기납부종전지방소득세: '0',
  기납부주현농특세: '0',
  납부특례소득세: '0',
  납부특례지방소득세: '0',
  차감징수농특세: '0',
}

/** 폼 컴포넌트에 미리 채워 둘 값 (미리보기·작성 모드에서 바로 보입니다) */
export const WITHHOLDING_FIELD_DEFAULTS = {
  관리번호: '2025-0001',
  소득자보관용: true,
  발행자보관용: false,
  발행자보고용: false,
  거주구분: '거주자1',
  내외국인: '내국인1',
  외국인단일세율: '미해당2',
  파견근로자여부: '미해당2',
  종교관련종사자여부: '미해당2',
  세대주여부: '세대주1',
  연말정산구분: '계속근로1',
  사업자단위과세: '미해당2',
  소득자성명: '홍길동',
  소득자주민등록번호: '900101-1******',
  소득자주소: '서울특별시 은평구 수색로 100, 101동 1001호',
  근무처명: '(주)대한테크',
  근무처사업자등록번호: '123-45-67890',
  근무기간: '2025.1.1~12.31',
  급여: '48000000',
  상여: '6000000',
  인정상여: '0',
  급여계: '54000000',
  비과세소득계: '2400000',
  결정세액소득세: '1240000',
  결정세액지방소득세: '124000',
  기납부주현소득세: '1180000',
  기납부주현지방소득세: '118000',
  차감징수소득세: '60000',
  차감징수지방소득세: '6000',
  작성일: '2026-02-20',
}

export const WITHHOLDING_DATA_TEXT = JSON.stringify(WITHHOLDING_DATA, null, 2)
