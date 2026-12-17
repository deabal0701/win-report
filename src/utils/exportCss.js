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
  position: relative;
  z-index: 0;
  --doc-inset: 15mm;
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
/* 문서 양식 입력 칸 6종 — 화면(DocEditorModal)과 같은 값 */
.report-content .pf-signature { display: inline-flex; align-items: center; gap: 6px; padding: 2px 6px; border: 1px dashed #94a3b8; border-radius: 2px; vertical-align: middle; background: rgba(241, 245, 249, 0.5); box-sizing: border-box; }
.report-content .pf-signature__box { flex: 1; display: flex; align-items: center; justify-content: center; height: 100%; min-height: 1.4em; overflow: hidden; }
.report-content .pf-signature__img { max-width: 100%; max-height: 100%; object-fit: contain; }
.report-content .pf-signature__label { color: #64748b; font-size: 0.85em; white-space: nowrap; }
.report-content .pf-radio-group { display: inline-flex; gap: 8px; vertical-align: middle; }
.report-content .pf-radio-group[data-pf-direction='vertical'] { flex-direction: column; gap: 2px; }
.report-content .pf-radio { display: inline-flex; align-items: center; gap: 3px; }
.report-content .pf-radio__input { width: 1em; height: 1em; margin: 0; accent-color: #1d4ed8; }
.report-content .pf-textarea { display: inline-block; min-height: 2.4em; padding: 2px 4px; border: none; border-bottom: 1px solid #64748b; background: rgba(241, 245, 249, 0.75); font: inherit; color: #111827; vertical-align: top; resize: vertical; }
.report-content .pf-attachment { display: inline-flex; align-items: center; gap: 6px; padding: 2px 6px; border: 1px dashed #64748b; border-radius: 3px; vertical-align: middle; }
.report-content .pf-attachment__input { display: none; }
.report-content .pf-attachment__button { padding: 0 6px; border-radius: 2px; background: #e2e8f0; font-size: 0.9em; font-weight: 600; }
.report-content .pf-attachment__name { color: #475569; font-size: 0.9em; }
.report-content .pf-fixed { display: inline; }
.report-content .doc-divider { border: none; border-top: 1px solid #94a3b8; margin: 10px 0; }
.report-content .doc-page-break { break-after: page; height: 0; border: 0; margin: 0; }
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
/* 퇴직소득 원천징수영수증 (국세청 [별지 제24호서식(2)] <개정 2026. 5. 22.> 앞쪽) — 화면과 같은 값 */
.doc-retirement { font-size: 7pt; line-height: 1.2; letter-spacing: -0.02em; color: #111827; }
.doc-retirement p { margin: 0; }
.doc-retirement h1 { margin: 0; padding: 0; border: none; font-size: 13pt; font-weight: 800; line-height: 1.25; letter-spacing: 0.01em; }
.doc-retirement h3 { margin: 0; border: none; font-size: 6.4pt; font-weight: 700; line-height: 1.16; letter-spacing: -0.03em; }
.doc-retirement table { width: 644px; margin: 0 auto; border-collapse: collapse; table-layout: fixed; }
.doc-retirement td { border: 1px solid #1f2937; padding: 0 2px; font-size: inherit; line-height: 1.2; vertical-align: middle; min-width: 0; overflow: hidden; }
.doc-retirement .pf-control,
.doc-retirement .pf-select { min-width: 0; max-width: 100%; }
.doc-retirement td p:empty::after { content: '\\00a0'; }
.doc-retirement table[data-variant='note'] td { border: none; padding: 0 0 1px; font-size: 7pt; }
.doc-retirement table[data-variant='hdr'] td { font-size: 6.5pt; }
.doc-retirement table[data-variant='hdr'] td:nth-child(2) p { font-size: 6.8pt; margin-top: 2px; }
.doc-retirement table[data-variant='parties'] td { font-size: 6.9pt; }
.doc-retirement table[data-variant='pay'] td { font-size: 6.9pt; }
.doc-retirement table[data-variant='tenure'] td { font-size: 5.9pt; padding: 0 1px; }
.doc-retirement table[data-variant='base'] td,
.doc-retirement table[data-variant='taxcal'] td { font-size: 6.6pt; }
.doc-retirement table[data-variant='defer'] td { font-size: 5.4pt; padding: 0 1px; line-height: 1.15; }
.doc-retirement table[data-variant='payment'] td { font-size: 6.4pt; padding: 0 1px; }
.doc-retirement table[data-variant='footer'] {
  border-left: 1.5px solid #1f2937;
  border-right: 1.5px solid #1f2937;
  border-bottom: 1.5px solid #1f2937;
}
.doc-retirement table[data-variant='footer'] td { font-size: 8pt; }
.doc-retirement table[data-variant='footer'] tr:nth-child(2) td { font-size: 8pt; }
.doc-retirement table[data-variant='footer'] tr:nth-child(3) td,
.doc-retirement table[data-variant='footer'] tr:nth-child(4) td { font-size: 11pt; font-weight: 700; }
.doc-retirement table[data-variant='footer'] tr:nth-child(3) td:last-child { font-size: 7pt; font-weight: 400; }
.doc-retirement table[data-variant='footer'] tr:nth-child(4) td:last-child { font-size: 9pt; text-align: right; }
.doc-retirement table[data-variant='footer'] tr:nth-child(5) td:last-child { font-size: 5.6pt; font-weight: 400; vertical-align: bottom; }
.doc-retirement .pf-control {
  border: none;
  border-bottom: 1px solid #94a3b8;
  border-radius: 0;
  padding: 0 1px;
  height: 1.35em;
  background: rgba(241, 245, 249, 0.75);
  font-size: inherit;
  line-height: 1.2;
  color: #0f172a;
  vertical-align: middle;
}
.doc-retirement .pf-select { padding: 0; font-size: inherit; }
.doc-retirement .pf-checkbox { display: inline-flex; align-items: center; gap: 1px; margin: 0 1px; font-size: inherit; vertical-align: middle; }
.doc-retirement [data-pf-field='부표작성여부'] .pf-checkbox-label { display: none; }
.doc-retirement .pf-checkbox-input { width: 7px; height: 7px; margin: 0; accent-color: #111827; }
.doc-retirement table[data-variant='note'] tr { height: 15px; }
.doc-retirement table[data-variant='hdr'] tr:nth-child(1),
.doc-retirement table[data-variant='hdr'] tr:nth-child(2),
.doc-retirement table[data-variant='hdr'] tr:nth-child(3),
.doc-retirement table[data-variant='hdr'] tr:nth-child(4) { height: 17px; }
.doc-retirement table[data-variant='hdr'] tr:nth-child(5) { height: 15px; }
.doc-retirement table[data-variant='parties'] tr:nth-child(1),
.doc-retirement table[data-variant='parties'] tr:nth-child(2) { height: 22px; }
.doc-retirement table[data-variant='parties'] tr:nth-child(3) { height: 19px; }
.doc-retirement table[data-variant='parties'] tr:nth-child(4) { height: 18px; }
.doc-retirement table[data-variant='parties'] tr:nth-child(5) { height: 29px; }
.doc-retirement table[data-variant='parties'] tr:nth-child(6) { height: 26px; }
.doc-retirement table[data-variant='pay'] tr:nth-child(1) { height: 16px; }
.doc-retirement table[data-variant='pay'] tr:nth-child(2),
.doc-retirement table[data-variant='pay'] tr:nth-child(3),
.doc-retirement table[data-variant='pay'] tr:nth-child(4),
.doc-retirement table[data-variant='pay'] tr:nth-child(5),
.doc-retirement table[data-variant='pay'] tr:nth-child(6) { height: 18px; }
.doc-retirement table[data-variant='pay'] tr:nth-child(7) { height: 22px; }
.doc-retirement table[data-variant='tenure'] tr { height: 18px; }
.doc-retirement table[data-variant='base'] tr:nth-child(1) { height: 16px; }
.doc-retirement table[data-variant='base'] tr:nth-child(2),
.doc-retirement table[data-variant='base'] tr:nth-child(3) { height: 19px; }
.doc-retirement table[data-variant='base'] tr:nth-child(4),
.doc-retirement table[data-variant='base'] tr:nth-child(5),
.doc-retirement table[data-variant='base'] tr:nth-child(6) { height: 22px; }
.doc-retirement table[data-variant='taxcal'] tr:nth-child(1),
.doc-retirement table[data-variant='taxcal'] tr:nth-child(2),
.doc-retirement table[data-variant='taxcal'] tr:nth-child(3),
.doc-retirement table[data-variant='taxcal'] tr:nth-child(4),
.doc-retirement table[data-variant='taxcal'] tr:nth-child(5) { height: 16px; }
.doc-retirement table[data-variant='taxcal'] tr:nth-child(6) { height: 18px; }
.doc-retirement table[data-variant='defer'] tr { height: 23px; }
.doc-retirement table[data-variant='payment'] tr:nth-child(1),
.doc-retirement table[data-variant='payment'] tr:nth-child(2),
.doc-retirement table[data-variant='payment'] tr:nth-child(3),
.doc-retirement table[data-variant='payment'] tr:nth-child(4) { height: 23px; }
.doc-retirement table[data-variant='payment'] tr:nth-child(5) { height: 36px; }
.doc-retirement table[data-variant='footer'] tr:nth-child(1),
.doc-retirement table[data-variant='footer'] tr:nth-child(2),
.doc-retirement table[data-variant='footer'] tr:nth-child(3) { height: 19px; }
.doc-retirement table[data-variant='footer'] tr:nth-child(4) { height: 23px; }
.doc-retirement table[data-variant='footer'] tr:nth-child(5) { height: 10px; }
/* 거주자의 사업소득 원천징수영수증 (국세청 [별지 제23호서식(2)] <개정 2026. 3. 20.>) — 화면과 같은 값 */
.doc-business { font-size: 7pt; line-height: 1.2; letter-spacing: -0.02em; color: #111827; }
.doc-business p { margin: 0; }
.doc-business h1 { margin: 0; padding: 0; border: none; font-size: 11pt; font-weight: 800; line-height: 1.3; letter-spacing: 0.02em; }
.doc-business h3 { margin: 0; border: none; font-size: 6.5pt; font-weight: 700; line-height: 1.18; letter-spacing: -0.03em; }
.doc-business table { width: 644px; margin: 0 auto; border-collapse: collapse; table-layout: fixed; }
.doc-business td { border: 1px solid #1f2937; padding: 0 2px; font-size: inherit; line-height: 1.2; vertical-align: middle; min-width: 0; overflow: hidden; }
.doc-business .pf-control, .doc-business .pf-select { min-width: 0; max-width: 100%; }
.doc-business td p:empty::after { content: '\\00a0'; }
.doc-business table[data-variant='note'] td { border: none; padding: 0 0 1px; font-size: 7pt; }
.doc-business table[data-variant='hdr'] { height: 128px; margin-top: 2px; border: 1px solid #1f2937; }
.doc-business table[data-variant='hdr'] td { font-size: 6.6pt; padding: 0 1px; }
.doc-business table[data-variant='hdr'] h1 { margin: 0; padding: 0; border: none; font-size: 11.5pt; font-weight: 800; line-height: 1.35; letter-spacing: 0.01em; }
.doc-business table[data-variant='hdr'] tr:nth-child(1) td:nth-child(2) p { margin-top: 2px; font-size: 7.2pt; }
.doc-business table[data-variant='hdr'] td[data-cell-border='none'] { border: none; }
.doc-business table[data-variant='hdr'] tr:nth-child(1) { height: 30px; }
.doc-business table[data-variant='hdr'] tr:nth-child(2) { height: 17px; }
.doc-business table[data-variant='hdr'] tr:nth-child(3) { height: 17px; }
.doc-business table[data-variant='hdr'] tr:nth-child(4) { height: 17px; }
.doc-business table[data-variant='hdr'] tr:nth-child(5) { height: 17px; }
.doc-business table[data-variant='hdr'] tr:nth-child(6) { height: 30px; }
.doc-business table[data-variant='parties'] td { font-size: 6.8pt; padding: 0 2px; }
.doc-business table[data-variant='parties'] tr:nth-child(1) { height: 26px; }
.doc-business table[data-variant='parties'] tr:nth-child(2) { height: 60px; }
.doc-business table[data-variant='parties'] tr:nth-child(3) { height: 20px; }
.doc-business table[data-variant='parties'] tr:nth-child(4) { height: 20px; }
.doc-business table[data-variant='parties'] tr:nth-child(5) { height: 20px; }
.doc-business table[data-variant='parties'] tr:nth-child(6) { height: 20px; }
.doc-business table[data-variant='parties'] .pf-control { height: 1.25em; }
.doc-business table[data-variant='industry'] { height: 33px; }
.doc-business table[data-variant='industry'] td { font-size: 6.6pt; }
.doc-business table[data-variant='ledger'] td { padding: 0 1px; font-size: 6.4pt; }
.doc-business table[data-variant='ledger'] tr:nth-child(1) { height: 42px; }
.doc-business table[data-variant='ledger'] tr:nth-child(2) { height: 39px; }
.doc-business table[data-variant='ledger'] tr:nth-child(n + 3) { height: 25px; }
.doc-business table[data-variant='ledger'] tr:nth-child(1) td,
.doc-business table[data-variant='ledger'] tr:nth-child(2) td { line-height: 1.5; }
.doc-business table[data-variant='ledger'] .pf-control { height: 1.55em; border-bottom: none; background: transparent; }
.doc-business table[data-variant='footer'] { border-left: 1.5px solid #1f2937; border-right: 1.5px solid #1f2937; border-bottom: 1.5px solid #1f2937; border-top: none; }
.doc-business table[data-variant='footer'] td { border: none; padding: 0 2px; font-size: 7.6pt; }
.doc-business table[data-variant='footer'] tr:nth-child(1) { height: 22px; }
.doc-business table[data-variant='footer'] tr:nth-child(2) { height: 26px; }
.doc-business table[data-variant='footer'] tr:nth-child(3) { height: 32px; }
.doc-business table[data-variant='footer'] tr:nth-child(4) { height: 33px; }
.doc-business table[data-variant='footer'] tr:nth-child(3) td:nth-child(2) { padding-left: 26px; font-size: 7.4pt; }
.doc-business table[data-variant='footer'] tr:nth-child(3) td:nth-child(3) { font-size: 7pt; }
.doc-business table[data-variant='footer'] tr:nth-child(4) td { font-size: 10.5pt; }
.doc-business table[data-variant='spec'] { margin-top: 22px; }
.doc-business table[data-variant='spec'] td { border: none; padding: 0; font-size: 5.6pt; color: #334155; }
.doc-business table[data-variant='parties'] tr:first-child td,
.doc-business table[data-variant='industry'] tr:first-child td,
.doc-business table[data-variant='ledger'] tr:first-child td { border-top: none; }
.doc-business .pf-control {
  border: none;
  border-bottom: 1px solid #94a3b8;
  border-radius: 0;
  padding: 0 1px;
  height: 1.35em;
  background: rgba(241, 245, 249, 0.75);
  font-size: inherit;
  line-height: 1.2;
  color: #0f172a;
  vertical-align: middle;
}
.doc-business td[style*='203, 213, 225'] .pf-control { background: rgba(226, 232, 240, 0.55); }
.doc-business .pf-control::placeholder { color: transparent; }
.doc-business .pf-select { padding: 0; font-size: inherit; }
.doc-business .pf-checkbox { display: inline-flex; align-items: center; gap: 1px; margin: 0 1px; font-size: inherit; vertical-align: middle; }
.doc-business .pf-checkbox-input { width: 7px; height: 7px; margin: 0; accent-color: #111827; }
.doc-business table[data-variant='hdr'] .pf-checkbox-input { width: 8px; height: 8px; }
/* 거주자의 기타소득 원천징수영수증 (국세청 [별지 제23호서식(4)] <개정 2026. 3. 20.>) — 화면과 같은 값 */
.doc-other { font-size: 7pt; line-height: 1.2; letter-spacing: -0.02em; color: #111827; }
.doc-other p { margin: 0; }
.doc-other h1 { margin: 0; padding: 0; border: none; font-size: 11.5pt; font-weight: 800; line-height: 1.3; letter-spacing: 0.01em; }
.doc-other table { width: 644px; margin: 0 auto; border-collapse: collapse; table-layout: fixed; }
.doc-other td { border: 1px solid #1f2937; padding: 0 2px; font-size: inherit; line-height: 1.2; vertical-align: middle; min-width: 0; overflow: hidden; }
.doc-other .pf-control, .doc-other .pf-select { min-width: 0; max-width: 100%; }
.doc-other td p:empty::after { content: '\\00a0'; }
.doc-other table[data-variant='note'] td { border: none; border-bottom: 1px solid #1f2937; padding: 0 0 2px; font-size: 7pt; }
.doc-other table[data-variant='hdr'] { margin-top: 4px; }
.doc-other table[data-variant='hdr'] td { font-size: 6.2pt; padding: 0 1px; }
.doc-other table[data-variant='hdr'] td[data-cell-border='none'] { border: none; }
.doc-other table[data-variant='hdr'] tr:nth-child(1) td:nth-child(2) p { margin-top: 2px; font-size: 7.2pt; }
.doc-other table[data-variant='hdr'] tr:nth-child(1) { height: 17px; }
.doc-other table[data-variant='hdr'] tr:nth-child(2) { height: 12px; }
.doc-other table[data-variant='hdr'] tr:nth-child(3) { height: 13px; }
.doc-other table[data-variant='hdr'] tr:nth-child(4) { height: 17px; }
.doc-other table[data-variant='hdr'] tr:nth-child(5) { height: 12px; }
.doc-other table[data-variant='hdr'] tr:nth-child(6) { height: 17px; }
.doc-other table[data-variant='hdr'] .pf-control { height: 1.1em; font-size: 6pt; border-bottom: none; background: transparent; }
.doc-other table[data-variant='parties'] td { font-size: 6.8pt; padding: 0 2px; }
.doc-other table[data-variant='parties'] tr:nth-child(1) { height: 29px; }
.doc-other table[data-variant='parties'] tr:nth-child(2) { height: 29px; }
.doc-other table[data-variant='parties'] tr:nth-child(3) { height: 29px; }
.doc-other table[data-variant='parties'] tr:nth-child(4) { height: 27px; }
.doc-other table[data-variant='parties'] .pf-control { height: 1.25em; }
.doc-other table[data-variant='codes'] { margin-top: 4px; }
.doc-other table[data-variant='codes'] tr:nth-child(1) { height: 96px; }
.doc-other table[data-variant='codes'] td { padding: 0 4px; font-size: 7.2pt; }
.doc-other table[data-variant='codes'] td:first-child { font-size: 7.6pt; padding: 0 2px; }
.doc-other table[data-variant='codes'] td:first-child p + p { margin-top: 3px; font-size: 6.4pt; }
.doc-other table[data-variant='codes'] td:last-child p { line-height: 1.45; }
.doc-other table[data-variant='codes'] td:last-child p + p { margin-top: 1px; }
.doc-other table[data-variant='ledger'] { margin-top: 4px; }
.doc-other table[data-variant='ledger'] td { padding: 0 1px; font-size: 6.2pt; }
.doc-other table[data-variant='ledger'] tr:nth-child(1) { height: 38px; }
.doc-other table[data-variant='ledger'] tr:nth-child(2) { height: 24px; }
.doc-other table[data-variant='ledger'] tr:nth-child(n + 3) { height: 20px; }
.doc-other table[data-variant='ledger'] tr:nth-child(1) td,
.doc-other table[data-variant='ledger'] tr:nth-child(2) td { line-height: 1.35; }
.doc-other table[data-variant='ledger'] .pf-control { height: 1.5em; border-bottom: none; background: transparent; font-size: 5.6pt; letter-spacing: -0.02em; }
.doc-other .pf-number { appearance: textfield; -moz-appearance: textfield; }
.doc-other .pf-number::-webkit-inner-spin-button,
.doc-other .pf-number::-webkit-outer-spin-button,
.doc-other .pf-date::-webkit-calendar-picker-indicator { -webkit-appearance: none; appearance: none; display: none; margin: 0; }
.doc-other table[data-variant='hdr'] p { line-height: 1.15; }
.doc-other .pf-checkbox { gap: 2px; }
.doc-other table[data-variant='hdr'] .pf-checkbox-input { width: 7px; height: 7px; }
.doc-other table[data-variant='footer'] { border-bottom: 2px solid #1f2937; }
.doc-other table[data-variant='footer'] td { border: none; padding: 0 2px; font-size: 7.4pt; }
.doc-other table[data-variant='footer'] tr:nth-child(1) { height: 18px; }
.doc-other table[data-variant='footer'] tr:nth-child(2) { height: 22px; }
.doc-other table[data-variant='footer'] tr:nth-child(3) { height: 18px; }
.doc-other table[data-variant='footer'] tr:nth-child(4) { height: 20px; }
.doc-other table[data-variant='footer'] tr:nth-child(1) td { padding-left: 26px; }
.doc-other table[data-variant='footer'] tr:nth-child(3) td:nth-child(2) { padding-left: 100px; }
.doc-other table[data-variant='footer'] tr:nth-child(4) td { padding-left: 104px; }
.doc-other table[data-variant='guide'] { margin-top: 16px; }
.doc-other table[data-variant='guide'] td { border: none; padding: 0; font-size: 6.6pt; }
.doc-other table[data-variant='guide'] tr:nth-child(1) td { border-bottom: 1px solid #64748b; background-color: rgb(187, 187, 187); padding: 1px 0; font-size: 8pt; }
.doc-other table[data-variant='guide'] tr:nth-child(2) td { padding: 4px 2px 0; line-height: 1.55; }
.doc-other table[data-variant='spec'] { margin-top: 10px; border-top: 1px solid #94a3b8; }
.doc-other table[data-variant='spec'] td { border: none; padding: 3px 0 0; font-size: 5.6pt; color: #334155; }
.doc-other table[data-variant='parties'] tr:first-child td,
.doc-other table[data-variant='codes'] tr:first-child td,
.doc-other table[data-variant='ledger'] tr:first-child td { border-top: none; }
.doc-other .pf-control {
  border: none;
  border-bottom: 1px solid #94a3b8;
  border-radius: 0;
  padding: 0 1px;
  height: 1.35em;
  background: rgba(241, 245, 249, 0.75);
  font-size: inherit;
  line-height: 1.2;
  color: #0f172a;
  vertical-align: middle;
}
.doc-other .pf-control::placeholder { color: transparent; }
.doc-other .pf-select { padding: 0; font-size: inherit; }
.doc-other .pf-checkbox { display: inline-flex; align-items: center; gap: 1px; margin: 0 1px; font-size: inherit; vertical-align: middle; }
.doc-other .pf-checkbox-input { width: 7px; height: 7px; margin: 0; accent-color: #111827; }
/* 이자·배당소득 원천징수영수증 (국세청 [별지 제23호서식(1)] <개정 2026. 5. 22.>) — 화면과 같은 값 */
.doc-interest { font-size: 7pt; line-height: 1.2; letter-spacing: -0.02em; color: #111827; }
.doc-interest p { margin: 0; }
.doc-interest h1 { margin: 0; padding: 0; border: none; font-size: 12.5pt; font-weight: 800; line-height: 1.25; letter-spacing: 0.01em; }
.doc-interest table { width: 644px; margin: 0 auto; border-collapse: collapse; table-layout: fixed; }
.doc-interest td { border: 1px solid #1f2937; padding: 0 2px; font-size: inherit; line-height: 1.2; vertical-align: middle; min-width: 0; overflow: hidden; }
.doc-interest .pf-control, .doc-interest .pf-select { min-width: 0; max-width: 100%; }
.doc-interest td p:empty::after { content: '\\00a0'; }
.doc-interest table[data-variant='note'] td { border: none; padding: 0 1px; }
.doc-interest table[data-variant='note'] tr:nth-child(1) { height: 13px; }
.doc-interest table[data-variant='note'] tr:nth-child(1) td { font-size: 7pt; }
.doc-interest table[data-variant='note'] tr:nth-child(2) { height: 55px; }
.doc-interest table[data-variant='note'] tr:nth-child(2) td:first-child { padding-left: 30px; padding-right: 30px; }
.doc-interest table[data-variant='note'] tr:nth-child(2) td:last-child { padding-left: 12px; font-size: 7.6pt; line-height: 1.5; }
.doc-interest table[data-variant='note'] tr:nth-child(3) { height: 12px; }
.doc-interest table[data-variant='note'] tr:nth-child(3) td { font-size: 6.6pt; padding-bottom: 1px; }
.doc-interest table[data-variant='receipt'] td { height: 21px; font-size: 6.8pt; padding: 0 3px; background-color: rgb(186, 186, 186); }
.doc-interest table[data-variant='parties'] td { font-size: 6.6pt; padding: 0 2px; }
.doc-interest table[data-variant='parties'] tr:nth-child(1) { height: 40px; }
.doc-interest table[data-variant='parties'] tr:nth-child(2) { height: 40px; }
.doc-interest table[data-variant='parties'] tr:nth-child(3) { height: 6px; }
.doc-interest table[data-variant='parties'] tr:nth-child(4) { height: 40px; }
.doc-interest table[data-variant='parties'] tr:nth-child(5) { height: 58px; }
.doc-interest table[data-variant='parties'] .pf-control { height: 1.25em; font-size: 5.2pt; }
.doc-interest table[data-variant='parties'] .pf-checkbox { font-size: 5pt; }
.doc-interest table[data-variant='sect'] tr:nth-child(1) { height: 6px; }
.doc-interest table[data-variant='sect'] tr:nth-child(2) { height: 16px; }
.doc-interest table[data-variant='sect'] tr:nth-child(2) td { border-top: 1px solid #1f2937; border-bottom: 1px solid #1f2937; border-left: none; border-right: none; font-size: 8.4pt; letter-spacing: 0.02em; }
.doc-interest table[data-variant='ledger'] td { padding: 0 1px; font-size: 6pt; }
.doc-interest table[data-variant='ledger'] tr:nth-child(1) { height: 30px; }
.doc-interest table[data-variant='ledger'] tr:nth-child(2) { height: 53px; }
.doc-interest table[data-variant='ledger'] tr:nth-child(n + 3) { height: 22px; }
.doc-interest table[data-variant='ledger'] tr:nth-child(1) td,
.doc-interest table[data-variant='ledger'] tr:nth-child(2) td { line-height: 1.25; padding: 0; font-size: 5.8pt; }
.doc-interest table[data-variant='ledger'] .pf-control { height: 1.5em; border-bottom: none; background: transparent; font-size: 5.4pt; letter-spacing: -0.03em; }
.doc-interest .pf-number { appearance: textfield; -moz-appearance: textfield; }
.doc-interest .pf-number::-webkit-inner-spin-button,
.doc-interest .pf-number::-webkit-outer-spin-button,
.doc-interest .pf-date::-webkit-calendar-picker-indicator { -webkit-appearance: none; appearance: none; display: none; margin: 0; }
.doc-interest table[data-variant='footer'] { border-left: 1px solid #1f2937; border-right: 1px solid #1f2937; border-bottom: 2px solid #1f2937; }
.doc-interest table[data-variant='footer'] td { border: none; padding: 0 2px; font-size: 7.8pt; }
.doc-interest table[data-variant='footer'] tr:nth-child(1) { height: 16px; }
.doc-interest table[data-variant='footer'] tr:nth-child(2) { height: 20px; }
.doc-interest table[data-variant='footer'] tr:nth-child(3) { height: 32px; }
.doc-interest table[data-variant='footer'] tr:nth-child(4) { height: 33px; }
.doc-interest table[data-variant='footer'] tr:nth-child(1) td { padding-left: 27px; }
.doc-interest table[data-variant='footer'] tr:nth-child(2) td { padding-right: 14px; }
.doc-interest table[data-variant='footer'] tr:nth-child(3) td:nth-child(3) { padding-right: 12px; color: #475569; font-size: 7pt; }
.doc-interest table[data-variant='footer'] tr:nth-child(4) td { padding-left: 88px; }
.doc-interest table[data-variant='footer'] tr:nth-child(4) strong { font-size: 11pt; font-weight: 700; letter-spacing: 0.08em; }
.doc-interest table[data-variant='caution'] { margin-top: 10px; }
.doc-interest table[data-variant='caution'] td { border: none; padding: 0; font-size: 6.2pt; }
.doc-interest table[data-variant='caution'] tr:nth-child(1) td { border-bottom: 1px solid #64748b; background-color: rgb(187, 187, 187); padding: 1px 0; font-size: 8pt; }
.doc-interest table[data-variant='caution'] tr:nth-child(2) td { padding: 4px 2px 5px; line-height: 1.6; border-bottom: 1px solid #1f2937; }
.doc-interest table[data-variant='spec'] td { border: none; padding: 4px 0 0; font-size: 5.6pt; color: #334155; }
.doc-interest table[data-variant='parties'] tr:nth-child(3) td { border: none; }
.doc-interest .pf-control {
  border: none;
  border-bottom: 1px solid #94a3b8;
  border-radius: 0;
  padding: 0 1px;
  height: 1.35em;
  background: rgba(241, 245, 249, 0.75);
  font-size: inherit;
  line-height: 1.2;
  color: #0f172a;
  vertical-align: middle;
}
.doc-interest .pf-control::placeholder { color: transparent; }
.doc-interest .pf-select { padding: 0; font-size: inherit; }
.doc-interest .pf-checkbox { display: inline-flex; align-items: center; gap: 1px; margin: 0 1px; font-size: inherit; vertical-align: middle; }
.doc-interest .pf-checkbox-input { width: 7px; height: 7px; margin: 0; accent-color: #111827; }
.doc-interest table[data-variant='note'] .pf-checkbox-input { width: 8px; height: 8px; }
.doc-interest table[data-variant='note'] h1 .pf-checkbox { margin-right: 3px; }
/* 일용근로소득 지급명세서 (국세청 [별지 제24호서식(3)] <개정 2023. 3. 20.>) — 화면과 같은 값 */
.doc-daily { font-size: 8pt; line-height: 1.2; letter-spacing: -0.01em; color: #111827; }
.doc-daily p { margin: 0; }
.doc-daily h1 { margin: 0; padding: 0; border: none; font-weight: 800; line-height: 1.18; letter-spacing: 0.005em; }
.doc-daily table { width: 644px; margin: 0 auto; border-collapse: collapse; table-layout: fixed; }
.doc-daily td { border: none; padding: 0 2px; font-size: inherit; line-height: 1.2; vertical-align: middle; min-width: 0; overflow: hidden; }
.doc-daily .pf-control, .doc-daily .pf-select { min-width: 0; max-width: 100%; }
.doc-daily td p:empty::after { content: '\\00a0'; }
.doc-daily table[data-variant='note'] tr { height: 31px; }
.doc-daily table[data-variant='note'] td { border-bottom: 1px solid #1f2937; padding: 0 1px; font-size: 7.6pt; }
.doc-daily table[data-variant='note'] td:last-child { font-size: 7.2pt; }
.doc-daily table[data-variant='head'] tr:nth-child(1) { height: 11px; }
.doc-daily table[data-variant='head'] tr:nth-child(2) { height: 18px; }
.doc-daily table[data-variant='head'] tr:nth-child(3) { height: 16px; }
.doc-daily table[data-variant='head'] tr:nth-child(4) { height: 11px; }
.doc-daily table[data-variant='head'] h1:nth-of-type(1) { font-size: 14.4pt; }
.doc-daily table[data-variant='head'] h1:nth-of-type(2) { font-size: 12.2pt; }
.doc-daily table[data-variant='head'] td:first-child { border-bottom: 1px solid #1f2937; padding: 1px 6px 0; }
.doc-daily table[data-variant='head'] tr:nth-child(2) td,
.doc-daily table[data-variant='head'] tr:nth-child(3) td { border: 1px solid #1f2937; text-align: center; padding: 0 1px; }
.doc-daily table[data-variant='head'] tr:nth-child(2) td { font-size: 8.6pt; }
.doc-daily table[data-variant='head'] tr:nth-child(3) td { font-size: 7.4pt; }
.doc-daily table[data-variant='head'] tr:nth-child(4) td { border-bottom: 1px solid #1f2937; }
.doc-daily table[data-variant='head'] .pf-checkbox { font-size: 10.4pt; }
.doc-daily table[data-variant='parties'] tr:nth-child(1) { height: 31px; }
.doc-daily table[data-variant='parties'] tr:nth-child(2) { height: 29px; }
.doc-daily table[data-variant='parties'] tr:nth-child(3) { height: 31px; }
.doc-daily table[data-variant='parties'] tr:nth-child(4) { height: 27px; }
.doc-daily table[data-variant='parties'] tr:nth-child(5) { height: 27px; }
.doc-daily table[data-variant='parties'] td { border-top: 1px solid #1f2937; border-bottom: 1px solid #1f2937; padding: 0 3px; font-size: 7.8pt; }
.doc-daily table[data-variant='parties'] tr:nth-child(1) td:first-child,
.doc-daily table[data-variant='parties'] tr:nth-child(4) td:first-child { border-right: 1px solid #1f2937; }
.doc-daily table[data-variant='parties'] tr:nth-child(1) td:nth-child(4),
.doc-daily table[data-variant='parties'] tr:nth-child(4) td:nth-child(4),
.doc-daily table[data-variant='parties'] tr:nth-child(2) td:nth-child(3),
.doc-daily table[data-variant='parties'] tr:nth-child(3) td:nth-child(3),
.doc-daily table[data-variant='parties'] tr:nth-child(5) td:nth-child(3) { border-left: 1px solid #1f2937; }
.doc-daily table[data-variant='period'] tr { height: 62px; }
.doc-daily table[data-variant='period'] td { border-top: 1px solid #1f2937; border-bottom: 1px solid #1f2937; padding: 0 3px; font-size: 7.6pt; }
.doc-daily table[data-variant='period'] td:nth-child(1) { border-right: 1px solid #1f2937; }
.doc-daily table[data-variant='period'] td:nth-child(3) { border-left: 1px solid #1f2937; }
.doc-daily table[data-variant='period'] .pf-checkbox { margin: 0 0 0 1px; font-size: 7pt; }
.doc-daily table[data-variant='ledger'] tr:nth-child(1) { height: 20px; }
.doc-daily table[data-variant='ledger'] tr:nth-child(2) { height: 33px; }
.doc-daily table[data-variant='ledger'] tr:nth-child(n + 3) { height: 20px; }
.doc-daily table[data-variant='ledger'] td { border: 1px solid #1f2937; padding: 0 2px; font-size: 7.4pt; }
.doc-daily table[data-variant='ledger'] td:first-child { border-left: none; }
.doc-daily table[data-variant='ledger'] td:last-child { border-right: none; }
.doc-daily table[data-variant='ledger'] tr:nth-child(1) td,
.doc-daily table[data-variant='ledger'] tr:nth-child(2) td { padding: 0; font-size: 6.8pt; line-height: 1.15; }
.doc-daily table[data-variant='ledger'] .pf-control { height: 1.5em; border-bottom: none; background: transparent; font-size: 7pt; }
.doc-daily table[data-variant='footer'] { border-bottom: 2px solid #1f2937; }
.doc-daily table[data-variant='footer'] tr:nth-child(1) { height: 16px; }
.doc-daily table[data-variant='footer'] tr:nth-child(2) { height: 30px; }
.doc-daily table[data-variant='footer'] tr:nth-child(3) { height: 16px; }
.doc-daily table[data-variant='footer'] tr:nth-child(4) { height: 111px; }
.doc-daily table[data-variant='footer'] td { border: none; padding: 0 2px; font-size: 8.4pt; }
.doc-daily table[data-variant='footer'] tr:nth-child(1) td { text-align: center; }
.doc-daily table[data-variant='footer'] tr:nth-child(3) td:last-child { padding-right: 14px; white-space: nowrap; font-size: 7.8pt; }
.doc-daily table[data-variant='footer'] tr:nth-child(3) .pf-date { width: 78px; font-size: 7pt; }
.doc-daily table[data-variant='footer'] tr:nth-child(4) td:nth-child(2) { text-align: center; }
.doc-daily table[data-variant='footer'] tr:nth-child(4) td:last-child { text-align: center; color: #475569; font-size: 7.8pt; }
.doc-daily table[data-variant='caution'] tr { height: 27px; }
.doc-daily table[data-variant='caution'] td { border-bottom: 1px solid #1f2937; padding: 5px 3px 0; font-size: 7.4pt; }
.doc-daily table[data-variant='spec'] tr { height: 25px; }
.doc-daily table[data-variant='spec'] td { border: none; padding: 4px 0 0; font-size: 5.8pt; color: #334155; }
.doc-daily .pf-control {
  border: none;
  border-bottom: 1px solid #94a3b8;
  border-radius: 0;
  padding: 0 1px;
  height: 1.4em;
  background: rgba(241, 245, 249, 0.6);
  font-size: inherit;
  line-height: 1.2;
  color: #0f172a;
  vertical-align: middle;
}
.doc-daily .pf-control::placeholder { color: transparent; }
.doc-daily .pf-select { padding: 0; font-size: inherit; }
.doc-daily .pf-checkbox { display: inline-flex; align-items: center; gap: 1px; margin: 0 1px; font-size: inherit; vertical-align: middle; }
.doc-daily .pf-checkbox-input { width: 7px; height: 7px; margin: 0; accent-color: #111827; }
.doc-daily .pf-number { appearance: textfield; -moz-appearance: textfield; }
.doc-daily .pf-number::-webkit-inner-spin-button,
.doc-daily .pf-number::-webkit-outer-spin-button,
.doc-daily .pf-date::-webkit-calendar-picker-indicator { -webkit-appearance: none; appearance: none; display: none; margin: 0; }
/* 일용근로소득 지급명세서(지급자제출용) (국세청 [별지 제24호서식(4)] <개정 2023. 3. 20.>) — 화면과 같은 값 */
.doc-daily-submit { font-size: 8pt; line-height: 1.2; letter-spacing: -0.01em; color: #111827; }
.doc-daily-submit p { margin: 0; }
.doc-daily-submit h1 { margin: 0; padding: 0; border: none; font-weight: 800; line-height: 1.18; letter-spacing: 0.005em; }
.doc-daily-submit table { width: 644px; margin: 0 auto; border-collapse: collapse; table-layout: fixed; }
.doc-daily-submit td { border: none; padding: 0 2px; font-size: inherit; line-height: 1.2; vertical-align: middle; min-width: 0; overflow: hidden; }
.doc-daily-submit td[data-cell-border='none'] { border: none; }
.doc-daily-submit .pf-control, .doc-daily-submit .pf-select { min-width: 0; max-width: 100%; }
.doc-daily-submit td p:empty::after { content: '\\00a0'; }
/* 합계 칸·근거 안내의 작은 글자 */
.doc-daily-submit .pf-sub { font-size: 5.6pt; line-height: 1.15; letter-spacing: -0.02em; color: #1f2937; }
/* 1) 서식 번호 · 쪽 정보 */
.doc-daily-submit table[data-variant='note'] tr { height: 26px; }
.doc-daily-submit table[data-variant='note'] td { border-bottom: 1px solid #1f2937; padding: 0 1px; font-size: 7.6pt; }
.doc-daily-submit table[data-variant='note'] td:last-child { font-size: 7.2pt; }
/* 2) 제목 두 줄 */
.doc-daily-submit table[data-variant='head'] tr { height: 57px; }
.doc-daily-submit table[data-variant='head'] td { padding: 1px 6px; }
.doc-daily-submit table[data-variant='head'] h1:nth-of-type(1) { font-size: 14.4pt; }
.doc-daily-submit table[data-variant='head'] h1:nth-of-type(2) { font-size: 12.2pt; }
/* 3) 지급자 ①~⑦ */
.doc-daily-submit table[data-variant='parties'] tr:nth-child(1) { height: 28px; }
.doc-daily-submit table[data-variant='parties'] tr:nth-child(2) { height: 28px; }
.doc-daily-submit table[data-variant='parties'] tr:nth-child(3) { height: 25px; }
.doc-daily-submit table[data-variant='parties'] td { border: 1px solid #1f2937; padding: 0 3px; font-size: 7.6pt; }
.doc-daily-submit table[data-variant='parties'] tr:last-child td { border-bottom: 2px solid #1f2937; }
.doc-daily-submit table[data-variant='parties'] td:first-child { font-size: 8.4pt; font-weight: 700; letter-spacing: 0.1em; line-height: 1.5; }
/* 4) ➊ 월별 원천징수 집계현황 */
.doc-daily-submit table[data-variant='sect1'] tr { height: 25px; }
.doc-daily-submit table[data-variant='sect1'] td { border: none; padding: 2px 0 0; font-size: 8.6pt; font-weight: 700; }
/* 5) ⑧ 귀속연도 · ⑨ 지급월 */
.doc-daily-submit table[data-variant='period'] tr { height: 29px; }
.doc-daily-submit table[data-variant='period'] td { border-top: 1px solid #1f2937; border-bottom: 1px solid #1f2937; padding: 0 3px; font-size: 7.6pt; }
.doc-daily-submit table[data-variant='period'] td + td { border-left: 1px solid #1f2937; }
.doc-daily-submit table[data-variant='period'] td:last-child { border-right: 1px solid #1f2937; }
.doc-daily-submit table[data-variant='period'] .pf-checkbox { margin: 0; font-size: 7.2pt; }
/* 6) ⑩~⑮ 합계 */
.doc-daily-submit table[data-variant='totals'] tr:nth-child(1) { height: 21px; }
.doc-daily-submit table[data-variant='totals'] tr:nth-child(2) { height: 48px; }
.doc-daily-submit table[data-variant='totals'] tr:nth-child(3) { height: 26px; }
.doc-daily-submit table[data-variant='totals'] td { border-top: 1px solid #1f2937; border-bottom: 1px solid #1f2937; padding: 0 3px; font-size: 7.4pt; line-height: 1.15; }
.doc-daily-submit table[data-variant='totals'] td + td { border-left: 1px solid #1f2937; }
.doc-daily-submit table[data-variant='totals'] td:last-child { border-right: 1px solid #1f2937; }
/* 7) ➋ 소득자 인적사항 및 일용근로소득 지급내용 */
.doc-daily-submit table[data-variant='sect2'] tr { height: 32px; }
.doc-daily-submit table[data-variant='sect2'] td { border: none; padding: 2px 0 0; font-size: 8.6pt; font-weight: 700; }
.doc-daily-submit table[data-variant='sect2'] p + p { font-size: 6.6pt; font-weight: 400; letter-spacing: -0.02em; }
/* 8) ⑯~㉗ 머리 2줄 + 소득자 10줄 */
.doc-daily-submit table[data-variant='people'] { border-top: 2px solid #1f2937; border-bottom: 1px solid #1f2937; }
.doc-daily-submit table[data-variant='people'] tr:nth-child(1) { height: 19px; }
.doc-daily-submit table[data-variant='people'] tr:nth-child(2) { height: 64px; }
.doc-daily-submit table[data-variant='people'] tr:nth-child(n + 3) { height: 15px; }
.doc-daily-submit table[data-variant='people'] td { border: 1px solid #1f2937; padding: 0 1px; font-size: 7.2pt; }
.doc-daily-submit table[data-variant='people'] tr:nth-child(1) td, .doc-daily-submit table[data-variant='people'] tr:nth-child(2) td { padding: 0; font-size: 6.8pt; line-height: 1.15; }
.doc-daily-submit table[data-variant='people'] tr:nth-child(1) td:first-child, .doc-daily-submit table[data-variant='people'] tr:nth-child(2) td:first-child { border-left: none; }
.doc-daily-submit table[data-variant='people'] .pf-sub { font-size: 5pt; }
/* ⑳ 주민등록번호 — 원본의 점선 기재 상자(6칸)를 옅은 세로선으로 살립니다. */
.doc-daily-submit table[data-variant='people'] tr:nth-child(odd):nth-child(n + 3) td:nth-child(4), .doc-daily-submit table[data-variant='people'] tr:nth-child(even):nth-child(n + 3) td:nth-child(2) { background-image: repeating-linear-gradient( to right, transparent 0 11px, rgba(148, 163, 184, 0.55) 11px 12px ); }
.doc-daily-submit table[data-variant='people'] .pf-control { height: 1.5em; border-bottom: none; background-color: transparent; font-size: 6.6pt; letter-spacing: -0.03em; text-align: center; }
.doc-daily-submit table[data-variant='people'] .pf-checkbox { font-size: 8.4pt; }
/* 9) 제출문 · 작성일 · 서명 */
.doc-daily-submit table[data-variant='footer'] tr:nth-child(1) { height: 36px; }
.doc-daily-submit table[data-variant='footer'] tr:nth-child(2) { height: 52px; }
.doc-daily-submit table[data-variant='footer'] tr:nth-child(3) { height: 62px; }
.doc-daily-submit table[data-variant='footer'] td { border: none; padding: 0 2px; font-size: 8.4pt; }
.doc-daily-submit table[data-variant='footer'] tr:nth-child(1) td { padding-left: 74px; font-size: 9pt; }
.doc-daily-submit table[data-variant='footer'] tr:nth-child(2) td { padding-right: 40px; font-size: 8pt; }
.doc-daily-submit table[data-variant='footer'] tr:nth-child(2) .pf-date { width: 86px; font-size: 7pt; }
.doc-daily-submit table[data-variant='footer'] tr:nth-child(3) td:nth-child(2) { text-align: center; font-size: 8.6pt; }
.doc-daily-submit table[data-variant='footer'] tr:nth-child(3) td:last-child { text-align: center; color: #475569; font-size: 7.8pt; }
/* 10) 안내 · 11) 용지 규격 */
.doc-daily-submit table[data-variant='caution'] tr { height: 34px; }
.doc-daily-submit table[data-variant='caution'] td { border-top: 3px solid #334155; border-bottom: 1px solid #94a3b8; padding: 5px 2px 3px; font-size: 7.6pt; }
.doc-daily-submit table[data-variant='spec'] tr { height: 28px; }
.doc-daily-submit table[data-variant='spec'] td { border: none; padding: 4px 2px 0; font-size: 6.2pt; color: #334155; }
/* 값 칸의 입력 컴포넌트 — 서식지 위에서 바로 채울 수 있게 */
.doc-daily-submit .pf-control { border: none; border-bottom: 1px solid #94a3b8; border-radius: 0; padding: 0 1px; height: 1.4em; background: rgba(241, 245, 249, 0.6); font-size: inherit; line-height: 1.2; color: #0f172a; vertical-align: middle; }
.doc-daily-submit .pf-control::placeholder { color: transparent; }
.doc-daily-submit .pf-select { padding: 0; font-size: inherit; }
.doc-daily-submit .pf-checkbox { display: inline-flex; align-items: center; gap: 1px; margin: 0 1px; font-size: inherit; vertical-align: middle; }
.doc-daily-submit .pf-checkbox-input { width: 7px; height: 7px; margin: 0; accent-color: #111827; }
.doc-daily-submit .pf-number { appearance: textfield; -moz-appearance: textfield; }
.doc-daily-submit .pf-number::-webkit-inner-spin-button, .doc-daily-submit .pf-number::-webkit-outer-spin-button, .doc-daily-submit .pf-date::-webkit-calendar-picker-indicator { -webkit-appearance: none; appearance: none; display: none; margin: 0; }
/* 편집 모드의 컴포넌트 배지는 서식지를 가리지 않게 이름만 작게 */
.doc-daily-submit .pf-chip { max-width: calc(100% - 2px); margin: 0; padding: 0 1px; border: none; border-radius: 2px; background: transparent; color: #1d4ed8; font-size: 6.2pt; line-height: 1.25; vertical-align: middle; overflow: hidden; white-space: nowrap; }
.doc-daily-submit .pf-chip:hover { background-color: #dbeafe; }
.doc-daily-submit .pf-chip__icon, .doc-daily-submit .pf-chip__summary { display: none; }
.doc-daily-submit td .pf-chip__field { font-weight: 500; }
.doc-daily-submit td .pf-chip__remove { display: none; }
/* 복합 실무 서식 (발주서 · 지출결의서 · 근로계약서 · 검수확인서) — 화면과 같은 값 */
.doc-form { font-size: 8.7pt; line-height: 1.42; color: #111827; }
.doc-form p { margin: 0 0 3px; }
.doc-form h1 {
  margin: 0 0 2px;
  padding: 0;
  border: none;
  font-size: 17pt;
  font-weight: 800;
  letter-spacing: 0.16em;
  text-align: center;
  color: #1e3a8a;
  line-height: 1.25;
}
.doc-form h1 + p { margin: 0 0 2px; font-size: 8pt; text-align: center; color: #475569; }
.doc-form h1 + p + p { margin: 0 0 6px; font-size: 8pt; color: #334155; }
.doc-form h3 { margin: 9px 0 3px; padding: 0; border: none; font-size: 8.9pt; font-weight: 800; color: #1e3a8a; line-height: 1.35; }
.doc-form table { width: 100%; margin: 0 0 4px; border-collapse: collapse; table-layout: fixed; }
.doc-form th, .doc-form td {
  border: 1px solid #1f2937;
  padding: 3px 5px;
  font-size: 8.3pt;
  line-height: 1.35;
  vertical-align: middle;
  min-width: 0;
}
.doc-form th { background-color: rgb(241, 245, 249); font-weight: 700; }
.doc-form td p, .doc-form th p { margin: 0; }
.doc-form .pf-control {
  height: 1.55em;
  border: none;
  border-bottom: 1px solid #94a3b8;
  border-radius: 0;
  padding: 0 3px;
  background: rgba(241, 245, 249, 0.7);
  font-size: inherit;
  line-height: 1.4;
  color: #0f172a;
  vertical-align: middle;
}
.doc-form .pf-select { padding: 0 1px; font-size: inherit; }
.doc-form .pf-checkbox { display: inline-flex; align-items: center; gap: 3px; font-size: 8.2pt; }
.doc-form .pf-checkbox-input { width: 10px; height: 10px; margin: 0; accent-color: #1e3a8a; }
.doc-form .doc-seal-line { font-size: 8.6pt; letter-spacing: 0.02em; }
.doc-contract p { margin: 0 0 4px; font-size: 8.2pt; line-height: 1.45; text-align: justify; }
.doc-contract h1 { color: #7f1d1d; }
.doc-inspection h1 { color: #0f766e; }
.doc-contract h3, .doc-inspection h3 { color: #334155; }
.doc-purchase th, .doc-purchase td, .doc-expense th, .doc-expense td, .doc-inspection th, .doc-inspection td {
  padding: 5px 6px;
}
.doc-purchase table[data-variant='items'] td { height: 32px; }
.doc-purchase table[data-variant='note'] td { height: 112px; padding-top: 8px; vertical-align: top; }
.doc-purchase table[data-variant='sign'] td { height: 38px; }
.doc-expense table[data-variant='approval'] td { height: 40px; }
.doc-expense table[data-variant='info'] td { height: 32px; }
.doc-expense table[data-variant='spend'] td { height: 30px; }
.doc-expense table[data-variant='proof'] td { height: 34px; }
.doc-expense table[data-variant='pay'] td { height: 36px; }
.doc-inspection table[data-variant='overview'] td { height: 34px; }
.doc-inspection table[data-variant='matrix'] td { height: 36px; }
.doc-inspection table[data-variant='issue'] td { height: 38px; }
.doc-inspection table[data-variant='summary'] td { height: 34px; }
.doc-inspection table[data-variant='sign'] td { height: 36px; }
/* 도장(직인) 오버레이 · 배경 워터마크 — 화면과 인쇄가 같은 좌표계(180mm × 267mm) */
.doc-watermark-layer,
.doc-stamp-layer {
  position: absolute;
  top: var(--doc-inset, 15mm);
  left: var(--doc-inset, 15mm);
  width: 180mm;
  height: 267mm;
  pointer-events: none;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
.doc-watermark-layer { z-index: -1; overflow: hidden; }
.doc-stamp-layer { z-index: 20; }
.doc-watermark { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; }
.doc-watermark__grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-auto-rows: 44.5mm;
  width: 100%;
  height: 100%;
}
.doc-watermark__grid > span { display: flex; align-items: center; justify-content: center; }
.doc-watermark__text {
  display: block;
  font-family: 'Pretendard', 'Noto Sans KR', 'Malgun Gothic', sans-serif;
  font-weight: 800;
  letter-spacing: 0.06em;
  line-height: 1;
  white-space: nowrap;
}
.doc-stamp { position: absolute; aspect-ratio: 1 / 1; color: #c8102e; line-height: 0; }
.doc-stamp__svg, .doc-stamp__img { display: block; width: 100%; height: 100%; }
.doc-stamp__img { object-fit: contain; }
.doc-stamp__svg text {
  font-family: 'Noto Serif KR', 'Nanum Myeongjo', Batang, serif;
  font-weight: 800;
  fill: currentColor;
}
@media print {
  @page { size: A4; margin: 15mm; }
  html, body { background: #ffffff !important; }
  .report-page {
    --doc-inset: 0mm;
    width: auto;
    min-height: auto;
    margin: 0;
    padding: 0;
    box-shadow: none;
  }
  .doc-stamp__handle { display: none !important; }
  .doc-stamp { outline: none !important; }
  .report-content .pf-control { background: transparent !important; border-bottom-color: #334155; }
  .report-content .pf-select { appearance: none; -webkit-appearance: none; }
  .doc-withholding .pf-select { appearance: none; -webkit-appearance: none; }
  .doc-withholding .pf-control { background: transparent !important; border-bottom-color: #334155; }
  .doc-retirement .pf-select { appearance: none; -webkit-appearance: none; }
  .doc-retirement .pf-control { background: transparent !important; border-bottom-color: #334155; }
  .doc-retirement .pf-date::-webkit-calendar-picker-indicator,
  .doc-retirement .pf-number::-webkit-inner-spin-button,
  .doc-retirement .pf-number::-webkit-outer-spin-button {
    display: none !important;
    -webkit-appearance: none;
    margin: 0;
  }
  .doc-withholding .pf-date::-webkit-calendar-picker-indicator,
  .doc-withholding .pf-number::-webkit-inner-spin-button,
  .doc-withholding .pf-number::-webkit-outer-spin-button {
    display: none !important;
    -webkit-appearance: none;
    margin: 0;
  }
  .doc-business .pf-select { appearance: none; -webkit-appearance: none; }
  .doc-business .pf-control { background: transparent !important; border-bottom-color: #334155; }
  .doc-business table[data-variant='ledger'] .pf-control { border-bottom-color: transparent !important; }
  .doc-business .pf-date::-webkit-calendar-picker-indicator,
  .doc-business .pf-number::-webkit-inner-spin-button,
  .doc-business .pf-number::-webkit-outer-spin-button {
    display: none !important;
    -webkit-appearance: none;
    margin: 0;
  }
  .doc-other .pf-select { appearance: none; -webkit-appearance: none; }
  .doc-other .pf-control { background: transparent !important; border-bottom-color: #334155; }
  .doc-other table[data-variant='ledger'] .pf-control { border-bottom-color: transparent !important; }
  .doc-other .pf-date::-webkit-calendar-picker-indicator,
  .doc-other .pf-number::-webkit-inner-spin-button,
  .doc-other .pf-number::-webkit-outer-spin-button {
    display: none !important;
    -webkit-appearance: none;
    margin: 0;
  }
  .doc-interest .pf-select { appearance: none; -webkit-appearance: none; }
  .doc-interest .pf-control { background: transparent !important; border-bottom-color: #334155; }
  .doc-interest table[data-variant='ledger'] .pf-control { border-bottom-color: transparent !important; }
  .doc-interest .pf-date::-webkit-calendar-picker-indicator,
  .doc-interest .pf-number::-webkit-inner-spin-button,
  .doc-interest .pf-number::-webkit-outer-spin-button {
    display: none !important;
    -webkit-appearance: none;
    margin: 0;
  }
  .report-content .pf-control::placeholder { color: transparent; }
}
`
