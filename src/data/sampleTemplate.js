/**
 * 앱을 처음 열었을 때 A4 시트에 기본으로 들어가는 한국어 견적서 샘플입니다.
 * - 색상이 들어간 표 머리글, 1px/2px 테두리, 점선/실선 테두리
 * - {{변수}} 데이터 바인딩 예시
 */
export const SAMPLE_TEMPLATE_HTML = `
<h1 style="text-align: center">견 적 서</h1>
<p style="text-align: right"><span style="color: rgb(71, 85, 105)">견적번호 {{견적번호}} · 작성일 {{작성일}}</span></p>
<table>
  <tbody>
    <tr>
      <th colspan="2" rowspan="1" style="background-color: rgb(30, 58, 138); border: 1px solid rgb(30, 58, 138)"><p style="text-align: center"><span style="color: rgb(255, 255, 255)"><strong>공급자 정보</strong></span></p></th>
      <th colspan="2" rowspan="1" style="background-color: rgb(15, 118, 110); border: 1px solid rgb(15, 118, 110)"><p style="text-align: center"><span style="color: rgb(255, 255, 255)"><strong>고객 정보</strong></span></p></th>
    </tr>
    <tr>
      <th colspan="1" rowspan="1" style="background-color: rgb(239, 246, 255); border: 1px solid rgb(51, 65, 85)"><p>회사명</p></th>
      <td colspan="1" rowspan="1" style="border: 1px solid rgb(51, 65, 85)"><p>{{회사명}}</p></td>
      <th colspan="1" rowspan="1" style="background-color: rgb(204, 251, 241); border: 1px solid rgb(51, 65, 85)"><p>고객명</p></th>
      <td colspan="1" rowspan="1" style="border: 1px solid rgb(51, 65, 85)"><p>{{고객명}}</p></td>
    </tr>
    <tr>
      <th colspan="1" rowspan="1" style="background-color: rgb(239, 246, 255); border: 1px solid rgb(51, 65, 85)"><p>대표자</p></th>
      <td colspan="1" rowspan="1" style="border: 1px solid rgb(51, 65, 85)"><p>{{대표자}}</p></td>
      <th colspan="1" rowspan="1" style="background-color: rgb(204, 251, 241); border: 1px solid rgb(51, 65, 85)"><p>담당자</p></th>
      <td colspan="1" rowspan="1" style="border: 1px solid rgb(51, 65, 85)"><p>{{담당자}}</p></td>
    </tr>
    <tr>
      <th colspan="1" rowspan="1" style="background-color: rgb(239, 246, 255); border: 1px solid rgb(51, 65, 85)"><p>연락처</p></th>
      <td colspan="1" rowspan="1" style="border: 1px solid rgb(51, 65, 85)"><p>{{연락처}}</p></td>
      <th colspan="1" rowspan="1" style="background-color: rgb(204, 251, 241); border: 1px solid rgb(51, 65, 85)"><p>이메일</p></th>
      <td colspan="1" rowspan="1" style="border: 1px solid rgb(51, 65, 85)"><p>{{이메일}}</p></td>
    </tr>
    <tr>
      <th colspan="1" rowspan="1" style="background-color: rgb(239, 246, 255); border: 1px solid rgb(51, 65, 85)"><p>유효기간</p></th>
      <td colspan="1" rowspan="1" style="border: 1px solid rgb(51, 65, 85)"><p>{{유효기간}}</p></td>
      <th colspan="1" rowspan="1" style="background-color: rgb(204, 251, 241); border: 1px solid rgb(51, 65, 85)"><p>납기</p></th>
      <td colspan="1" rowspan="1" style="border: 1px solid rgb(51, 65, 85)"><p>계약금 입금 후 {{납기}}일 이내</p></td>
    </tr>
  </tbody>
</table>
<h2>견적 항목</h2>
<table>
  <tbody>
    <tr>
      <th colspan="1" rowspan="1" style="background-color: rgb(219, 234, 254); border: 2px solid rgb(30, 58, 138)"><p style="text-align: center"><strong>No</strong></p></th>
      <th colspan="1" rowspan="1" style="background-color: rgb(219, 234, 254); border: 2px solid rgb(30, 58, 138)"><p style="text-align: center"><strong>품목</strong></p></th>
      <th colspan="1" rowspan="1" style="background-color: rgb(219, 234, 254); border: 2px solid rgb(30, 58, 138)"><p style="text-align: center"><strong>규격 / 내용</strong></p></th>
      <th colspan="1" rowspan="1" style="background-color: rgb(219, 234, 254); border: 2px solid rgb(30, 58, 138)"><p style="text-align: center"><strong>수량</strong></p></th>
      <th colspan="1" rowspan="1" style="background-color: rgb(219, 234, 254); border: 2px solid rgb(30, 58, 138)"><p style="text-align: center"><strong>금액(원)</strong></p></th>
    </tr>
    <tr>
      <td colspan="1" rowspan="1" style="border: 1px solid rgb(51, 65, 85)"><p style="text-align: center">1</p></td>
      <td colspan="1" rowspan="1" style="border: 1px solid rgb(51, 65, 85)"><p>산업용 3D 프린터</p></td>
      <td colspan="1" rowspan="1" style="border: 1px solid rgb(51, 65, 85)"><p>400×400×400mm, 듀얼 압출</p></td>
      <td colspan="1" rowspan="1" style="border: 1px solid rgb(51, 65, 85)"><p style="text-align: right">1</p></td>
      <td colspan="1" rowspan="1" style="border: 1px solid rgb(51, 65, 85)"><p style="text-align: right">8,500,000</p></td>
    </tr>
    <tr>
      <td colspan="1" rowspan="1" style="border: 1px solid rgb(51, 65, 85)"><p style="text-align: center">2</p></td>
      <td colspan="1" rowspan="1" style="border: 1px solid rgb(51, 65, 85)"><p>필라멘트 세트</p></td>
      <td colspan="1" rowspan="1" style="border: 1px solid rgb(51, 65, 85)"><p>PLA 1kg × 20박스</p></td>
      <td colspan="1" rowspan="1" style="border: 1px solid rgb(51, 65, 85)"><p style="text-align: right">20</p></td>
      <td colspan="1" rowspan="1" style="border: 1px solid rgb(51, 65, 85)"><p style="text-align: right">1,200,000</p></td>
    </tr>
    <tr>
      <td colspan="1" rowspan="1" style="border: 1px solid rgb(51, 65, 85)"><p style="text-align: center">3</p></td>
      <td colspan="1" rowspan="1" style="border: 1px solid rgb(51, 65, 85)"><p>유지보수 (1년)</p></td>
      <td colspan="1" rowspan="1" style="border: 1px solid rgb(51, 65, 85)"><p>방문 정비 연 4회</p></td>
      <td colspan="1" rowspan="1" style="border: 1px solid rgb(51, 65, 85)"><p style="text-align: right">1</p></td>
      <td colspan="1" rowspan="1" style="border: 1px solid rgb(51, 65, 85)"><p style="text-align: right">950,000</p></td>
    </tr>
    <tr>
      <td colspan="4" rowspan="1" style="background-color: rgb(248, 250, 252); border: 1px solid rgb(51, 65, 85)"><p style="text-align: right"><strong>공급가액</strong></p></td>
      <td colspan="1" rowspan="1" style="background-color: rgb(248, 250, 252); border: 1px solid rgb(51, 65, 85)"><p style="text-align: right">{{공급가액}}</p></td>
    </tr>
    <tr>
      <td colspan="4" rowspan="1" style="background-color: rgb(248, 250, 252); border: 1px solid rgb(51, 65, 85)"><p style="text-align: right"><strong>부가세 (10%)</strong></p></td>
      <td colspan="1" rowspan="1" style="background-color: rgb(248, 250, 252); border: 1px solid rgb(51, 65, 85)"><p style="text-align: right">{{부가세}}</p></td>
    </tr>
    <tr>
      <td colspan="4" rowspan="1" style="background-color: rgb(30, 58, 138); border: 2px solid rgb(30, 58, 138)"><p style="text-align: right"><span style="color: rgb(255, 255, 255)"><strong>합계금액</strong></span></p></td>
      <td colspan="1" rowspan="1" style="background-color: rgb(30, 58, 138); border: 2px solid rgb(30, 58, 138)"><p style="text-align: right"><span style="color: rgb(255, 255, 255)"><strong>{{합계금액}}</strong></span></p></td>
    </tr>
  </tbody>
</table>
<h2>진행 현황</h2>
<table>
  <tbody>
    <tr>
      <th colspan="1" rowspan="1" style="background-color: rgb(220, 252, 231); border: 1px solid rgb(22, 163, 74)"><p style="text-align: center"><strong>구분</strong></p></th>
      <th colspan="1" rowspan="1" style="background-color: rgb(220, 252, 231); border: 1px solid rgb(22, 163, 74)"><p style="text-align: center"><strong>담당</strong></p></th>
      <th colspan="1" rowspan="1" style="background-color: rgb(220, 252, 231); border: 1px solid rgb(22, 163, 74)"><p style="text-align: center"><strong>상태</strong></p></th>
    </tr>
    <tr>
      <td colspan="1" rowspan="1" style="border: 1px solid rgb(22, 163, 74)"><p>견적 검토</p></td>
      <td colspan="1" rowspan="1" style="border: 1px solid rgb(22, 163, 74)"><p>{{담당자}}</p></td>
      <td colspan="1" rowspan="1" style="background-color: rgb(254, 243, 199); border: 1px dashed rgb(217, 119, 6)"><p style="text-align: center"><strong>{{진행상태}}</strong></p></td>
    </tr>
    <tr>
      <td colspan="1" rowspan="1" style="border: 1px dotted rgb(100, 116, 139)"><p>비고</p></td>
      <td colspan="2" rowspan="1" style="border: 1px dotted rgb(100, 116, 139)"><p>{{비고}}</p></td>
    </tr>
  </tbody>
</table>
<h2>비고 및 조건</h2>
<ul>
  <li><p>본 견적서의 유효기간은 {{유효기간}}까지입니다.</p></li>
  <li><p>결제 조건: {{결제조건}}</p></li>
  <li><p>납기: 계약금 입금 후 {{납기}}일 이내</p></li>
  <li><p>담당자: {{담당자}} ({{연락처}}, {{이메일}})</p></li>
</ul>
<p style="text-align: center"><span style="color: rgb(71, 85, 105)">위와 같이 견적합니다. — {{회사명}} 대표 {{대표자}}</span></p>
`.trim()

export const SAMPLE_DATA = {
  견적번호: 'Q-2026-0123',
  작성일: '2026-12-16',
  회사명: '(주)대한테크',
  고객명: '한빛물산(주)',
  대표자: '김대한',
  담당자: '이영업',
  연락처: '02-1234-5678',
  이메일: 'sales@daehantech.co.kr',
  유효기간: '2026-12-31',
  납기: '14',
  결제조건: '계약금 30% / 잔금 납품 후 30일',
  공급가액: '₩ 10,650,000',
  부가세: '₩ 1,065,000',
  합계금액: '₩ 11,715,000',
  진행상태: '검토 중',
  비고: '수량 변경 시 단가 재협의',
}

export const SAMPLE_DATA_TEXT = JSON.stringify(SAMPLE_DATA, null, 2)
