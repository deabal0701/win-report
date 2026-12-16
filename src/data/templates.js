/**
 * 앱에서 바로 전환할 수 있는 문서 템플릿 목록.
 * 새 템플릿을 추가하려면 여기에 한 항목만 추가하면 헤더의 템플릿 선택기에 자동으로 나타납니다.
 *
 * - html         : 편집기에 들어가는 본문 HTML (표 · {{변수}} · 폼 컴포넌트)
 * - data/dataText: {{변수}}에 연결되는 샘플 JSON
 * - fieldDefaults: 폼 컴포넌트에 미리 채워 둘 값
 * - cssClass     : 문서 전용 스타일 클래스 (style.css / exportCss.js 의 같은 이름 규칙)
 */
import { SAMPLE_TEMPLATE_HTML, SAMPLE_DATA, SAMPLE_DATA_TEXT } from './sampleTemplate'
import {
  WITHHOLDING_TEMPLATE_HTML,
  WITHHOLDING_DATA,
  WITHHOLDING_DATA_TEXT,
  WITHHOLDING_FIELD_DEFAULTS,
} from './withholdingTemplate'

export const TEMPLATES = [
  {
    id: 'quote',
    label: '견적서',
    description: '색상 표 머리글 · 항목/합계 · {{변수}} 바인딩 예시',
    cssClass: '',
    html: SAMPLE_TEMPLATE_HTML,
    data: SAMPLE_DATA,
    dataText: SAMPLE_DATA_TEXT,
    fieldDefaults: {},
  },
  {
    id: 'withholding',
    label: '근로소득 원천징수영수증 (1쪽)',
    description: '국세청 [별지 제24호서식(1)] 1쪽 · A4 한 장',
    cssClass: 'doc-withholding',
    html: WITHHOLDING_TEMPLATE_HTML,
    data: WITHHOLDING_DATA,
    dataText: WITHHOLDING_DATA_TEXT,
    fieldDefaults: WITHHOLDING_FIELD_DEFAULTS,
  },
]

export const DEFAULT_TEMPLATE_ID = 'quote'

export function getTemplate(id) {
  return TEMPLATES.find((template) => template.id === id) || TEMPLATES[0]
}
