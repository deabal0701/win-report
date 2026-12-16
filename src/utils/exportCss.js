/**
 * HTML 내보내기용 독립 실행 스타일.
 * 앱 화면의 .report-content 스타일과 같은 값으로 맞춰져 있습니다.
 */
export const EXPORT_CSS = `
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body {
  background: #e2e8f0;
  color: #111827;
  font-family: 'Pretendard', 'Noto Sans KR', 'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
.report-page {
  width: 210mm;
  min-height: 297mm;
  margin: 24px auto;
  padding: 15mm;
  background: #ffffff;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.18), 0 2px 6px rgba(15, 23, 42, 0.08);
}
.report-content {
  font-family: 'Pretendard', 'Noto Sans KR', 'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif;
  font-size: 10.5pt;
  line-height: 1.6;
  color: #111827;
  word-break: keep-all;
  overflow-wrap: anywhere;
}
.report-content h1 { font-size: 22pt; font-weight: 800; letter-spacing: -0.02em; margin: 0 0 10px; line-height: 1.25; }
.report-content h2 { font-size: 13.5pt; font-weight: 700; margin: 18px 0 8px; padding-bottom: 4px; border-bottom: 2px solid #1e3a8a; line-height: 1.35; }
.report-content h3 { font-size: 11.5pt; font-weight: 700; margin: 14px 0 6px; line-height: 1.4; }
.report-content p { margin: 0 0 6px; }
.report-content ul, .report-content ol { margin: 4px 0 8px; padding-left: 22px; }
.report-content li { margin: 2px 0; }
.report-content blockquote { margin: 8px 0; padding: 6px 12px; border-left: 3px solid #94a3b8; color: #334155; }
.report-content hr { border: none; border-top: 1px solid #cbd5e1; margin: 14px 0; }
.report-content a { color: #1d4ed8; }
.report-content table { border-collapse: collapse; width: 100%; table-layout: fixed; margin: 8px 0 12px; }
.report-content th, .report-content td { border: 1px solid #334155; padding: 6px 8px; vertical-align: middle; min-width: 28px; }
.report-content th { background-color: #eff6ff; font-weight: 700; }
.report-content .pf-control {
  font: inherit;
  color: #111827;
  line-height: 1.4;
  border: none;
  border-bottom: 1px solid #64748b;
  border-radius: 0;
  padding: 0 4px;
  background: rgba(241, 245, 249, 0.75);
  vertical-align: baseline;
}
.report-content .pf-control:focus { outline: 2px solid #2563eb; outline-offset: 1px; background: #ffffff; }
.report-content .pf-select { padding-right: 2px; }
.report-content .pf-checkbox { display: inline-flex; align-items: center; gap: 5px; vertical-align: baseline; }
.report-content .pf-checkbox-input { width: 1em; height: 1em; margin: 0; accent-color: #1d4ed8; }
@media print {
  @page { size: A4; margin: 15mm; }
  html, body { background: #ffffff !important; }
  .report-page { width: auto; min-height: auto; margin: 0; padding: 0; box-shadow: none; }
  .report-content .pf-control { background: transparent !important; border-bottom-color: #334155; }
  .report-content .pf-select { appearance: none; -webkit-appearance: none; }
  .report-content .pf-control::placeholder { color: transparent; }
}
`
