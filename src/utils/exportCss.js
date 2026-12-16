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
/* 근로소득 원천징수영수증 (국세청 [별지 제24호서식(1)] 1쪽) — 화면과 같은 값 */
.doc-withholding { font-size: 7.6pt; line-height: 1.25; letter-spacing: -0.01em; color: #111827; }
.doc-withholding p { margin: 0; }
.doc-withholding h1 {
  margin: 0;
  padding: 0;
  border: none;
  font-size: 13pt;
  font-weight: 800;
  line-height: 1.3;
  letter-spacing: 0.02em;
}
.doc-withholding h1 + h1 { margin-top: 2px; }
.doc-withholding h3 { margin: 0; border: none; font-size: 6.6pt; font-weight: 700; line-height: 1.22; }
.doc-withholding table { margin: 0; border-collapse: collapse; table-layout: fixed; }
.doc-withholding th, .doc-withholding td {
  border: 1px solid #1f2937;
  padding: 1px 3px;
  font-size: 7.6pt;
  line-height: 1.25;
  vertical-align: middle;
  min-width: 0;
}
.doc-withholding th { background-color: #f1f5f9; }
.doc-withholding td p:empty::after { content: '\\00a0'; }
.doc-withholding table[data-variant='hdr'] { height: 141px; }
.doc-withholding table[data-variant='parties'] { height: 95px; }
.doc-withholding table[data-variant='income'] { height: 275px; }
.doc-withholding table[data-variant='nontax'] { height: 232px; }
.doc-withholding table[data-variant='tax'] { height: 169px; }
.doc-withholding table[data-variant='tax'] tr:nth-child(3) { height: 66px; }
.doc-withholding table[data-variant='footer'] {
  height: 66px;
  border-left: 1.5px solid #1f2937;
  border-right: 1.5px solid #1f2937;
  border-bottom: 1.5px solid #1f2937;
}
.doc-withholding table[data-variant='footer'] tr:nth-child(1) { height: 18px; }
.doc-withholding table[data-variant='footer'] tr:nth-child(2) { height: 18px; }
.doc-withholding table[data-variant='income'] td:last-child,
.doc-withholding table[data-variant='nontax'] td:last-child { overflow: hidden; white-space: nowrap; }
.doc-withholding table[data-variant='note'] td { border: none; padding: 0 0 2px; font-size: 7.2pt; }
.doc-withholding table[data-variant='hdr'] td { font-size: 6.4pt; }
.doc-withholding table[data-variant='hdr'] tr:first-child td:nth-child(1),
.doc-withholding table[data-variant='hdr'] tr:first-child td:nth-child(2) { font-size: 8pt; }
.doc-withholding table[data-variant='hdr'] tr:first-child td:nth-child(1) h3 { font-size: 7.4pt; }
.doc-withholding table[data-variant='hdr'] tr:first-child td:nth-child(2) p { font-size: 6.9pt; }
.doc-withholding table[data-variant='parties'] td { font-size: 7.6pt; padding: 0 3px; }
.doc-withholding table[data-variant='hdr'] .pf-control { height: 1.2em; }
.doc-withholding table[data-variant='parties'] .pf-control { height: 1.18em; }
.doc-withholding table[data-variant='income'] td,
.doc-withholding table[data-variant='nontax'] td,
.doc-withholding table[data-variant='tax'] td { font-size: 7.4pt; }
.doc-withholding table[data-variant='footer'] td { font-size: 8pt; }
.doc-withholding table[data-variant='footer'] p { line-height: 1.45; }
.doc-withholding table[data-variant='footer'] tr:nth-child(1) td:nth-child(2) p,
.doc-withholding table[data-variant='footer'] tr:nth-child(2) p { font-size: 7.6pt; }
.doc-withholding table[data-variant='footer'] tr:nth-child(3) p { font-size: 11pt; font-weight: 700; line-height: 1.3; }
.doc-withholding table[data-variant='hdr'] > tbody > tr:first-child > td { border-top-width: 1.5px; }
.doc-withholding table[data-variant='footer'] > tbody > tr:last-child > td { border-bottom-width: 1.5px; }
.doc-withholding .pf-control {
  border: none;
  border-bottom: 1px solid #94a3b8;
  border-radius: 0;
  padding: 0 2px;
  height: 1.55em;
  background: rgba(241, 245, 249, 0.75);
  font-size: inherit;
  line-height: 1.4;
  color: #0f172a;
  vertical-align: middle;
}
.doc-withholding .pf-select { padding: 0 1px; font-size: inherit; }
.doc-withholding .pf-checkbox { display: inline-flex; align-items: center; gap: 1px; margin: 0 2px; font-size: 6.9pt; }
.doc-withholding .pf-checkbox-input { width: 8px; height: 8px; margin: 0; accent-color: #111827; }
@media print {
  @page { size: A4; margin: 15mm; }
  html, body { background: #ffffff !important; }
  .report-page { width: auto; min-height: auto; margin: 0; padding: 0; box-shadow: none; }
  .report-content .pf-control { background: transparent !important; border-bottom-color: #334155; }
  .report-content .pf-select { appearance: none; -webkit-appearance: none; }
  .doc-withholding .pf-select { appearance: none; -webkit-appearance: none; }
  .doc-withholding .pf-control { background: transparent !important; border-bottom-color: #334155; }
  .doc-withholding .pf-date::-webkit-calendar-picker-indicator,
  .doc-withholding .pf-number::-webkit-inner-spin-button,
  .doc-withholding .pf-number::-webkit-outer-spin-button {
    display: none !important;
    -webkit-appearance: none;
    margin: 0;
  }
  .report-content .pf-control::placeholder { color: transparent; }
}
`
