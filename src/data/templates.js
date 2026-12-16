/**
 * 앱에서 여는 문서 템플릿 목록.
 * 메인 화면(`/`)의 리포트 목록 카드와 편집기 헤더의 템플릿 선택기가 이 목록을 함께 씁니다.
 * 새 템플릿을 추가하려면 여기에 한 항목만 추가하면 됩니다.
 *
 * - id            : 주소의 `?template=<id>`
 * - label         : 문서 이름
 * - badge         : 목록 카드의 분류 배지 (비즈니스 / 국세청 서식 …)
 * - description   : 목록 카드의 한 줄 설명
 * - meta          : 목록 카드의 보조 정보 (용지·쪽수 등)
 * - html          : 편집기에 들어가는 본문 HTML (표 · {{변수}} · 폼 컴포넌트)
 * - data/dataText : {{변수}}에 연결되는 샘플 JSON
 * - fieldDefaults : 폼 컴포넌트에 미리 채워 둘 값
 * - cssClass      : 문서 전용 스타일 클래스 (style.css / exportCss.js 의 같은 이름 규칙)
 */
import { SAMPLE_TEMPLATE_HTML, SAMPLE_DATA, SAMPLE_DATA_TEXT } from './sampleTemplate'
import {
  WITHHOLDING_TEMPLATE_HTML,
  WITHHOLDING_DATA,
  WITHHOLDING_DATA_TEXT,
  WITHHOLDING_FIELD_DEFAULTS,
} from './withholdingTemplate'

export const BLANK_TEMPLATE_HTML = `
<h1 style="text-align: center">새 문서</h1>
<p>여기에 내용을 입력하세요. 왼쪽 팔레트의 입력 컴포넌트를 끌어다 놓으면 값이 들어갈 자리를 만들 수 있습니다.</p>
<p></p>
`.trim()

export const TEMPLATES = [
  {
    id: 'quote',
    label: '견적서',
    badge: '비즈니스',
    description: '색상 표 머리글 · 항목/합계 · {{변수}} 바인딩 예시',
    meta: 'A4 1쪽 · 변수 16개',
    cssClass: '',
    html: SAMPLE_TEMPLATE_HTML,
    data: SAMPLE_DATA,
    dataText: SAMPLE_DATA_TEXT,
    fieldDefaults: {},
  },
  {
    id: 'withholding',
    label: '근로소득 원천징수영수증 (1쪽)',
    badge: '국세청 서식',
    description: '국세청 [별지 제24호서식(1)] 1쪽 — 표제부 · Ⅰ 근무처별 소득명세 · Ⅱ 비과세 및 감면소득 · Ⅲ 세액명세',
    meta: 'A4 1쪽 · 항목 번호대로 매핑된 값 칸 54개',
    cssClass: 'doc-withholding',
    html: WITHHOLDING_TEMPLATE_HTML,
    data: WITHHOLDING_DATA,
    dataText: WITHHOLDING_DATA_TEXT,
    fieldDefaults: WITHHOLDING_FIELD_DEFAULTS,
  },
  {
    id: 'blank',
    label: '새 빈 문서',
    badge: '빈 문서',
    description: '서식 없이 A4 한 장에서 시작합니다.',
    meta: 'A4 1쪽',
    cssClass: '',
    html: BLANK_TEMPLATE_HTML,
    data: {},
    dataText: '{}',
    fieldDefaults: {},
  },
]

export const DEFAULT_TEMPLATE_ID = 'quote'

export function getTemplate(id) {
  return TEMPLATES.find((template) => template.id === id) || null
}
