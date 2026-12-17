/**
 * 문서 요소 프리셋(제목과 본문 · 문서 정보 · 서명란 · 결재란)과 샘플 문서.
 * 모두 HTML 문자열이며, Tiptap 이 그대로 파싱합니다.
 * 입력 칸 이름은 문서 안에서 겹치지 않도록 makeName(접두사) 로 만듭니다.
 */

function signatureHtml(name, { width = '100%', height = '56px', label = '서명' } = {}) {
  return `<span class="pf-signature" data-pf-node="formSignature" data-pf-field="${name}" data-pf-label="${label}" style="width: ${width}; height: ${height}"><span class="pf-signature__box"></span><span class="pf-signature__label">${label}</span></span>`
}

export const PRESET_BUILDERS = {
  /** 제목 + 부제 + 본문 한 단락 */
  'title-body': () =>
    [
      '<h1>제목을 입력하세요</h1>',
      '<p>부제목이나 문서 번호를 입력하세요</p>',
      '<p>본문 내용을 여기에 작성합니다. 표를 넣거나 {{회사명}} 같은 인사잇 데이터 항목을 함께 쓸 수 있습니다.</p>',
      '<p></p>',
    ].join(''),

  /** 문서명 · 문서번호 · 작성일 · 담당 2열 정보 표 */
  'document-info': () =>
    [
      '<table><tbody>',
      '<tr><td><strong>문서명</strong></td><td>문서 이름</td><td><strong>문서번호</strong></td><td>{{발급번호}}</td></tr>',
      '<tr><td><strong>작성일</strong></td><td>{{발급일자}}</td><td><strong>담당</strong></td><td>{{부서}} {{성명}}</td></tr>',
      '</tbody></table>',
      '<p></p>',
    ].join(''),

  /** 서명 한 칸짜리 서명란 표 */
  'signature-block': ({ makeName }) =>
    [
      '<table><tbody>',
      `<tr><td style="width: 30%"><strong>서명</strong></td><td style="width: 70%">${signatureHtml(makeName('서명'), {
        width: '100%',
      })}</td></tr>`,
      '</tbody></table>',
      '<p></p>',
    ].join(''),

  /** 기안 · 검토 · 팀장 · 부서장 · 대표이사 5단 결재란 */
  'approval-block': ({ makeName }) =>
    [
      '<table><tbody>',
      '<tr><td><strong>기안</strong></td><td><strong>검토</strong></td><td><strong>팀장</strong></td><td><strong>부서장</strong></td><td><strong>대표이사</strong></td></tr>',
      `<tr><td>${signatureHtml(makeName('서명'), { height: '48px' })}</td><td>${signatureHtml(makeName('서명'), {
        height: '48px',
      })}</td><td>${signatureHtml(makeName('서명'), { height: '48px' })}</td><td>${signatureHtml(makeName('서명'), {
        height: '48px',
      })}</td><td>${signatureHtml(makeName('서명'), { height: '48px' })}</td></tr>`,
      '</tbody></table>',
      '<p></p>',
    ].join(''),
}

export const PRESET_LIST = [
  { id: 'title-body', label: '제목과 본문', description: '제목 · 부제 · 본문 한 단락' },
  { id: 'document-info', label: '문서 정보', description: '문서명 · 문서번호 · 작성일 · 담당' },
  { id: 'signature-block', label: '서명란', description: '서명 칸 한 줄' },
  { id: 'approval-block', label: '결재란', description: '기안 · 검토 · 팀장 · 부서장 · 대표이사' },
]

export function buildPreset(presetId, helpers = {}) {
  const build = PRESET_BUILDERS[presetId]
  if (!build) return ''
  const makeName = helpers.makeName || ((prefix) => `${prefix}1`)
  return build({ makeName })
}

/** 샘플 문서 — 종류가 다르면 왼쪽 목록에서 쓸 수 없습니다. */
export const SAMPLE_DOCS = [
  {
    id: 'sample-employment-certificate',
    label: '재직증명서',
    kind: 'certificate',
    description: '재직 사실을 증명하는 증명서',
    build: ({ makeName }) =>
      [
        '<h1>재 직 증 명 서</h1>',
        '<table><tbody>',
        '<tr><td style="width: 26%"><strong>성명</strong></td><td style="width: 24%">{{성명}}</td><td style="width: 26%"><strong>발급번호</strong></td><td style="width: 24%">{{발급번호}}</td></tr>',
        '<tr><td><strong>부서</strong></td><td>{{부서}}</td><td><strong>직위</strong></td><td>{{직위}}</td></tr>',
        '<tr><td><strong>입사일</strong></td><td>{{입사일}}</td><td><strong>회사명</strong></td><td>{{회사명}}</td></tr>',
        '</tbody></table>',
        '<p>위 사람은 위와 같이 당사에 재직하고 있음을 증명합니다.</p>',
        `<p style="text-align: center">{{발급일자}}</p>`,
        '<p style="text-align: center">주식회사 인사잇 대표이사 {{대표자}} (직인)</p>',
        signatureHtml(makeName('서명'), { width: '180px' }),
        '',
      ].join(''),
  },
  {
    id: 'sample-delegation',
    label: '위임장',
    kind: 'form',
    description: '업무를 다른 사람에게 위임하는 서식',
    build: ({ makeName }) =>
      [
        '<h1>위 임 장</h1>',
        '<table><tbody>',
        '<tr><td style="width: 26%"><strong>위임인</strong></td><td style="width: 24%">{{성명}}</td><td style="width: 26%"><strong>회사명</strong></td><td style="width: 24%">{{회사명}}</td></tr>',
        '<tr><td><strong>수임인</strong></td><td>수임인 이름</td><td><strong>연락처</strong></td><td>연락처</td></tr>',
        '</tbody></table>',
        '<p>위임인은 아래 업무를 수임인에게 위임합니다.</p>',
        '<p>1. 업무 내용: </p>',
        '<p>2. 위임 기간: {{발급일자}} 부터 </p>',
        `<p>${signatureHtml(makeName('서명'), { width: '180px' })}</p>`,
        '',
      ].join(''),
  },
  {
    id: 'sample-labor-contract',
    label: '표준 근로계약서',
    kind: 'contract',
    description: '근로기준법 기준 표준 근로계약서',
    build: ({ makeName }) =>
      [
        '<h1>표 준 근 로 계 약 서</h1>',
        '<p>{{회사명}}(이하 "회사")와 {{성명}}(이하 "근로자")는 다음과 같이 근로계약을 체결합니다.</p>',
        '<p><strong>1. 근무 장소</strong> {{회사주소}}</p>',
        '<p><strong>2. 업무 내용</strong> {{부서}} {{직위}} 업무</p>',
        '<p><strong>3. 근로 시작일</strong> {{입사일}}</p>',
        '<table><tbody>',
        `<tr><td style="width: 30%"><strong>회사</strong></td><td style="width: 70%">{{회사명}} 대표 {{대표자}} ${signatureHtml(
          makeName('서명'),
          { width: '140px', height: '48px' },
        )}</td></tr>`,
        `<tr><td><strong>근로자</strong></td><td>{{성명}} ${signatureHtml(makeName('서명'), {
          width: '140px',
          height: '48px',
        })}</td></tr>`,
        '</tbody></table>',
        '<p>{{발급일자}}</p>',
        '',
      ].join(''),
  },
]

export function buildSampleDoc(sampleId, helpers = {}) {
  const sample = SAMPLE_DOCS.find((item) => item.id === sampleId)
  if (!sample) return ''
  const makeName = helpers.makeName || ((prefix) => `${prefix}1`)
  return sample.build({ makeName })
}

/** 새 문서의 첫 화면 — 제목 + 안내 문단 */
export const BLANK_DOC_HTML =
  '<h1>새 문서</h1><p>왼쪽 요소 목록에서 입력 칸을 클릭해 배치하거나, 표·문서 요소를 넣어 양식을 만드세요.</p><p></p>'
