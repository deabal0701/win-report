# win-report · insait 문서 양식 관리(`/ela/doc-mng`) 재현 설계서 및 작업 리스트

- 작성일: 2026-12-17
- 기준 커밋: `deabal0701/win-report` @ `4dfadb8` (`docs: win-report 목적 안내 AGENTS.md · CLAUDE.md 추가`)
- 대상 코드: `/workspace/vue-report-editor` (현재 `main`, 워킹트리 clean)
- 기준 문서: `AGENTS.md`, `CLAUDE.md`, `README.md`
- 문서 상태: **구현 전 설계서** (이 문서를 쓰는 동안 코드 수정·커밋·push 없음)
- 현재 테스트 기준선: Vitest 10개 파일 **73개 통과**, Node v24.24.0 (`/workspace/.tools/node/bin`)

---

## 0. 한눈에 보기 (TL;DR)

1. 지금 앱은 **루트 리포트 목록 + A4 Tiptap 편집기**(`view: list | editor`, `?template=<id>`) 하나로 동작한다. 요구사항은 그 옆(또는 안)에 **insait 문서 양식 관리 화면(`/ela/doc-mng`)** 과 **문서 양식 전용 전체화면 편집기 모달**을 추가하고, [등록] 시 Tiptap 편집기를 그대로 연결하는 것이다.
2. 재사용할 자산은 충분하다: A4 시트, Tiptap 확장 구성, `formText/Number/Select/Date/Checkbox` 5종 칸, `{{변수}}` 치환(`reportHtml.js`), 도장·워터마크 오버레이(`overlay.js`), 표·셀 서식 확장, 인쇄 CSS.
3. 새로 필요한 것은 ▲문서 양식 관리 목록(탭·검색·그리드·[등록]/[편집]) ▲전체화면 편집기 모달 틀(임시저장·저장 후 완료·미리보기·더보기·이탈 확인) ▲3단 편집기(왼쪽 요소 목록 4묶음 / 가운데 A4 + 도구 막대 / 오른쪽 [속성]·[필드 목록]) ▲문서 종류(`서식`·`증명서`·`계약서`) 규칙 ▲신규 입력 칸 6종(`서명`·`라디오`·`여러 줄`·`링크`·`첨부파일`·`고정 문구`) ▲인사잇 데이터 항목 10종 ↔ `{{변수}}` 매핑 ▲[파일 불러오기] 편집기 ↔ [직접 작성으로] 전환 ▲`--in-*` 디자인 토큰이다.
4. 구현 전에 **사용자 결정 5건**이 필요하다 → §6. (특히 ①기존 양식 [편집]을 어떤 편집기로 열지 ②insait 실측 로그인 계정/스크린샷 ③루트 템플릿 목록과 문서 양식 관리 화면의 공존 방식)
5. 작업은 **Phase 1 ~ Phase 9**, 의존성 순서(토큰·라우팅 → 도메인 모델 → 목록 화면 → 신규 노드 → 편집기 틀 → 종류 규칙 → 파일 불러오기 → 문서 요소/샘플 → 마감)로 나눴다.

---

## 1. 목표와 범위 요약

### 1.1 목표

`AGENTS.md`가 정의한 win-report의 목적을 그대로 따른다.

- insait 사이트의 **환경설정 > 양식만들기 > 문서 양식 관리 (`/ela/doc-mng`)** 화면을 win-report 안에 재현한다.
- 문서 양식 관리 화면의 **[등록]** 을 누르면 **win-report 방식(Tiptap, A4 위에서 워드처럼 작성·표 그리기·입력 칸 끌어다 놓기)** 의 전체화면 편집기가 열린다. insait 편집기 안쪽의 GrapesJS 엔진(`@win/report`)은 가져오지 않는다.
- **[파일 불러오기]** (올린 PDF 위에 입력 칸을 배치하는 편집기)를 유지하고, **[직접 작성으로]** 전환과 오갈 때 양식 이름·상단 제목(작성/편집)을 유지한다.
- **화면 모양은 insait 사이트를 보고 맞춘다.** 색·간격·글자 크기는 insait CSS 변수(`--in-*`)를 기준으로 한다(브랜드 `#0d9bdb`, 본문 글자 `#444444`).

### 1.2 범위

| 구분 | 포함 | 제외 |
| --- | --- | --- |
| 화면 | 문서 양식 관리 목록(`/ela/doc-mng`), 전체화면 편집기 모달(직접 작성/파일 불러오기), 작성 화면 미리보기 모달 | 백엔드, 저장 REST API, 결재·인사 화면, 사이트 로그인·환경설정의 다른 메뉴 |
| 편집기 | A4 Tiptap 편집, 표·셀 서식, 입력 칸(기존 5종 + 신규 6종), 인사잇 데이터 항목(`{{변수}}`), 문서 요소(제목과 본문·표·레이아웃·문서 정보·서명란과 결재란), 샘플 문서, PDF 배경 위 입력 칸 배치 | GrapesJS/@win/report, 서버 발급·수락 처리, 실제 PDF 렌더링 라이브러리(pdf.js 등) |
| 데이터 | 양식 정의(HTML·필드·오버레이)·임시저장·완료 상태를 **브라우저 저장소(localStorage + IndexedDB)** 에 보관(백엔드 없음) | 서버 동기화, 계정별 데이터 분리 |
| 스타일 | insait `--in-*` 토큰을 앱 껍데기(목록·모달·패널·버튼)에 적용 | A4 문서 *종이 위 글자/표* 색·글꼴 변경(기존 국세청 서식 CSS 유지) |
| 기존 기능 | 루트 리포트 목록(`/`), `?template=<id>` 바로 열기, 12개 템플릿(국세청 서식·복합 서식), 인쇄/HTML 내보내기, 오버레이 | 기존 국세청 서식의 레이아웃 변경 |

### 1.3 지켜야 할 제약 (`AGENTS.md`)

- 의존성은 **Vue 3 + Tiptap 뿐**이다. Element Plus · Tailwind · Pinia · vue-i18n 등 **외부 UI 라이브러리 추가 금지**. 아이콘도 인라인 SVG/유니코드로 그린다.
- 린트 설정 없음, vitest 설정 파일 없음 → 테스트 파일 첫 줄 `// @vitest-environment jsdom`.
- insait 소스는 저장소에 없다. 계정은 `CLAUDE.local.md`(git 제외)에만 두고, 저장소에 적지 않는다. **로그인 실패 30분 잠금** 주의 — 로그인 시도는 사용자가 계정을 줄 때만, 1회.
- `.playwright-mcp/` 산출물은 git 제외(비밀번호 포함 가능).
- 이번 작업 단위에서는 **코드 수정·GitHub push 없음, 설계서만 작성**.

### 1.4 참조 사이트 가벼운 확인 결과 (로그인 시도 없음)

| 확인 항목 | 결과 | 비고 |
| --- | --- | --- |
| `GET https://white.insa-it.com/` | `200 OK`, **520바이트 SPA 껍데기 HTML** (`<title>insa-IT</title>`, `/assets/index-COaewW9i.js`, `/assets/index-b83n7HXw.css`) | 로그인 전에는 화면 내용 없음 |
| `GET https://white.insa-it.com/ela/doc-mng` | `200 OK`, **같은 520바이트 껍데기** | 화면은 로그인 후 JS가 그림. 직접 열람 불가 |
| `GET https://white.insa-it.com/assets/index-b83n7HXw.css` | **로그인 없이 내려받기 가능(406KB)** | 실제 `--in-*` 토큰 값 확인 가능(§3.6). 사본: `/workspace/work/insait-check/index.css`, 토큰 목록 `tokens.txt`(367개 선언) |
| 로그인 시도 | **하지 않음** | AGENTS 경고(30분 잠금) 준수 |

- 참고: 사용자 GitHub 계정에 공개 저장소 `deabal0701/insait-frontend`("insa-IT 운영 프론트엔드")가 있으나, `master` 트리(266개 파일)를 확인한 결과 **`doc-mng` 관련 페이지·라우트·컴포넌트가 없다**(`src/pages/admin/*`, `src/pages/auth/*` 등만 존재). 따라서 문서 양식 관리 화면의 실제 배치·문구·치수는 여전히 **로그인 후 브라우저로 실측**해야 한다. 이 저장소의 테마 파일은 토큰 이름 확인용 참고 정도로만 쓸 수 있다.
- 지금 문서의 레이아웃 수치(간격·높이·열 너비)는 AGENTS 표와 공개 토큰에서 나온 **설계값**이며, 실제 화면 실측 후 미세 조정이 필요하다는 표시를 §6 Q2에 남겼다.

---

## 2. 현재 코드베이스 분석 vs 목표 (Gap)

### 2.1 현재 구조 요약

- **앱 상태는 거의 전부 `src/App.vue`(915줄)**: `view('list'|'editor')`, `mode('edit'|'preview')`, `templateId`, `jsonText/jsonData`, `fieldValues`, `overlayState`, Tiptap `useEditor`, 드래그 앤 드롭, 도장 드래그, 미리보기/인쇄/HTML 내보내기.
- **문서 한 개 = 세 층**: ① Tiptap 본문 HTML(문단·표·`{{변수}}` 글자·폼 노드) ② 값(`fieldValues[필드명]`, `jsonData[중첩키]`) ③ 오버레이(도장·워터마크, 문서 밖 레이어).
- **라우팅은 `?template=<id>` 하나**: `view='list'`가 루트(`/`)의 "리포트 목록"(13개 카드: 12개 템플릿 + `+ 새 빈 문서 만들기`). `?template=` 이 있으면 그 문서를 편집기로 바로 연다.
- **컴포넌트는 props/emit만**: `EditorToolbar`, `ComponentPalette`, `DataPanel`, `OverlayPanel`, `FormFieldView`(NodeView 배지).
- **문서 스타일은 `src/style.css`(4,211줄) + `src/utils/exportCss.js`(796줄)** 두 곳에 같은 값. 색은 Tailwind풍 slate(`#0f172a`, `#e2e8f0`, `#2563eb`)이고 `--in-*` 토큰은 **전혀 없다**.

### 2.2 파일별 역할과 재사용/변경 포인트

| 파일 | 현재 역할 | 재사용 | 부족한 점 / 변경 포인트 |
| --- | --- | --- | --- |
| `src/App.vue` (915) | 루트 목록/편집기, 상태, Tiptap 초기화, 드래그 드롭, 도장 드래그, 미리보기·인쇄·내보내기 | 편집기 명령·드롭 로직·오버레이 조작 **거의 그대로** | 상태가 한 파일에 몰려 있음 → `useEditor` 설정/삽입 핸들러를 `src/composables/useDocEditor.js`, 확장 목록을 `src/editor/createEditorExtensions.js`로 추출해 루트/문서 양식 편집기가 공유. 루트 `view` 위에 `/ela/doc-mng` 경로 분기 추가 |
| `src/components/ComponentPalette.vue` (69) | 왼쪽: "입력 컴포넌트" 5종 + "변수 삽입" 칩 | 드래그 시작(`DRAG_MIME`) 패턴, 항목 CSS 골격 | 새 `ElementPalette.vue`로 대체(4묶음·비활성+사유·배치 대기 클릭). 루트 팔레트는 그대로 유지 |
| `src/components/DataPanel.vue` (242) | 오른쪽 "데이터" 탭: 선택 컴포넌트 속성·JSON 편집·폼 값 목록 | 선택 컴포넌트 속성 편집 로직, 필드 값 입력 | [속성]/[필드 목록] 2탭으로 분리. 필드 담당(회사/받는 사람)·필수·신규 노드 속성 UI 추가. JSON 편집은 접이식 "고급"으로 |
| `src/components/EditorToolbar.vue` (361) | 워드 툴바: 실행취소/다시실행, 문단, B/I/U/S, 글자색·형광펜, 정렬, 목록, 표 삽입/편집, 셀 서식 | 그대로 (2번째 줄 툴바로) | 토큰 스타일 입힘. 1번째 줄에 insait 캔버스 도구 막대(점선·특수문자·확대 비율·파일 전환) 신설 |
| `src/components/FormFieldView.vue` (200) | 편집 모드 배지(칩) NodeView | 배지 패턴·선택·삭제 | 신규 6종의 `summary`/슬러그 스타일 추가(서명·라디오·여러 줄·링크·첨부파일·고정 문구) |
| `src/components/OverlayPanel.vue` (504) | 도장·워터마크 설정 패널 | 그대로 | 오른쪽 [속성] 탭 안 "문서 설정 > 도장·워터마크"로 접어 넣거나 `더보기`에서 열기 |
| `src/extensions/FormFieldNodes.js` (254) | 인라인 atom 노드 5종 + `renderHTML`/`parseHTML` | **그대로 확장** | 신규 6종 노드, 공통 속성 `owner`·`required`, `fixedText`, `docPageBreak` 추가 |
| `src/extensions/CustomTable.js` (27), `CustomTableCell.js` (86) | 표 `data-variant`, 셀 배경·테두리 | 그대로 | 변경 없음 |
| `src/data/componentTypes.js` (63) | `COMPONENT_META` 5종, `DRAG_MIME`, `FORM_NODE_NAMES`, 기본값 | 그대로 | **주의**: 루트 `ComponentPalette`가 `COMPONENT_META` 전체를 순회하므로 새 노드를 여기 넣으면 루트 팔레트가 11종이 되어 `tests/app.smoke.test.js`(`.palette-item` = 5)가 깨진다. → 기존 `COMPONENT_META`(루트 5종)는 유지하고 신규는 `DOC_FIELD_META`로 분리, 합본 `ALL_FIELD_META`를 NodeView·필드 수집에서 사용 |
| `src/data/templates.js` + 템플릿 12파일, `templateKit.js` | 루트 템플릿 목록·HTML·데이터·기본값·오버레이 | 그대로. 일부를 문서 양식 관리 시드로 복제 가능 | 변경 없음(문서 양식 관리는 별도 `docMngStore` 사용) |
| `src/utils/editorComponents.js` (97) | 폼 노드 수집, 필드 이름 자동 생성, 드롭 위치 보정 `placeFormNode` | 그대로 | `ALL_FIELD_META` 참조로 변경, 배치 대기 클릭 삽입 헬퍼 추가 |
| `src/utils/reportHtml.js` (152) | `renderReportHtml`(폼 값 + `{{변수}}` 치환), `buildStandaloneHtml` | 그대로 | `applyFieldValues`에 라디오·여러 줄·링크·서명 이미지·첨부파일 이름·고정 문구 처리 추가 |
| `src/utils/overlay.js` (251) | 도장 SVG·워터마크·레이어 HTML | 그대로 | 회사 직인 = 도장 프리셋(자동 채움·읽기 전용) 연결 |
| `src/utils/exportCss.js` (796) | 인쇄·독립 HTML용 CSS | 그대로 | 신규 노드 인쇄 스타일 추가(문서 스타일만, `--in-*` 아님) |
| `src/style.css` (4,211) | 화면·문서·인쇄 CSS | 문서 본문 `.report-content`/`.doc-*` 그대로 | `:root`에 `--in-*` 토큰 추가(별도 `src/styles/tokens.css`), 앱 껍데기 색·모서리·간격을 토큰으로 치환, 문서 양식 관리 화면 CSS 추가 |
| `tests/*.test.js` (10파일 73개) | 템플릿 격자·노드 직렬화·오버레이·Smoke | 그대로 회귀 기준 | `app.smoke.test.js`의 `.palette-item=5` 등 루트 화면 단언 유지. 문서 양식 관리용 테스트 신설 |

### 2.3 요구사항 대비 Gap 표

| # | AGENTS.md 요구사항 | 현재 상태 | 필요한 작업 |
| --- | --- | --- | --- |
| G1 | 문서 양식 관리 목록(`/ela/doc-mng`): 페이지 머리 + 탭(전체·서식·증명서·계약서) + 검색바 + 그리드 + [등록]/[편집] | 없음. `/`는 루트 리포트 목록(템플릿 카드 13개) | 경로 분기 + `DocMngPage` 계열 컴포넌트 신설 |
| G2 | [등록] 시 win-report Tiptap 편집기가 열림. 전체 탭에서는 종류를 먼저 고르게 함 | 루트 목록 카드 클릭 = 템플릿 편집기 바로 열기 | `DocEditorModal` 신설 + 전체 탭 [등록] 시 `KindPickerDialog` |
| G3 | 전체화면 편집기 모달 틀: 뒤로가기·제목(작성/편집)·양식 이름 입력·[임시저장]·[저장 후 완료]·[미리보기]·[더보기], 저장 안 한 변경 이탈 확인 | 편집기는 페이지 전체. 헤더에 목록 버튼·템플릿 선택기·모드 전환·도장·인쇄·HTML 내보내기 | 모달 껍데기, topbar, dirty 추적, 이탈 확인 대화상자, 더보기 메뉴 |
| G4 | 3단 편집기: 왼쪽 요소 목록(기본 항목 → 인사잇 데이터 항목 → 문서 요소 → 샘플 문서), 사용 불가 항목은 숨기지 않고 비활성+사유 | 왼쪽: 입력 컴포넌트 5종 + JSON 변수 칩 | `ElementPalette` 4묶음 + 가용성 판정(문서 종류·편집기 종류) |
| G5 | 가운데 A4 캔버스 위: 실행 취소·다시 실행·편집 점선·특수문자·확대 비율 | 실행취소/다시실행만 워드 툴바에 있음. 점선·특수문자·확대 없음 | `CanvasToolbar` 신설(2줄: insait 도구 막대 + 기존 워드 툴바) |
| G6 | 오른쪽 패널 2탭: [속성](미선택 시 "문서에서 요소를 누르면 여기에서 설정을 바꿀 수 있습니다") / [필드 목록](누가 채우는지로 묶은 입력 칸 목록과 개수) | 탭: [데이터] / [도장·워터마크] | `PropertiesPanel`, `FieldListPanel` 신설, 오버레이는 속성 탭 문서 설정으로 |
| G7 | 미리보기: 상단 [미리보기] → 작성 화면 미리보기 모달 | `mode='preview'`로 전체 화면 전환(모달 아님) | `PreviewModal` 신설(작성 화면 렌더링 재사용) |
| G8 | insait 토큰 `--in-{용도}-{상황}`, 브랜드 `#0d9bdb`, 본문 `#444444` | slate 색, 토큰 없음 | `src/styles/tokens.css` + 앱 껍데기 CSS 토큰화 |
| G9 | 문서 종류(`서식`/`증명서`/`계약서`)별 규칙: 첨부파일(계약서만), 발급 번호(증명서·계약서), 입력 담당 선택(계약서만) | 없음(개념 자체가 없음) | `docKinds.js` 규칙 매트릭스, 팔레트 비활성 사유, 속성 UI, 저장 검증 |
| G10 | 입력 칸 매핑: 텍스트/숫자/날짜/드롭다운/체크박스는 있음, **서명·라디오·여러 줄·링크·첨부파일·고정 문구 없음** | 5종만 존재 | 신규 노드 6종(직렬화·속성·미리보기·인쇄) |
| G11 | 인사잇 데이터 항목 10종(성명·회사명·대표자·회사 주소·부서·직위·입사일·퇴직일·발급일자·발급 번호) = `{{변수}}` + JSON 데이터 바인딩, 회사 직인 = 도장 오버레이, **읽기 전용 자동 채움** | 임의 JSON 키의 `{{변수}}` 칩만 있음 | `insaitDataItems.js` 10종 정의·매핑표·샘플 데이터, 팔레트 그룹, 읽기 전용 표시 |
| G12 | [파일 불러오기]: PDF 위 입력 칸 배치, [직접 작성으로] 전환, 양식 이름·제목 유지, 「고정 문구」 묶음 있고 표·쪽 나누기·샘플 문서 없음 | 없음 | `FileUploadEditor`, 편집기 종류 상태, 고정 문구, PDF 배경 + 절대 좌표 필드 레이어 |
| G13 | 문서 요소(제목과 본문·표·레이아웃·문서 정보·서명란과 결재란)와 샘플 문서 | 워드 툴바로 문단·표만 가능 | 요소 프리셋 삽입 커맨드(`docElements.js`), 샘플 문서 목록 |
| G14 | 기존 양식 [편집]을 어떤 편집기로 열지 **미정 → 사용자에게 묻기** | — | §6 Q1 |

---

## 3. 화면·컴포넌트 설계

### 3.0 정보 구조(IA)와 라우팅

`vue-router`를 추가하지 않는다(외부 의존성 금지). `src/utils/appRoute.js`가 `window.location.pathname + search`를 읽어 화면을 정한다.

| 경로 | 화면 | 비고 |
| --- | --- | --- |
| `/` | 기존 루트 리포트 목록(템플릿 카드) | 기존과 동일 |
| `/?template=<id>` | 기존 루트 템플릿 편집기 바로 열기 | 기존과 동일 (README의 `win-report.pages.dev/?template=withholding` 링크 보존) |
| `/ela/doc-mng` | **문서 양식 관리 목록** (새 기본 진입점 후보) | 쿼리: `?kind=form|certificate|contract&q=검색어` (탭·검색 상태를 주소에 반영해 새로고침 유지) |
| `/ela/doc-mng/register?kind=form` | 문서 양식 관리 위에 **전체화면 편집기 모달**(작성) | 모달은 목록 위 레이어. 닫으면 목록으로 |
| `/ela/doc-mng/edit/<docId>` | 같은 모달(편집) | 새로고침해도 편집 중 양식 복원 |

- `history.pushState`/`replaceState` + `popstate` 리스너로 뒤로가기 지원.
- Vite dev는 SPA fallback이 기본. Cloudflare Pages 직배포는 `public/_redirects`에 `/* /index.html 200` 한 줄을 추가한다(현재 `public/` 없음 → 신설). *(기존 배포 설정이 다르면 이 줄은 조정)*
- 루트 App의 기존 `view` 상태는 라우트 파생 상태(`route.name`)로 바꾸고, 기존 `syncTemplateUrl` 로직은 그대로 쓴다.

### 3.1 문서 양식 관리 목록 화면 (`/ela/doc-mng`)

```
┌──────────────────────────────────────────────────────────────────────────────┐
│  환경설정 > 양식만들기 > 문서 양식 관리                                 [등록] │
│  문서 양식 관리                                                                │
│  서식 · 증명서 · 계약서 양식을 등록하고 관리합니다.                           │
│                                                                                │
│  [전체 8]  서식 3   증명서 2   계약서 3            [🔍 양식 이름으로 검색     ] │
│  ──────────                                                                    │
│  ┌────────────────┐ ┌────────────────┐ ┌────────────────┐ ┌────────────────┐   │
│  │ [증명서]        │ │ [계약서]        │ │ [서식]          │ │ [서식]          │   │
│  │ 재직증명서       │ │ 표준 근로계약서 │ │ 견적서          │ │ 지출결의서      │   │
│  │ 재직 사실을 증명  │ │ 근로기준법 기준  │ │ 거래 견적 안내   │ │ 지출 품의·결의   │   │
│  │ 2026.12.17 수정  │ │ 2026.12.16 수정  │ │ 2026.12.15 수정  │ │ 2026.12.15 수정  │   │
│  │           [편집] │ │           [편집] │ │           [편집] │ │           [편집] │   │
│  └────────────────┘ └────────────────┘ └────────────────┘ └────────────────┘   │
└──────────────────────────────────────────────────────────────────────────────┘
```

| 부품 | 설계 |
| --- | --- |
| 페이지 머리 | 브레드크럼 `환경설정 > 양식만들기 > 문서 양식 관리`(작게, `--in-text-subtler`), 제목 `문서 양식 관리`(20px w600, `--in-text-accent`/`#010101`), 한 줄 설명, 오른쪽 상단 `[등록]`(브랜드 채움 `--in-bg-brand`, 흰 글자, radius `--in-radius-sm`) |
| 탭 | `전체` · `서식` · `증명서` · `계약서` + 각 탭 개수. 활성 탭: `--in-brand` 글자 + 2px 밑줄. `role="tablist"`, 키보드 ←/→ |
| 검색바 | 입력 즉시(200ms 디바운스) **양식 이름 + 설명** 부분일치(대소문자 무시). 지우기 버튼. 결과 없음 문구 "‘oo’에 맞는 양식을 찾지 못했습니다." |
| 그리드 | `display:grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 16px` (`--in-space-4`). 카드: 흰 배경, `1px solid --in-border-default`, radius `--in-radius-md`(12px), hover 시 `--in-elevation-light-3` + 테두리 `--in-border-focus` |
| 카드 내용 | 종류 배지(`서식`=파랑 계열 / `증명서`=초록 계열 / `계약서`=주황 계열, 토큰의 info/success/warning), 양식 이름(15px w600), 설명 1~2줄(말줄임), `수정일 YYYY.MM.DD` + `임시저장` 배지(초안일 때), `[편집]` 버튼(카드 오른쪽 아래) |
| 정렬 | 최근 수정 순(기본). (페이지네이션은 24개 초과 시 표시, 그 전에는 생략) |
| 빈 상태 | 탭에 양식이 없을 때: "등록된 양식이 없습니다. [등록]으로 첫 양식을 만들어 보세요." |
| [등록] 동작 | **서식/증명서/계약서 탭**: 그 종류로 고정해 편집기 모달을 연다(제목 "작성"). **전체 탭**: 종류를 정할 수 없으므로 **`KindPickerDialog`** 를 띄운다 — "만들 문서 종류를 선택하세요" + 3개 선택 카드(서식 · 증명서 · 계약서, 각 한 줄 설명과 종류별 규칙 요약: 첨부파일/발급 번호/입력 담당) → 고르면 그 종류 탭으로 이동하며 편집기 모달을 연다 |
| [편집] 동작 | `docId`로 편집기 모달을 연다(제목 "편집"). **어떤 편집기로 열지는 §6 Q1 결정 뒤 확정** — 설계 기본안은 win-report 직접 작성 편집기 |
| 카드 삭제·복제 | MVP에서는 카드 더보기 메뉴 없이 [편집]만. (삭제는 편집기 `더보기`에서 확인 후) |

컴포넌트: `src/pages/doc-mng/DocMngPage.vue` → `DocMngTabs.vue`, `DocMngSearchBar.vue`, `DocMngGrid.vue`, `DocMngCard.vue`, `KindPickerDialog.vue`.

### 3.2 전체화면 편집기 모달 틀

```
┌───────────────────────────────────────────────────────────────────────────────────────────────┐
│  ←   작성        [ 양식 이름을 입력하세요                  ]   [임시저장] [저장 후 완료] [미리보기] [더보기 ▾] │
├───────────────────────────┬───────────────────────────────────────────────┬─────────────────────────────┤
│  요소 목록                 │ [파일 불러오기] ↶ ↷  ┆ 편집 점선 ☑  특수문자 100% ▾ │  [속성]  [필드 목록]        │
│  ── 기본 항목 ──           │ ┌ B I U S 글자색 … 표 삽입  (기존 워드 툴바) ─┐ │                             │
│   T 텍스트                 │ │                                               │ │                             │
│   # 숫자                   │ │                A4 210 × 297mm                 │ │ 문서에서 요소를 누르면      │
│   D 날짜                   │ │      ┌ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┐     │ │ 여기에서 설정을 바꿀 수     │
│   ▾ 드롭다운               │ │      │  본문 …  [T 텍스트1]   [✍ 서명1] │     │ │ 있습니다                   │
│   ☑ 체크박스               │ │      └ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┘     │ │                             │
│   ◉ 라디오                 │ │                                               │ │ ── 문서 설정 ──             │
│   ¶ 여러 줄                │ └───────────────────────────────────────────────┘ │  · 양식 종류: 계약서(읽기)   │
│   🔗 링크                  │                                                   │  · 도장·워터마크            │
│   ✍ 서명                  │                                                   │  · 데이터(고급 JSON)        │
│   📎 첨부파일  계약서만     │                                                   │                             │
│  ── 인사잇 데이터 항목 ──   │                                                   │                             │
│   성명 · 회사명 · 대표자 …  │                                                   │                             │
│  ── 문서 요소 ──           │                                                   │                             │
│  ── 샘플 문서 ──           │                                                   │                             │
└───────────────────────────┴───────────────────────────────────────────────┴─────────────────────────────┘
```

| 부품 | 설계 |
| --- | --- |
| 껍데기 | `position: fixed; inset: 0; z-index: 100; background: var(--in-bg-white)` 전체화면. `role="dialog" aria-modal="true" aria-label="문서 양식 편집"`. 목록 화면 위 레이어 |
| 상단 바 | 높이 56px, `border-bottom: 1px solid var(--in-border-default)`, 좌우 패딩 16px. 왼쪽부터: `←` 뒤로가기(아이콘 버튼, `aria-label="뒤로"`) · **제목**(`작성` 또는 `편집`, 16px w600, `--in-text-accent`) · **양식 이름 입력**(테두리 없는 입력 + 포커스 시 밑줄 `--in-brand`, placeholder `양식 이름을 입력하세요`, 최대 60자, 필수) · 오른쪽 버튼 무리 |
| `[임시저장]` | 보조 버튼(흰 배경, `1px --in-border-input`, radius `--in-radius-sm`). `status='draft'`로 저장, 편집기 유지, 버튼 옆에 "HH:MM 저장됨" 상태 문구 + toast |
| `[저장 후 완료]` | 주 버튼(`--in-bg-brand`, hover `--in-bg-state-hover`, active `--in-bg-state-active`). 검증 통과 시 `status='done'` 저장 → 모달 닫고 현재 종류 탭 목록으로, toast "양식을 저장했습니다." |
| `[미리보기]` | `PreviewModal`(§3.5)을 연다. 저장하지 않은 현재 편집 내용 기준 |
| `[더보기 ▾]` | 드롭다운(네이티브 `<details>` 패턴 재사용): `HTML 내려받기`, `HTML 복사`, `인쇄 / PDF`, `도장·워터마크 열기`, 구분선, `양식 삭제`(저장된 양식만, 빨간 글자, 확인 대화상자) |
| 뒤로가기 · Esc · 브라우저 이탈 | `dirty=true`면 **이탈 확인 대화상자**: "저장하지 않은 변경이 있습니다. 저장하지 않고 나가시겠습니까?" → `[계속 편집]` / `[저장하지 않고 나가기]` (+ `[임시저장 후 나가기]`). dirty가 없으면 바로 목록으로. `beforeunload`도 dirty일 때 경고 |
| 제목(작성/편집) | 문서가 저장 전이면 `작성`, 저장된 양식을 열면 `편집`. **[파일 불러오기] ↔ [직접 작성으로] 를 오가도 바뀌지 않는다**(AGENTS 요구) |
| 상태(draft) | `DocEditorModal` 안에서 `draft` reactive 객체 하나를 편집하고, 저장 버튼에서만 저장소에 반영. `dirty`는 초기 스냅샷 JSON과의 차이로 계산(참조 비교 아님) |
| 키보드 | `Ctrl/Cmd+S` = 임시저장, `Esc` = 선택 해제(요소 선택 중) → 없으면 이탈 확인 |
| 토스트 | 기존 `.toast` 패턴 재사용(하단 중앙, 2.6초) |

### 3.3 편집기 본문 3단 구조

`display:grid; grid-template-columns: 268px minmax(0,1fr) 336px; height: calc(100vh - 56px)` — 기존 `.workspace`(264/1fr/336)와 거의 같아 토큰만 입혀 재사용한다.

#### 3.3.1 왼쪽 요소 목록 (`ElementPalette.vue`)

묶음 순서(직접 작성 모드): **기본 항목 → 인사잇 데이터 항목 → 문서 요소 → 샘플 문서**.

항목 하나의 모양: `[아이콘 20px] 이름(13px w500) / 짧은 설명(11px, --in-text-subtler)` + 오른쪽 끌기 손잡이(⠿). 높이 36px, hover `--in-bg-subtler`, 활성(배치 대기) `--in-bg-accent-subtle` + 테두리 `--in-brand`.

| 묶음 | 항목 | 연결 노드/동작 | 서식 | 증명서 | 계약서 | 파일 불러오기 |
| --- | --- | --- | --- | --- | --- | --- |
| 기본 항목 | 텍스트 | `formText` (기존) | ✓ | ✓ | ✓ | ✓ |
|  | 숫자 | `formNumber` (기존) | ✓ | ✓ | ✓ | ✓ |
|  | 날짜 | `formDate` (기존) | ✓ | ✓ | ✓ | ✓ |
|  | 드롭다운 | `formSelect` (기존, 라벨 통일) | ✓ | ✓ | ✓ | ✓ |
|  | 체크박스 | `formCheckbox` (기존) | ✓ | ✓ | ✓ | ✓ |
|  | 라디오 | `formRadio` (신규) | ✓ | ✓ | ✓ | ✓ |
|  | 여러 줄 | `formTextarea` (신규) | ✓ | ✓ | ✓ | ✓ |
|  | 링크 | `formLink` (신규) | ✓ | ✓ | ✓ | ✓ |
|  | 서명 | `formSignature` (신규) | ✓ | ✓ | ✓ | ✓ |
|  | 첨부파일 | `formAttachment` (신규) | **비활성** "첨부파일은 계약서에서만 쓸 수 있습니다" | **비활성** 같은 사유 | ✓ | ✓ |
| 인사잇 데이터 항목 | 성명 · 회사명 · 대표자 · 회사 주소 · 부서 · 직위 · 입사일 · 퇴직일 · 발급일자 | `{{변수}}` 삽입 (읽기 전용, "자동 채움" 배지) | ✓ | ✓ | ✓ | ✓ |
|  | 발급 번호 | `{{발급번호}}` 삽입 (읽기 전용) | **비활성** "발급 번호는 증명서·계약서에서만 쓸 수 있습니다" | ✓ | ✓ | ✓ |
|  | 회사 직인 | 도장 오버레이(법인직인) 추가/표시. 읽기 전용 | ✓ | ✓ | ✓ | ✓ |
| 문서 요소 | 제목과 본문 | 제목(h1/h2)+부제+본문 프리셋 삽입 | ✓ | ✓ | ✓ | ✓ |
|  | 표 | 행×열 선택 미니 팝오버 → 표 삽입(머리글 행) | ✓ | ✓ | ✓ | **항목 없음** |
|  | 레이아웃 | `쪽 나누기`(`docPageBreak`), `가로 구분선` | ✓ | ✓ | ✓ | **쪽 나누기 없음**(구분선만) |
|  | 문서 정보 | 문서명·문서번호·작성일 2열 정보 표 프리셋 | ✓ | ✓ | ✓ | ✓ |
|  | 서명란과 결재란 | `서명란`(서명 칸 1개), `결재란`(5단 결재선 표) 프리셋 | ✓ | ✓ | ✓ | ✓ |
| 샘플 문서 | 재직증명서(증명서), 표준 근로계약서(계약서), 위임장(서식) | 클릭 시 본문에 샘플 HTML 삽입 | 종류 불일치 항목 **비활성** "재직증명서는 증명서에서만 넣을 수 있습니다" | 〃 | 〃 | **묶음 없음** |
| (파일 불러오기 전용) | **고정 문구** 묶음 | `fixedText` 박스 배치 (아래 표 참조) | — | — | — | ✓ |
|  |  |  |  |  |  |  |

- **파일 불러오기 모드의 왼쪽 목록**: `기본 항목 → 인사잇 데이터 항목 → 고정 문구 → 문서 요소(표·쪽 나누기 제외)`. **샘플 문서 묶음과 표·쪽 나누기 항목은 아예 없다**(AGENTS: "표 · 쪽 나누기 · 샘플 문서는 없다"). 종류 규칙에 걸리는 항목(첨부파일·발급 번호)은 그대로 **비활성 + 사유**를 보인다.
- **사용 불가 항목 표시**: `opacity:.45; cursor:not-allowed; aria-disabled="true"`. 이름 아래에 사유를 **작은 글씨로 그대로 보여 준다**(`title` 툴팁만으로 숨기지 않음). 클릭·드래그 모두 막고, 클릭 시 토스트로 사유를 다시 안내.
- **배치 상호작용**:
  - 클릭 → **배치 대기(armed)**: 항목이 활성 표시되고, 캔버스 위에 안내 배너 "문서에서 놓을 위치를 클릭하세요 · Esc 취소". 캔버스 클릭 좌표(`posAtCoords`)에 노드 삽입 → 자동 선택 + 오른쪽 [속성] 탭. `Esc`·다른 항목 클릭으로 해제.
  - 드래그 → 기존 `DRAG_MIME`(`application/x-vue-report-component`)에 `{kind:'element', nodeName}` / `{kind:'variable', key}` / `{kind:'preset', presetId}` payload로 확장, 기존 `placeFormNode`/`findValidInlinePos` 재사용.
  - 변수·프리셋은 커서 위치에 텍스트/HTML 삽입.
- 루트 편집기의 기존 `ComponentPalette`는 손대지 않는다(위 G 주의: `app.smoke.test.js` 기대값 보존).

#### 3.3.2 가운데 A4 캔버스

- **1번째 줄 — insait 캔버스 도구 막대(`CanvasToolbar.vue`)**: 높이 44px, 흰 배경, `border-bottom: 1px --in-border-default`.
  - 왼쪽: `[파일 불러오기]`(직접 작성 모드) / `[직접 작성으로]`(파일 모드) — 보조 버튼. 그 옆에 현재 편집기 종류를 알리는 작은 문구(예: `A4 직접 작성` / `PDF 배경 · 파일명.pdf`).
  - `↶ 실행 취소` / `↷ 다시 실행` — 기존 `editor.can().undo()/redo()` 사용, 비활성 시 `--in-text-disabled`.
  - `편집 점선` 토글 버튼(스위치 모양): 켜면 캔버스에 `is-guides` 클래스 → 표 바깥 테두리·빈 입력 칸·문단 블록·여백 경계를 `1px dashed --in-border-focus`(#b3e5f8) 점선 가이드로 보여 준다. **편집 모드에서만**, 인쇄·미리보기에서는 안 보임.
  - `특수문자` 팝오버: 문자 그리드(8열) 클릭 → 커서 위치에 삽입. 수록 예: `㈜ ㉾ ① ② ③ ④ ⑤ ⑥ ⑦ ⑧ ⑨ ⑩ ☎ ✉ ㎡ ㎥ ㎏ ℃ ℉ ± × ÷ ≤ ≥ ≠ ± → ← ↑ ↓ ○ ● □ ■ △ ▲ ☆ ★ ※ · ㆍ 「」 『』 《》 〈〉 〔〕 【】`
  - `확대 비율` 셀렉트: `50% · 75% · 100% · 125% · 150%` (기본 100%). `.sheet-scroll` 안의 스케일 래퍼에 CSS `zoom`(Chromium/Safari/Firefox 126+ 지원) 적용, 100% 미만은 시트 가운데 정렬. 확대해도 좌표 계산은 `posAtCoords`가 DOM 좌표를 쓰므로 그대로 동작.
  - (우측 끝) 선택 요소 삭제 버튼은 두지 않음 — 속성 탭/칩 × 재사용.
- **2번째 줄 — 기존 워드 툴바(`EditorToolbar.vue`)**: 직접 작성 모드에서만 표시. 실행취소/다시실행 그룹은 1번째 줄로 옮기므로 제거, 나머지(문단 스타일 · B/I/U/S · 글자색/형광펜 · 정렬 · 목록 · 표 삽입/편집 · 셀 서식)는 그대로 두고 토큰으로 색만 맞춘다. 파일 불러오기 모드에서는 숨김.
- **캔버스 본체**: 배경 `--in-bg-subtler`(#f5f5f5), 스크롤 영역 중앙에 기존 `.a4-sheet`(210×297mm, 패딩 15mm, 흰 종이, 그림자 `--in-elevation-light-3`). 워터마크 레이어 → `EditorContent` → 도장 레이어 순서는 기존 그대로.
- 새 문서 초기 내용: 기존 `BLANK_TEMPLATE_HTML`처럼 제목 `새 문서` + 안내 문단.
- 빈 입력 칸 배치 힌트: 요소를 배치 대기 중일 때 시트 위에 십자 커서(`cursor: copy`)와 상단 배너.

#### 3.3.3 오른쪽 패널 — `[속성]` / `[필드 목록]`

탭 바는 기존 `.panel-tabs` 패턴, 2개 탭: `속성` · `필드 목록`(활성 밑줄 `--in-brand`).

**[속성] 탭**

| 선택 상태 | 내용 |
| --- | --- |
| 아무것도 안 골랐을 때 | 가운데 정렬 안내 문구 **정확히**: `문서에서 요소를 누르면 여기에서 설정을 바꿀 수 있습니다` (`--in-text-subtler`, 13px). 그 아래 `문서 설정` 접이식 섹션: ① 양식 종류(읽기 전용 배지 + 규칙 한 줄) ② 도장·워터마크(기존 `OverlayPanel`을 컴팩트하게) ③ 입력 데이터(인사잇 샘플 값 읽기 전용 표 + `JSON 데이터(고급)` 접이식 편집기 — 기존 JSON 편집기 재사용) |
| 입력 칸 선택 | 섹션 1 `기본`: 필드 이름(변수명, 중복 검사, 바꾸면 `fieldValues` 키도 이동 — 기존 `updateSelectedAttrs` 로직), 필수 체크(`required`) , `입력 담당`(계약서만 라디오: `회사` / `받는 사람`; 서식·증명서는 **비활성 + 사유** "서식·증명서는 모든 칸을 받는 사람이 채웁니다"), `안내문구`, `너비(px)`. 섹션 2 `종류별`: 텍스트=안내문구/너비, 숫자=같음, 날짜=너비, 드롭다운=옵션(한 줄에 하나)+안내문구, 체크박스=라벨, 라디오=옵션(한 줄에 하나)+배치(가로/세로), 여러 줄=안내문구+행 수, 링크=안내문구(기본 `https://`), 서명=서명자 안내문구·상자 크기(가로×세로 px), 첨부파일=허용 확장자·최대 개수(기본 1). 맨 아래 `[이 칸 삭제]`(빨간 보조 버튼) |
| 표 셀 선택 | 기존 셀 서식 안내 또는 "표를 선택했습니다" + 행·열 추가/삭제 버튼(워드 툴바와 같은 명령) — 최소 구현은 빈 상태와 같은 안내 |
| 도장(오버레이) 선택 | 기존 도장 속성(위치·크기·투명도·회전·도장 종류·이미지) — `OverlayPanel` 그대로 |
| 인사잇 변수(`{{변수}}`) 선택 | 읽기 전용 안내: "자동으로 채워지는 항목입니다" + 사용된 변수 이름. 편집 불가 |

**[필드 목록] 탭**

- 상단 요약: `총 N개`.
- 그룹(누가 채우는지): 
  - **계약서**: `회사가 입력 (n)` / `받는 사람이 입력 (n)` — 필드의 `owner` 속성으로 분류.
  - **서식·증명서**: `받는 사람이 입력 (n)` 한 그룹만.
  - **자동 채움 (읽기 전용) (n)**: 문서에서 사용한 인사잇 데이터 항목(중복 제외) + 회사 직인. 입력 칸 개수에는 세지 않고 따로 표시.
- 각 행: 종류 배지(텍스트/숫자/…/서명/첨부파일) + 표시 이름(필드 이름, 비었으면 `(이름 없음)`) + 필수 `*`. 클릭 → 캔버스에서 해당 노드 선택 + 스크롤.
- `고정 문구`는 입력 칸이 아니므로 목록에서 제외.
- 개수는 노드 수 기준(같은 필드 이름이 여러 번 나오면 각각? → **노드 인스턴스 수**로 센다. 단 자동 채움 변수는 이름 기준 중복 제거).

### 3.4 `[파일 불러오기]` ↔ `[직접 작성으로]`

- 편집기 상태 `draft.editorType: 'direct' | 'file'`. 상단 제목(작성/편집)과 `draft.name`은 **editorType과 무관**하므로 전환해도 그대로다.
- **[파일 불러오기]**: 직접 작성 모드 도구 막대의 버튼 → `<input type="file" accept="application/pdf">` → 1개 선택(다중 아님, MVP). 선택하면 `draft.file = { background: {name,size,type}, fields: [], fixed: [] }` 생성·교체 후 `editorType='file'`. 이미 직접 작성 내용이 있어도 **지우지 않고 `draft.direct`에 그대로 보관**(돌아올 때 복원). 같은 파일을 다시 올리면 확인 "올린 파일을 바꾸겠습니까? 이 파일 위에 배치한 칸은 지워집니다."
- **파일 불러오기 편집기(`FileUploadEditor.vue`)**:
  - 가운데: PDF 배경 레이어 `<iframe :src="blobUrl" title="올린 PDF">` (브라우저 내장 PDF 뷰어. pdf.js 같은 외부 라이브러리 없이 가장 가볍게 보여 주는 방법) 위에 **절대 좌표 입력 칸 레이어** `.file-field-layer`(A4 비율 `210:297`, `position:relative`). 칸 좌표는 상자 기준 % (`x`, `y`, `width`, `height`) — 기존 도장 오버레이 좌표 방식과 동일. 배치: 왼쪽에서 항목 클릭(배치 대기) → PDF 위 원하는 곳 클릭 → 그 자리에 칸 생성. 끌어서 이동, 모서리 손잡이로 크기 조절(최소 40×24px). 다중 페이지는 MVP에서 1쪽(첫 페이지) 기준으로 두고 PDF 뷰어 스크롤은 그대로 허용.
  - 왼쪽: §3.3.1의 파일 모드 목록(`고정 문구` 묶음 포함, `표`·`쪽 나누기`·`샘플 문서` 없음).
  - 오른쪽: 같은 [속성]/[필드 목록]. [속성]은 선택한 박스의 위치(x/y %), 크기(w/h %), 칸 속성(필드 이름·안내문구·필수·담당…), 삭제. 아무것도 안 골랐으면 같은 안내 문구 + 문서 설정(파일명·크기·다른 파일로 바꾸기).
  - **[직접 작성으로]**: 도구 막대 버튼(또는 도구 막대 왼쪽) → `editorType='direct'`로 전환, `draft.direct`의 본문·필드값 복원, 이름·제목 유지. 다시 파일 모드로 가면 `draft.file`도 그대로.
- **고정 문구(`fixedText`)**: 파일 모드 왼쪽 `고정 문구` 묶음의 항목을 배치하면 PDF 위에 **입력이 아니라 고정된 글자 상자**가 생긴다. 속성: 문구(text), 글자 크기, 굵게, 정렬, 색, 위치·크기. 인사잇 데이터 변수와 조합된 문구(예: `{{회사명}} 대표이사`)도 텍스트에 넣을 수 있다.
- **PDF 보관**: localStorage에는 파일 메타(이름·크기·형식)만, 실제 PDF Blob은 IndexedDB `win-report-doc-mng-files`(key = docId)에 저장(`src/utils/docFileStore.js`). Blob URL은 편집기 안에서만 생성·해제.
- **인쇄·HTML 내보내기(파일 모드)**: 외부 라이브러리 없이는 HTML/인쇄에 PDF 배경을 올릴 수 없다 → MVP에서는 파일 모드 문서의 `인쇄/HTML 내보내기`를 **비활성 + 안내**(“파일 불러오기 양식은 화면 배치와 저장까지 지원합니다”)로 두고, §6 Q5로 확인. 직접 작성 모드 문서는 기존 인쇄·HTML 내보내기를 그대로 쓴다.

### 3.5 미리보기 모달 (`PreviewModal.vue`)

- 편집기 상단 `[미리보기]` → 화면 가운데 큰 모달(최대 900px 폭, 높이 88vh, `--in-bg-modal-dim` 배경, radius `--in-radius-lg` 16px). 머리: `작성 화면 미리보기` + `[닫기]`.
- 본문: **작성 화면(문서를 받는 사람이 채우는 화면)을 그대로 렌더링** — `renderReportHtml(html, { jsonData: 인사잇 샘플 데이터, fieldValues })` 결과를 A4 시트에 넣고, 실제 `<input>/<select>/<textarea>/<label>` 컨트롤로 동작(기존 `mode='preview'`의 `onPreviewInput` 로직 재사용). 인사잇 데이터 항목·회사 직인은 자동 채움 값·도장으로 표시. 파일 모드면 PDF + 칸 레이어.
- 미리보기에서 입력한 값은 임시로 `fieldValues`에 반영(저장은 하지 않음). 인쇄 버튼은 두지 않거나 더보기와 동일하게 제공.

### 3.6 디자인 토큰 (`--in-*`)

insait 공개 CSS(`/assets/index-b83n7HXw.css`)에서 확인한 실제 선언 367개 중, 화면 재현에 쓸 핵심 값. **공개 CSS에는 테마 2종(초록 계열 `--in-green-*` / 파랑 계열 `--in-iblue-*`)이 함께 들어 있고 `--in-brand`가 두 번 정의된다.** AGENTS가 지정한 브랜드 `#0d9bdb`는 `--in-iblue-600` = `--in-blue-600` 이므로 **파랑(iblue) 계열을 기본 브랜드**로 쓰고 초록 계열 값은 가져오지 않는다.

| 토큰 | 값 | 쓰는 곳 |
| --- | --- | --- |
| `--in-brand-50` | `#e1f5fc` | 선택된 항목 옅은 배경 |
| `--in-brand-100` | `#b3e5f8` | 포커스 링 옅은 선 |
| `--in-brand-500` | `#13a9e9` | hover 강조 |
| `--in-brand-600` | `#0d9bdb` | **브랜드 기본** (`--in-brand`) |
| `--in-brand-700` | `#0488c7` | 버튼 hover (`--in-bg-state-hover`) |
| `--in-brand-800` | `#0477b3` | 버튼 active (`--in-bg-state-active`) |
| `--in-brand-900` | `#005892` | 브랜드 진한 글자 |
| `--in-text-accent` | `#010101` | 제목 글자 |
| `--in-text-default` | `#444` | **본문 글자 기본** |
| `--in-text-subtle` | `#565656` | 보조 글자 |
| `--in-text-subtler` | `#7c7c7c` | 설명·placeholder·비활성 글자 |
| `--in-text-white` | `#fff` | 브랜드 버튼 글자 |
| `--in-text-error` | `#e33131` | 오류·삭제 |
| `--in-text-success` | `#117f53` | 증명서 배지·성공 |
| `--in-text-warning` | `#ed6c02` | 계약서 배지·경고 |
| `--in-bg-default` | `#fbfbfb` | 페이지 바탕 |
| `--in-bg-subtler` | `#f5f5f5` | 캔버스 바탕·hover |
| `--in-bg-white` | `#fff` | 패널·모달·카드 |
| `--in-bg-brand` | `var(--in-brand)` | 주 버튼 |
| `--in-bg-accent-subtle` | `#e8f1f466` | 배치 대기 항목 배경 |
| `--in-bg-modal-dim` | `#00000080` | 모달 뒤 어두운 막 |
| `--in-bg-state-disabled` | `#d9d9d9` | 비활성 버튼 바탕 |
| `--in-border-default` | `#e2e2e2` | 패널 구분선·카드 테두리 |
| `--in-border-subtle` | `#efefef` | 옅은 구분선 |
| `--in-border-bold` | `#7c7c7c` | 강조 테두리 |
| `--in-border-input` | `#9e9e9e` | 입력·보조 버튼 테두리 |
| `--in-border-focus` | `#b3e5f8` | 포커스 링·편집 점선 |
| `--in-border-error` | `#e33131` | 오류 테두리 |
| `--in-border-success` / `--in-border-warning` | `#117f53` / `#ed6c02` | 종류 배지 테두리 |
| `--in-bg-info-default` | `#e1f5fc4d` | 서식 배지 바탕 |
| `--in-bg-accent-subtlest` | `#00accc08` | 안내 배너 바탕 |
| `--in-radius-xxs` / `xs` / `sm` / `m` / `md` / `lg` / `full` | `2 / 4 / 8 / 8 / 12 / 16 / 9999 px` | 버튼 xs·입력 sm·카드 md·모달 lg |
| `--in-space-1` … `12`, `16`, `20` | `4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80 px` | 여백 전반 |
| `--in-elevation-light-2` / `-3` / `-4` | `0 2px 4px #566ab10d` / `0 4px 10px #00000014` / `0 6px 10px 4px #00000014, 0 1px 3px #00000029` | 카드 hover / 모달 |
| `--in-focused` | `0 0 0 2px #b3e5f8` | 입력 포커스 링 |
| 타이포(`--in-body-*`) | sm 12/18 · md 13/20 · lg 14/21 · xl 15/23 · 2xl 16/24 · 3xl 20/30 | 라벨·설명·본문·제목 |

- **정의 위치**: `src/styles/tokens.css`를 새로 만들어 `src/main.js`에서 `style.css`보다 먼저 import. `:root { --in-brand: var(--in-brand-600); ... }` 별칭까지 insait과 같은 이름으로 둔다. (화면 토큰은 인쇄·내보내기용 `exportCss.js`에 넣지 않는다 — 내보내기 문서는 앱 껍데기를 쓰지 않는다.)
- **치환 원칙**: 앱 껍데기(루트 목록·문서 양식 관리·모달·패널·툴바·버튼·입력)만 토큰으로 바꾼다. **A4 종이 안의 문서 스타일(`.report-content`, `.doc-*`, `.pf-*` 인쇄 모양)은 기존 값 유지** — 국세청 서식 재현 좌표·폰트가 흔들리면 안 된다.
- 기존 색 → 토큰 대응 예: `#0f172a` → `--in-text-default`, `#64748b` → `--in-text-subtler`, `#e2e8f0`(테두리) → `--in-border-default`, `#f1f5f9`/`#e2e8f0`(바탕) → `--in-bg-subtler`, `#2563eb`(주 버튼) → `--in-bg-brand`, `border-radius: 12px` → `--in-radius-md`.
- 폰트는 기존 스택(`'Pretendard','Noto Sans KR','Malgun Gothic','Apple SD Gothic Neo', sans-serif`) 유지(외부 폰트 파일 추가 없음 — insait 공개 CSS의 `@font-face` 파일을 새로 가져오지는 않고 이름만 같은 스택 사용). 필요하면 실측 후 `font-family` 이름만 조정.

### 3.7 신규 파일·컴포넌트 구성도

```
src/
  styles/tokens.css                 (신규) --in-* 토큰 :root
  utils/appRoute.js                 (신규) 경로 파싱·동기화
  editor/createEditorExtensions.js  (신규) Tiptap 확장 목록 팩토리 (App.vue에서 추출)
  composables/useDocEditor.js       (신규) 편집기 생성·삽입·드롭·선택·속성·오버레이 핸들러
  pages/doc-mng/
    DocMngPage.vue                  (신규) 목록 화면
    DocMngTabs.vue / DocMngSearchBar.vue / DocMngGrid.vue / DocMngCard.vue
    KindPickerDialog.vue            (신규) 전체 탭 [등록] 종류 선택
    DocEditorModal.vue              (신규) 전체화면 모달 껍데기 + draft 상태
    DocEditorTopbar.vue             (신규) 뒤로가기·제목·이름·[임시저장][저장 후 완료][미리보기][더보기]
    ElementPalette.vue              (신규) 왼쪽 4묶음 + 비활성 사유 + 배치 대기
    CanvasToolbar.vue               (신규) 파일 전환·undo/redo·편집 점선·특수문자·확대
    EditorCanvas.vue                (신규) A4 캔버스 + EditorContent + 점선 가이드
    FileUploadEditor.vue            (신규) PDF 배경 + 절대 좌표 칸 레이어
    PropertiesPanel.vue             (신규) [속성] 탭
    FieldListPanel.vue              (신규) [필드 목록] 탭
    PreviewModal.vue                (신규) 작성 화면 미리보기
    ConfirmLeaveDialog.vue          (신규) 저장 안 한 변경 이탈 확인
  data/
    docKinds.js                     (신규) 서식/증명서/계약서 규칙 매트릭스
    insaitDataItems.js              (신규) 인사잇 데이터 항목 10종 + 샘플 데이터
    docFieldMeta.js                 (신규) 신규 6종 노드 메타 + ALL_FIELD_META
    elementCatalog.js               (신규) 왼쪽 묶음·항목·가용성 판정
    docElements.js                  (신규) 문서 요소 프리셋 HTML 빌더 + 샘플 문서
    docMngStore.js                  (신규) localStorage CRUD + 시드
  utils/
    docValidation.js                (신규) 저장 검증(이름·종류 규칙·필드)
    docFileStore.js                 (신규) IndexedDB PDF Blob 보관
  styles/doc-mng.css                (신규) 목록·모달·3단 레이아웃 CSS (style.css 비대화 방지)
public/_redirects                   (신규) SPA 딥링크 fallback (Cloudflare Pages)
```

---

## 4. 데이터 모델·신규 노드·문서 종류별 규칙

### 4.1 문서 양식(`formDoc`) 스키마

```js
// localStorage: 'win-report.docMng.v1' → { version: 1, docs: [formDoc, ...] }
{
  id: 'doc_1734490000000_a1b2',   // crypto.randomUUID() 우선, 폴백 타임스탬프+랜덤
  kind: 'form' | 'certificate' | 'contract',   // 서식 / 증명서 / 계약서
  name: '재직증명서',             // 양식 이름(필수, ≤ 60자, 목록 내 중복 불가)
  description: '재직 사실을 증명하는 서식',      // 목록 카드 설명(선택)
  status: 'draft' | 'done',       // 임시저장 / 저장 후 완료
  editorType: 'direct' | 'file',  // 마지막으로 쓰던 편집기
  direct: {
    html: '<h1>…</h1>',          // Tiptap getHTML() — 값 칸은 data-pf-node HTML
    jsonData: { /* 인사잇 샘플 + 사용자 추가 키 */ },
    fieldValues: { /* 필드 이름 → 값 */ }
  },
  file: null | {
    background: { name: '계약서.pdf', size: 123456, type: 'application/pdf' }, // Blob은 IndexedDB
    fields: [ /* { id, type, x, y, width, height, attrs } — 좌표는 % (0~100) */ ],
    fixed:  [ /* { id, text, x, y, width, height, fontSize, bold, align, color } */ ]
  },
  overlay: { showStamp: false, stamps: [], showWatermark: false, watermark: {…} }, // 기존 overlayState 형태
  createdAt: '2026-12-17T06:50:00.000Z',
  updatedAt: '2026-12-17T06:50:00.000Z',
  completedAt: null | 'ISO문자열'
}
```

- 필드 정의(목록·개수·담당)는 별도로 저장하지 않고 **`direct.html`(또는 `file.fields`)에서 파생**한다(단일 출처). 필드 이름 변경 시 `fieldValues` 키 이동은 기존 `updateSelectedAttrs` 로직.
- **시드(첫 실행)**: 저장소가 비어 있으면 데모 양식 4개를 넣는다 — `서식: 견적서`, `서식: 지출결의서`, `증명서: 재직증명서`(신규 소형 HTML), `계약서: 표준 근로계약서`. 기존 템플릿 HTML을 복사해 `kind`만 붙인다(원본 `templates.js`는 안 바꿈). 시드는 `docMngStore`의 `SEED_VERSION`으로 한 번만.
- **용량**: HTML·JSON은 수 KB라 localStorage 충분. PDF는 IndexedDB.

### 4.2 문서 종류별 규칙 매트릭스 (`src/data/docKinds.js`)

| 규칙 | 서식 (`form`) | 증명서 (`certificate`) | 계약서 (`contract`) | 구현 위치 |
| --- | --- | --- | --- | --- |
| `첨부파일` 칸(받는 사람이 서명할 때 파일을 올림) | ❌ 못 씀 | ❌ 못 씀 | ✅ 씀 | 왼쪽 목록 비활성+사유 / 저장 검증 |
| `발급 번호` 칸(발급·수락 때 번호가 붙음) | ❌ 못 씀 | ✅ 씀 | ✅ 씀 | 왼쪽 목록 비활성+사유 / 저장 검증 |
| 칸마다 `입력 담당(회사 / 받는 사람)` 고르기 | ❌ 없음, 모두 **받는 사람** | ❌ 없음, 모두 **받는 사람** | ✅ 있음(기본 받는 사람) | 속성 탭 라디오 비활성+사유 / 필드 목록 그룹 |
| 인사잇 데이터 항목 · 회사 직인 | 자동 채움 · **읽기 전용** | 〃 | 〃 | 변수 삽입·오버레이, 속성 편집 차단 |
| 샘플 문서 | 종류 일치 샘플만 활성 | 〃 | 〃 | 왼쪽 목록 비활성+사유 |
| 파일 불러오기 편집기에서 표 · 쪽 나누기 · 샘플 문서 | 항목 없음 | 항목 없음 | 항목 없음 | `elementCatalog`가 file 모드에서 제외 |

```js
export const DOC_KINDS = {
  form:        { id: 'form',        label: '서식',   allowAttachment: false, allowIssueNo: false, ownerSelectable: false, tone: 'info' },
  certificate: { id: 'certificate', label: '증명서', allowAttachment: false, allowIssueNo: true,  ownerSelectable: false, tone: 'success' },
  contract:    { id: 'contract',    label: '계약서', allowAttachment: true,  allowIssueNo: true,  ownerSelectable: true,  tone: 'warning' },
}
// 사유 문구는 한 곳에서 만든다:
//   attachment: '첨부파일은 계약서에서만 쓸 수 있습니다'
//   issueNo:    '발급 번호는 증명서·계약서에서만 쓸 수 있습니다'
//   owner:      '서식·증명서는 모든 칸을 받는 사람이 채웁니다'
```

### 4.3 입력 칸 노드 공통 속성 + 기존 5종

기존 5종(`formText`, `formNumber`, `formSelect`, `formDate`, `formCheckbox`)은 `FormFieldNodes.js`의 인라인 atom 노드 구조(`group:'inline', inline:true, atom:true, selectable:true`, NodeView = `FormFieldView.vue`)를 그대로 쓰고, 공통 속성만 더한다.

| 공통 속성 | 기본값 | 직렬화(HTML) | 설명 |
| --- | --- | --- | --- |
| `field` | `''` → 삽입 시 자동 이름(`텍스트1` …) | `data-pf-field="…"` | 필드 이름. 문서 내 유일 |
| `required` | `false` | `data-pf-required="true"` (false면 생략) | 필수 입력 |
| `owner` | `'recipient'` | `data-pf-owner="company"` (recipient면 생략) | 입력 담당. 계약서에서만 `company` 가능, 나머지는 저장 시 `recipient`로 정규화 |
| `width` | 종류별 | `style="width: …px"` | 기존과 동일 |

- 기존 템플릿 HTML에는 `data-pf-required`/`data-pf-owner`가 없으므로 `parseHTML` 기본값으로 자연 호환된다(기존 테스트 영향 없음).
- 필드 이름 접두사(`COMPONENT_META`/`docFieldMeta`의 `fieldPrefix`): 서명→`서명`, 라디오→`라디오`, 여러 줄→`여러줄`, 링크→`링크`, 첨부파일→`첨부파일`, 고정 문구→`고정문구`.

### 4.4 신규 6종 입력 칸 노드 스펙

모두 `src/extensions/FormFieldNodes.js`에 추가(또는 같은 export `FORM_EXTENSIONS`로 합류). `renderHTML` 결과가 그대로 **미리보기·인쇄·HTML 내보내기**에 쓰이는 실제 컨트롤이고, `renderReportHtml`의 `applyFieldValues`가 값을 채운다. 편집 모드에서는 `FormFieldView.vue` 배지(칩)로 보인다.

| 노드 | insait 이름 | 형태 | 속성(기본값) | `parseHTML` | `renderHTML` (직렬화) | 값(`fieldValues[field]`)·미리보기 | 사용 가능 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `formSignature` | 서명 | 인라인 atom | `field`, `label:'서명'`, `width:'160px'`, `height:'56px'`, `required`, `owner` | `span[data-pf-node="formSignature"]` | `<span class="pf-signature" data-pf-node="formSignature" data-pf-field="서명1" data-pf-label="서명" style="width:160px;height:56px"><span class="pf-signature__box"></span><span class="pf-signature__label">서명</span></span>` | 값: 서명 PNG dataURL(또는 빈 문자열). 미리보기: 상자를 누르면 작은 서명 패드 모달(pointer로 그리기 → `toDataURL('image/png')` → `fieldValues[field]`, 지우기). 인쇄: 값이 있으면 `applyFieldValues`가 `<img class="pf-signature__img" src="…" alt="서명">` 삽입, 없으면 빈 상자 | 모든 종류·모든 편집기 |
| `formRadio` | 라디오 | 인라인 atom | `field`, `options:['옵션 1','옵션 2']`, `direction:'horizontal'`, `required`, `owner` | `span[data-pf-node="formRadio"]` | `<span class="pf-radio-group" data-pf-node="formRadio" data-pf-field="라디오1" data-pf-options="남성|여성" data-pf-direction="horizontal"><label class="pf-radio"><input type="radio" name="pf-라디오1" value="남성" data-pf-radio="라디오1" data-pf-field="라디오1"><span>남성</span></label>…</span>` | 값: 선택한 옵션 문자열. 미리보기: 같은 `name="pf-<field>"`로 하나만 선택 → `change`에서 `fieldValues[field]=value`. 인쇄: 선택 옵션에 `checked` | 모든 종류 |
| `formTextarea` | 여러 줄 | 인라인 atom | `field`, `placeholder:'내용을 입력하세요'`, `width:'320px'`, `rows:3`, `required`, `owner` | `textarea[data-pf-node="formTextarea"]` | `<textarea class="pf-control pf-textarea" data-pf-node="formTextarea" data-pf-field="여러줄1" placeholder="내용을 입력하세요" rows="3" style="width:320px"></textarea>` | 값: 문자열. `applyFieldValues`가 이미 `TEXTAREA.textContent`로 채움(기존 분기 재사용). 미리보기 `input` → 값 반영 | 모든 종류 |
| `formLink` | 링크 | 인라인 atom | `field`, `placeholder:'https://'`, `width:'220px'`, `required`, `owner` | `input[data-pf-node="formLink"]` | `<input type="url" class="pf-control pf-link" data-pf-node="formLink" data-pf-field="링크1" placeholder="https://" style="width:220px">` | 값: URL 문자열. 미리보기: `input[type=url]`. 인쇄: `value` 속성으로 채워진 입력 상자(또는 값이 있으면 `a.pf-link__text` 링크로 — **선택: 인쇄는 입력 상자 유지, HTML 내보내기는 링크**) | 모든 종류 |
| `formAttachment` | 첨부파일 | 인라인 atom(표시는 inline-block) | `field`, `label:'첨부파일'`, `accept:'.pdf,.jpg,.jpeg,.png,.hwp,.hwpx,.docx'`, `maxCount:1`, `required`, `owner` | `label[data-pf-node="formAttachment"]` | `<label class="pf-attachment" data-pf-node="formAttachment" data-pf-field="첨부파일1" data-pf-accept="…" data-pf-max="1"><input type="file" class="pf-attachment__input" accept="…"><span class="pf-attachment__button">파일 선택</span><span class="pf-attachment__name">선택된 파일 없음</span></label>` | 값: `[{name,size,type}]` 메타 배열(파일 내용 아님 — localStorage 용량 보호. 실제 파일은 받는 사람 브라우저에서만). 미리보기 `change` → 개수/확장자 검사 → 파일 이름 표시. 인쇄: 파일 이름 글자만(없으면 빈 상자) | **계약서만** (서식·증명서 비활성+사유) |
| `fixedText` | 고정 문구 | 직접 작성: 인라인 atom(팔레트 비노출) / 파일 모드: 절대 좌표 박스(같은 HTML 템플릿) | `field`(자동 `고정문구1`), `text:'내용을 입력하세요'`, `width:'auto'`, `align:'left'`, `fontSize:'10.5pt'`, `bold:false`, `color:'#444444'` | `[data-pf-node="fixedText"]` | `<span class="pf-fixed" data-pf-node="fixedText" data-pf-field="고정문구1" style="font-size:10.5pt;color:#444444;text-align:left">내용을 입력하세요</span>` (파일 모드는 같은 요소에 `position:absolute; left:x%; top:y%; width:…%`) | 입력값 없음(고정 글자). `{{변수}}`가 들어 있으면 `substituteVariables`가 치환 | 파일 불러오기 모드 전용(「고정 문구」 묶음) |

추가로 **문서 요소용 노드 2개**(입력 칸은 아님):

| 노드 | 이름 | 형태 | HTML | 비고 |
| --- | --- | --- | --- | --- |
| `docPageBreak` | 쪽 나누기 | 블록 atom | `<div class="doc-page-break" data-doc-node="pageBreak" contenteditable="false"></div>` | 화면: 점선 + "쪽 나누기" 라벨. 인쇄 CSS `.doc-page-break{break-after:page; border:0; height:0; margin:0}`. 파일 모드 없음 |
| `docDivider` | 가로 구분선 | 블록 atom | `<hr class="doc-divider" data-doc-node="divider">` | 얇은 회색 선. 인쇄 동일 |

**문서 요소 프리셋**(노드가 아니라 HTML 빌더, `docElements.js`): `제목과 본문`(h1 + 부제 p + 본문 p), `표`(기존 `insertTable`), `문서 정보`(2열 표: 문서명 / 문서번호 `{{발급번호}}` / 작성일 `{{발급일자}}` / 담당 `{{부서}} {{성명}}`), `서명란`(표 한 줄: `서명` 라벨 + `formSignature`), `결재란`(5열 표: 기안·검토·팀장·부서장·대표이사 / 서명칸 `formSignature` 5개) — 기존 `expense-approval` 템플릿의 결재선 표 패턴을 참고해 새로 만든다.

**샘플 문서**(`docElements.js`의 `SAMPLE_DOCS`): `재직증명서`(증명서), `위임장`(서식), `표준 근로계약서`(계약서 — 기존 `employmentContractTemplate.js`의 HTML을 축약해 복사). 항목마다 `kind`가 있어 종류가 다르면 비활성+사유.

### 4.5 인사잇 데이터 항목 10종 ↔ `{{변수}}` 매핑표

`{{변수}}` 엔진(기존 `reportHtml.js`의 `substituteVariables`, 한국어 키 직접 조회·중첩 키 지원)을 그대로 쓴다. 샘플 데이터는 `src/data/insaitDataItems.js`의 `INSAIT_SAMPLE_DATA`로 두고 편집기 미리보기·미리보기 모달에서 사용한다. 값은 전부 **읽기 전용(자동 채움)** — 편집기에서 값 편집 UI를 제공하지 않는다.

| # | 항목 | 삽입 문자열(변수 키) | 샘플 데이터 키 | 샘플 값 | 표시 형식 | 사용 가능 종류 | 비고 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 성명 | `{{성명}}` | `성명` | `김인사` | 문자열 | 서식·증명서·계약서 | 직원 이름 |
| 2 | 회사명 | `{{회사명}}` | `회사명` | `주식회사 인사잇` | 문자열 | 〃 | 기존 템플릿의 `{{회사명}}`과 같은 키 이름 → 호환 |
| 3 | 대표자 | `{{대표자}}` | `대표자` | `박대표` | 문자열 | 〃 | |
| 4 | 회사 주소 | `{{회사주소}}` | `회사주소` | `서울시 강남구 테헤란로 123` | 문자열 | 〃 | |
| 5 | 부서 | `{{부서}}` | `부서` | `인사팀` | 문자열 | 〃 | |
| 6 | 직위 | `{{직위}}` | `직위` | `대리` | 문자열 | 〃 | |
| 7 | 입사일 | `{{입사일}}` | `입사일` | `2022.03.02` | `YYYY.MM.DD` | 〃 | |
| 8 | 퇴직일 | `{{퇴직일}}` | `퇴직일` | `` (빈 값) | `YYYY.MM.DD` | 〃 | 재직 중이면 빈 값 → 빈칸으로 치환 |
| 9 | 발급일자 | `{{발급일자}}` | `발급일자` | `2026.12.17` | `YYYY.MM.DD` | 〃 | 발급 시점 날짜 |
| 10 | 발급 번호 | `{{발급번호}}` | `발급번호` | `CERT-2026-0001` | 문자열 | **증명서·계약서만** | 서식에서는 비활성 "발급 번호는 증명서·계약서에서만 쓸 수 있습니다" |
| — | 회사 직인 | 변수 아님(`overlay` 도장 추가) | — | — | SVG 직인 | 〃 | 기존 `overlay.js`의 `corporate` 법인직인 프리셋. 자동 채움·읽기 전용 |

- 왼쪽 목록에서는 `{{ }}` 없이 항목 이름(`성명`, `회사명` …)으로 보여 주고, 삽입 결과만 `{{성명}}`이다. 칩 옆에 "자동 채움" 배지.
- 기존 루트 템플릿의 임의 JSON 키(`{{회사명}}`, `{{합계금액}}` 등)와는 **별개로 동작하지 않는다** — 문서 양식의 `jsonData`에도 같은 `{{변수}}` 엔진을 쓰므로, 사용자가 JSON(고급)에서 키를 더 추가하면 그 변수도 그대로 동작한다.
- 발급 번호 자동 생성·발급 이력은 백엔드(제외 범위)이므로 샘플 고정값만 둔다.

### 4.6 필드 담당·필드 목록 계산

- `owner`: `'recipient'`(기본) | `'company'`. 계약서에서만 속성 탭 라디오로 변경 가능.
- `collectFormNodes(doc)`(기존 `editorComponents.js`)를 `ALL_FIELD_META` 기준으로 확장해 `{ type, attrs:{field, owner, required, …}, pos }` 목록을 얻는다.
- 필드 목록 패널: `fields.filter(owner==='company')` / `fields.filter(owner!=='company')` / 자동 채움(문서 텍스트에서 `{{(성명|회사명|…|발급번호)}}` 고유 이름 추출 + 도장 사용 여부). 개수 = 배열 길이.
- `file.fields` 박스도 같은 attrs(`owner`, `required`, `field`)를 가져 동일하게 집계한다.

### 4.7 저장 검증 (`src/utils/docValidation.js`)

`validateDoc(draft)` → `{ ok, errors: string[], warnings: string[] }`

| 검사 | 조건 | 메시지 |
| --- | --- | --- |
| 양식 이름 | 비었음 | `양식 이름을 입력하세요.` |
| 양식 이름 길이/중복 | 60자 초과 / 다른 양식과 같은 이름 | `양식 이름은 60자 이내여야 합니다.` / `같은 이름의 양식이 이미 있습니다.` |
| 본문 비어 있음 | 직접 모드 `html` 텍스트가 공백뿐(파일 모드는 배경 없음) | `문서 내용이 비어 있습니다.` |
| 첨부파일 규칙 | `kind !== 'contract'`인데 `formAttachment` 노드/박스 존재 | `첨부파일 칸은 계약서에서만 쓸 수 있습니다. 양식을 계약서로 바꾸거나 칸을 삭제하세요.` |
| 발급 번호 규칙 | `kind === 'form'`인데 `{{발급번호}}` 사용 | `발급 번호는 증명서·계약서에서만 쓸 수 있습니다.` |
| 입력 담당 규칙 | `kind !== 'contract'`인데 `owner==='company'` 노드 존재 | 오류 대신 **자동 정규화**(`recipient`로 바꾸고 notice "서식·증명서는 모든 칸을 받는 사람이 채웁니다") |
| 필드 이름 | 빈 이름 / 같은 이름 중복(입력 칸) | `모든 입력 칸에 필드 이름이 필요합니다.` / `필드 이름 '…'이(가) 중복되었습니다.` |
| 선택지 | 드롭다운·라디오 옵션 0개 | `옵션을 한 개 이상 입력하세요.` |
| 파일 모드 배경 | `editorType==='file'`인데 파일 없음 | `불러온 파일이 없습니다. [파일 불러오기]로 PDF를 올려 주세요.` |

- `[임시저장]`: **양식 이름만** 확인(비면 이름 입력에 포커스 + 오류 표시). 나머지는 warning만 표시하고 저장 허용.
- `[저장 후 완료]`: `ok`일 때만 저장·닫기. 실패 시 상단 요약 + 첫 오류 항목으로 포커스/스크롤.
- 종류를 바꾸는 UI는 MVP에 없다(만든 뒤 종류 변경은 목록에서 삭제·재등록). 단, `docKinds` 규칙은 언제든 검증함수에서 다시 계산.

### 4.8 저장소 (`docMngStore.js`)·파일 저장소(`docFileStore.js`)

- localStorage 키 `win-report.docMng.v1`: `{ version:1, seedVersion:1, docs:[…] }`. `list({kind, q})`, `get(id)`, `save(doc)`(id 없으면 생성, `updatedAt` 갱신), `remove(id)`.
- 접근 불가(사생활 모드·용량 초과) 시 예외를 잡아 **메모리 폴백** + toast "브라우저 저장소를 쓸 수 없어 이번 세션에만 보관합니다."
- IndexedDB(DB `win-report-doc-mng`, store `files`, key `docId`): `putFile(docId, blob, meta)`, `getFile(docId)`, `deleteFile(docId)`. PDF는 편집기 안에서 Blob URL로 변환, 모달 닫을 때 `URL.revokeObjectURL`.

---

## 5. 단계별 작업 리스트 (Phase 1 ~ Phase 9)

각 Phase는 **의존성 순서**대로이며, 끝날 때마다 `vitest run` + `vite build`를 통과해야 한다. 셸에는 node가 PATH에 없으므로 `/workspace/.tools/node/bin`을 앞에 붙인다.

```bash
# 검증 명령 (vue-report-editor 에서)
export PATH="/workspace/.tools/node/bin:$PATH"
./node_modules/.bin/vitest run          # npm test
./node_modules/.bin/vite build          # npm run build
npx vite --host 127.0.0.1               # 수동 확인용 dev 서버
```

### Phase 0 — 사전 결정·기준선 확보

- [ ] §6 질문 Q1~Q5에 대한 사용자 답을 받아 이 문서에 "결정 기록"을 덧붙인다.
- [ ] 기준선 기록: `git rev-parse HEAD` = `4dfadb8`, `vitest run` 10파일 73개 통과(2026-12-17 확인 완료).
- [ ] 작업 브랜치 생성은 구현 착수 시(이번 문서 작업에서는 하지 않음).

### Phase 1 — 기반: 디자인 토큰 · 라우팅 · 편집기 확장 팩토리

| 작업 | 파일 |
| --- | --- |
| `--in-*` 토큰 정의(`:root`), 앱 껍데기 CSS의 하드코딩 색을 토큰으로 치환(문서 본문 CSS는 유지) | `src/styles/tokens.css` (신규), `src/main.js`, `src/style.css` |
| 경로 파싱: `/`, `/?template=`, `/ela/doc-mng(?)`, `/ela/doc-mng/register|edit/...` → `{name, params}`. `popstate` 구독, `syncRoute` | `src/utils/appRoute.js` (신규) |
| Tiptap 확장 목록을 팩토리로 추출(기존 App.vue의 `useEditor` 설정 그대로 + 옵션 `extraExtensions`) | `src/editor/createEditorExtensions.js` (신규), `src/App.vue` |
| App.vue 최상위 분기: `route.name === 'doc-mng'` 이면 `DocMngPage`, 아니면 기존 루트 화면 유지. `?template=` 바로 열기 그대로 | `src/App.vue` |
| Cloudflare Pages 딥링크용 `_redirects` | `public/_redirects` (신규) |

- [ ] 검증: 기존 73개 테스트 그대로 통과. 신규 `tests/app-route.test.js` — 경로별 해석, `?template=` 유지, `history.back` 시 화면 복귀. `vite build` 성공.

### Phase 2 — 도메인: 규칙 매트릭스 · 인사잇 항목 · 카탈로그 · 저장소 · 검증 (UI 없음)

| 작업 | 파일 |
| --- | --- |
| `DOC_KINDS` + 사유 문구 함수(`reasonFor(item, kind, editorType)`), `isItemAvailable` | `src/data/docKinds.js` |
| 인사잇 데이터 항목 10종 정의(키·라벨·샘플 값·가용 종류) + `INSAIT_SAMPLE_DATA` | `src/data/insaitDataItems.js` |
| 왼쪽 묶음 정의(기본 항목/인사잇 데이터 항목/문서 요소/샘플 문서/고정 문구)와 각 항목의 `node | variable | action | preset` 연결, 가용성 판정 | `src/data/elementCatalog.js` |
| 문서 요소 프리셋 HTML 빌더 + 샘플 문서 3종 | `src/data/docElements.js` |
| localStorage 저장소(CRUD·시드·메모리 폴백) | `src/data/docMngStore.js` |
| 저장 검증(`validateDoc`) | `src/utils/docValidation.js` |

- [ ] 검증: `tests/doc-kinds.test.js`(매트릭스 3×3, 사유 문구, 파일 모드에서 표·쪽 나누기·샘플 문서 제외, 고정 문구 포함), `tests/doc-store.test.js`(생성·수정·삭제·시드 1회·손상 JSON 복구·폴백), `tests/doc-validation.test.js`(이름/중복/첨부파일/발급번호/담당 정규화/옵션/배경).

### Phase 3 — 문서 양식 관리 목록 화면

| 작업 | 파일 |
| --- | --- |
| 목록 페이지: 머리·탭(전체/서식/증명서/계약서 + 개수)·검색·그리드·빈 상태·[등록]/[편집] | `src/pages/doc-mng/DocMngPage.vue`, `DocMngTabs.vue`, `DocMngSearchBar.vue`, `DocMngGrid.vue`, `DocMngCard.vue` |
| 전체 탭 [등록] → 종류 선택 대화상자 → 선택 종류 탭 이동 + 편집기 열기 요청 | `KindPickerDialog.vue` |
| 주소 동기화(`?kind=&q=`) | `DocMngPage.vue`, `appRoute.js` |
| 목록 CSS(토큰 사용) | `src/styles/doc-mng.css` |

- [ ] 검증 `tests/doc-mng-page.test.js`: `/ela/doc-mng` 마운트 시 탭 4개·개수 일치, 검색 필터, 탭 전환, **전체 탭 [등록] → KindPicker 표시**(모달 안 열림), 종류 탭 [등록] → 편집기 열림(스텁), [편집] → docId 전달, 빈 상태 문구. `app.smoke.test.js` 루트 화면은 그대로 통과.

### Phase 4 — 신규 입력 칸 6종 노드 + 공통 속성

| 작업 | 파일 |
| --- | --- |
| `formSignature`, `formRadio`, `formTextarea`, `formLink`, `formAttachment`, `fixedText` 노드 + `docPageBreak`, `docDivider` | `src/extensions/FormFieldNodes.js`(확장), `src/extensions/DocBlockNodes.js`(신규) |
| `DOC_FIELD_META`(아이콘·라벨·fieldPrefix·defaults) + `ALL_FIELD_META`; 루트 `COMPONENT_META` 5종은 그대로 | `src/data/docFieldMeta.js`(신규), `src/data/componentTypes.js` |
| 공통 속성 `required`, `owner` 추가(기존 5종 포함) + `buildFormAttrs` 기본값 | `src/extensions/FormFieldNodes.js`, `src/utils/editorComponents.js` |
| NodeView 배지: 신규 종류 `summary`·슬러그 스타일 | `src/components/FormFieldView.vue` |
| 렌더링 값 반영: 라디오 `checked`, 서명 이미지, 첨부파일 이름, 링크 값, 여러 줄, 고정 문구 `{{변수}}` 치환 | `src/utils/reportHtml.js` |
| 인쇄·내보내기 CSS: `.pf-signature`, `.pf-radio`, `.pf-textarea`, `.pf-attachment`, `.doc-page-break`, `.doc-divider` | `src/utils/exportCss.js`, `src/style.css` |
| `ALL_FIELD_META`로 스위치(루트 팔레트는 `COMPONENT_META` 유지) | `editorComponents.js`, `DataPanel.vue`, `App.vue` |

- [ ] 검증 `tests/doc-fields.test.js`: 6종 삽입 → `getHTML()` → `setContent()` 재파싱 왕복(속성 보존), `renderReportHtml`로 값 반영(라디오 하나만 checked, 서명 img, 첨부파일 이름, textarea textContent), `required`/`owner` 직렬화(기본값 생략), `docPageBreak` 인쇄 CSS. 기존 `editor.test.js`·템플릿 테스트 통과, `app.smoke.test.js`의 `.palette-item=5` 유지 확인.

### Phase 5 — 전체화면 편집기 모달 틀 + 3단 레이아웃(직접 작성 모드)

| 작업 | 파일 |
| --- | --- |
| 모달 껍데기·draft 상태·dirty·저장/닫기/이탈 확인·`Ctrl+S`·Esc | `DocEditorModal.vue`, `ConfirmLeaveDialog.vue`, `src/composables/useDocEditor.js`(신규) |
| 상단 바: 뒤로가기·제목(작성/편집)·양식 이름·[임시저장][저장 후 완료][미리보기][더보기] | `DocEditorTopbar.vue` |
| 왼쪽 요소 목록: 4묶음·비활성+사유·클릭 배치 대기·드래그 드롭·아이콘 | `ElementPalette.vue`, `elementCatalog.js` 연결 |
| 가운데: 1번째 줄 도구 막대(파일 전환 자리·undo/redo·편집 점선·특수문자·확대 비율) + 2번째 줄 기존 `EditorToolbar` | `CanvasToolbar.vue`, `EditorCanvas.vue`, `EditorToolbar.vue`(undo 그룹 분리 옵션) |
| A4 캔버스 + 점선 가이드 CSS(`is-guides`) + 확대(`zoom`) | `EditorCanvas.vue`, `styles/doc-mng.css` |
| 오른쪽 [속성] 탭(빈 상태 문구·문서 설정·선택 요소 속성·신규 종류 속성 UI) | `PropertiesPanel.vue`(기존 `DataPanel` 속성 부분 이식, `OverlayPanel` 컴팩트 삽입) |
| 오른쪽 [필드 목록] 탭(그룹·개수·클릭 선택) | `FieldListPanel.vue` |
| 미리보기 모달(작성 화면 렌더링 + 입력 동작) | `PreviewModal.vue` |
| 목록의 [등록]/[편집] → 모달 연결, 저장 시 목록 갱신 | `DocMngPage.vue`, `App.vue` |
| 루트 App의 편집기 핸들러를 `useDocEditor`로 공유(루트 테스트 유지) | `src/App.vue`, `src/composables/useDocEditor.js` |

- [ ] 검증 `tests/doc-editor-shell.test.js`: [등록] → 제목 `작성`, 이름 입력·임시저장(draft 저장·모달 유지), `저장 후 완료`(done 저장·모달 닫힘·목록에 카드), 이름 비우고 임시저장 → 오류, dirty 상태 뒤로가기 → 이탈 확인, [속성] 빈 상태 문구 정확 일치, [필드 목록] 개수, 요소 클릭 배치 대기 → 캔버스 클릭 삽입, 확대 비율 변경, 편집 점선 토글, 특수문자 삽입, [미리보기] 모달 렌더링. 기존 73개 통과.

### Phase 6 — 문서 종류 규칙 게이트 · 입력 담당 · 발급 번호

| 작업 | 파일 |
| --- | --- |
| 팔레트 비활성+사유(첨부파일/발급 번호/샘플 문서/파일 모드 제외 항목) | `ElementPalette.vue`, `elementCatalog.js`, `docKinds.js` |
| 속성 탭: 입력 담당 라디오(계약서만 활성, 서식·증명서 비활성+사유), 필수 체크 | `PropertiesPanel.vue` |
| 필드 목록 그룹(회사/받는 사람/자동 채움) | `FieldListPanel.vue` |
| 저장 검증 연결: 위반 시 저장 차단·메시지, 종류 변경 시 담당 정규화 | `DocEditorModal.vue`, `docValidation.js` |
| 인사잇 데이터 항목 10종 삽입·자동 채움·읽기 전용 표시, 회사 직인 연결 | `ElementPalette.vue`, `PropertiesPanel.vue`, `insaitDataItems.js` |

- [ ] 검증 `tests/doc-kind-rules.test.js`: 종류별 팔레트 상태(서식: 첨부파일·발급번호 비활성 + 사유 문구, 증명서: 첨부파일만, 계약서: 모두 활성), 계약서 담당 변경 후 필드 목록 그룹 이동·개수, 서식에 첨부파일을 넣을 수 없음(팔레트 차단) + 강제 삽입 시 저장 검증 차단, `{{발급번호}}` 서식 차단.

### Phase 7 — [파일 불러오기] 편집기 ↔ [직접 작성으로]

| 작업 | 파일 |
| --- | --- |
| PDF 선택(`accept=application/pdf`) → `draft.file` 생성, `editorType='file'` | `DocEditorModal.vue`, `DocEditorTopbar.vue`/`CanvasToolbar.vue` |
| PDF 배경(iframe) + 절대 좌표 칸 레이어(클릭 배치·드래그 이동·모서리 크기 조절·% 저장) | `FileUploadEditor.vue`(신규), `styles/doc-mng.css` |
| 고정 문구 묶음(배치·텍스트/글꼴/정렬 편집) | `ElementPalette.vue`, `PropertiesPanel.vue`, `FileUploadEditor.vue` |
| 파일 모드 왼쪽 목록 규칙(표·쪽 나누기·샘플 문서 없음) | `elementCatalog.js` |
| [직접 작성으로] 복원(이름·제목 유지, 양쪽 상태 보존) | `DocEditorModal.vue` |
| PDF Blob IndexedDB 보관 | `src/utils/docFileStore.js`(신규) |
| 파일 모드 인쇄/내보내기 비활성 안내(Q5 결과 반영) | `DocEditorTopbar.vue` |

- [ ] 검증 `tests/file-upload.test.js`: 전환 후 이름·제목(`작성`/`편집`) 유지, 파일 모드 팔레트에 `고정 문구` 있고 `표`·`쪽 나누기`·샘플 문서 없음, 칸 배치 좌표 % 계산·경계 클램프(0~100), [직접 작성으로] 시 원래 본문·필드값 복원, 저장 검증(배경 없음 오류).

### Phase 8 — 문서 요소(제목과 본문·표·레이아웃·문서 정보·서명란과 결재란) + 샘플 문서

| 작업 | 파일 |
| --- | --- |
| 프리셋 삽입 커맨드: 제목과 본문 / 표(행·열 미니 팝오버) / 쪽 나누기·구분선 / 문서 정보 표 / 서명란 / 결재란 | `src/data/docElements.js`, `ElementPalette.vue`, `EditorCanvas.vue` |
| 샘플 문서 3종(종류별 가용성·삽입 확인) | `docElements.js`, `elementCatalog.js`, `ElementPalette.vue` |
| 프리셋·샘플 CSS(인쇄 포함) | `styles/doc-mng.css`, `exportCss.js` |

- [ ] 검증 `tests/doc-elements.test.js`: 각 프리셋 삽입 후 노드/HTML 구조(`docPageBreak`, 서명란의 `formSignature` 1개, 결재란 5개, 문서 정보 표의 `{{발급번호}}`·`{{발급일자}}`), 샘플 문서 종류 불일치 시 비활성, 표·쪽 나누기 최소 열 폭/격자 규칙(기존 `templates.test.js`의 격자 검사 헬퍼 재사용).

### Phase 9 — 마감: 토큰 마감 · 반응형 · 회귀 · 문서화

| 작업 | 파일 |
| --- | --- |
| 화면 실측(로그인 후/스크린샷) 반영: 간격·폰트·아이콘 미세 조정(Q2 결과) | `styles/tokens.css`, `styles/doc-mng.css` |
| 좁은 화면(≤1024px): 3단 → 왼쪽/오른쪽 패널 접기(드로어 또는 캔버스 아래 접기), 모달 상단 바 줄바꿈 | `styles/doc-mng.css` |
| 회귀: 기존 국세청 서식 인쇄 1쪽 유지(기존 테스트 + 인쇄 CSS 변경 없음 확인) | — |
| README에 문서 양식 관리 화면·경로·저장 방식·새 노드 표 추가 | `README.md` |
| (선택) AGENTS.md의 "입력 칸 대응" 표에서 '없음' 항목 갱신은 구현 후 별도 커밋 | `AGENTS.md` |

- [ ] 검증: 전체 `vitest run` 통과(기존 73 + 신규 ≈ 50~70), `vite build` 성공, `npm run dev`로 `/ela/doc-mng` 수동 확인(목록→등록→편집→임시저장→저장 후 완료→재열기, 종류 3종 각각, 파일 불러오기 전환, 미리보기, 이탈 확인).

### Definition of Done (전체)

- [ ] `/ela/doc-mng`에서 탭(전체·서식·증명서·계약서)·검색·그리드·[등록]/[편집]이 동작한다.
- [ ] 전체 탭 [등록]은 종류 선택을 거치고, 서식/증명서/계약서 탭 [등록]은 해당 종류로 바로 편집기를 연다.
- [ ] 편집기 모달 상단 바(뒤로가기·작성/편집·양식 이름·임시저장·저장 후 완료·미리보기·더보기)와 이탈 확인이 동작한다.
- [ ] 왼쪽 4묶음(기본 항목 → 인사잇 데이터 항목 → 문서 요소 → 샘플 문서), 비활성 항목의 사유 표시, 가운데 도구(undo/redo·점선·특수문자·확대), 오른쪽 [속성]/[필드 목록]이 있다.
- [ ] 신규 6종 입력 칸이 직렬화·미리보기·인쇄에 반영되고, 문서 종류별 규칙(첨부파일·발급 번호·입력 담당)이 팔레트·속성·저장 검증에서 지켜진다.
- [ ] [파일 불러오기] ↔ [직접 작성으로] 전환이 이름·제목을 유지하고, 파일 불러오기에는 고정 문구만 추가되고 표·쪽 나누기·샘플 문서가 없다.
- [ ] 외부 의존성 추가 없음(`package.json` dependencies 그대로), 기존 73개 테스트 + 신규 테스트 통과, `vite build` 성공.

---

## 6. 구현 전 사용자 확인·결정 필요 사항

| # | 질문 | 선택지 | 설계자 추천 / 영향 |
| --- | --- | --- | --- |
| **Q1** | **기존 양식을 `[편집]`할 때 어떤 편집기로 열까?** (`AGENTS.md`: 아직 안 정함 → 임의로 정하지 말 것) | (a) **win-report 직접 작성 편집기(Tiptap)** 로 연다. 안에서 [파일 불러오기] 전환 가능 (b) insait처럼 열 때 "직접 작성 / 파일 불러오기" 편집기를 고르게 한다 (c) 아직 정해지지 않았으니 [편집] 버튼은 "준비 중" 안내로 두고 [등록]만 연다 | **(a) 추천**: 문서 양식도 win-report Tiptap 문서로 저장하므로 다른 편집기가 필요 없다. (b)는 파일 모드 문서(배경만 있고 본문 없음)를 열 때만 자동으로 파일 편집기로 열면 충분. 어느 쪽이든 `DocEditorModal`의 `editorType` 초기값만 달라진다 |
| **Q2** | **insait 실측(`https://white.insa-it.com/`)을 어떻게 할까?** — 로그인 계정을 저장소에 적을 수 없다(`CLAUDE.local.md`, git 제외). 이번 확인에서 로그인 없이 공개 CSS 토큰(`--in-*`)만 확보함(§1.4) | (a) 사용자가 `vue-report-editor/CLAUDE.local.md`에 로그인 계정을 직접 적어 두면, 구현 시 브라우저로 **1회만** 로그인해 목록·모달·3단 편집기 실측 및 치수 조정 (b) 사용자가 주요 화면(목록·편집기 3단·미리보기·파일 불러오기) **스크린샷**을 보내 주면 그걸 보고 맞춘다 (c) 로그인 없이 **AGENTS 표 + 공개 CSS 토큰**만으로 구조를 먼저 구현하고, 실측 없이 마감 | **(c)로 먼저 구현 → (a) 또는 (b)로 마감 조정** 추천. 로그인 시도는 하지 않았고, 실패 시 30분 잠금이므로 계정이 확실치 않으면 (b)가 안전 |
| **Q3** | **기존 루트 템플릿 목록(`win-report.pages.dev`의 `/`, 12개 템플릿 + `?template=` 바로 열기)과 문서 양식 관리 화면(`/ela/doc-mng`)을 한 앱에서 어떻게 둘까?** | (a) `/`는 기존 리포트 목록·`?template=` 그대로 두고, **`/ela/doc-mng`에 문서 양식 관리 추가**(주소로 진입·링크) (b) `/ela/doc-mng`를 **기본 화면**으로 하고 기존 리포트 목록은 `/templates`(+`?template=` 유지)로 이동 (c) 문서 양식 관리 안에 기존 12개 템플릿을 `서식` 양식으로 시드해 하나의 화면으로 통합 | **(a) 추천**: 기존에 공유된 `?template=` 링크와 배포가 깨지지 않고, 작업 범위(문서 양식 관리 신설)가 명확하다. 상단에 "리포트 목록 ↔ 문서 양식 관리" 링크만 추가. 기본 진입점을 문서 양식 관리로 바꾸길 원하면 (b) |
| **Q4** | **양식 데이터를 어디에 저장할까?** (백엔드·저장 REST는 제외 범위) | (a) **브라우저 localStorage**(양식 HTML·필드·상태) + **IndexedDB**(파일 불러오기 PDF)에 저장해 새로고침·재방문에도 유지. 첫 실행 시 데모 양식 4개 시드 (b) 메모리에만 두고 새로고침하면 사라짐 | **(a) 추천**: [임시저장]·[저장 후 완료]가 의미를 가지려면 저장이 필요. 서버가 없으므로 기기·브라우저별로만 보관된다는 한계는 명시 |
| **Q5** | **[파일 불러오기] 편집기의 범위 확정** — 외부 라이브러리 금지(pdf.js 불가)라 브라우저 내장 PDF 뷰어(iframe)로 배경을 보여 줄 수 있고, **PDF 배경은 HTML 인쇄·내보내기에 넣을 수 없다** | (a) 파일 모드 문서는 **화면 배치·저장·미리보기까지** MVP로 하고, 인쇄/HTML 내보내기는 비활성 안내 (b) PDF 배경을 이미지로 변환해 인쇄까지 지원(브라우저 내장 PDF를 canvas로 그릴 수 없어 **외부 라이브러리(pdf.js) 필요 = AGENTS 제약과 충돌**, 별도 허용 필요) (c) 파일 모드 인쇄는 PDF 배경 없이 배치 좌표 레이어(입력 칸만)만 출력 | **(a) 추천**(제약 안에서 가장 명확). (c)도 가능하지만 결과물이 실사용과 달라 오해 소지. pdf.js를 꼭 쓰려면 사용자가 예외를 결정해야 함 |

- 추가로 구현 착수 시 정할 작은 것: 데모 시드 양식의 이름·내용(Q4 (a)를 고르면 기존 템플릿 4개를 씨앗으로 제안), 파일 불러오기 모드에서 `고정 문구` 묶음의 정확한 위치(설계는 인사잇 데이터 항목 다음, 문서 요소 앞), 오른쪽 [속성] 탭의 `도장·워터마크` 접이식 배치.

---

## 7. 참고 자료·근거

| 자료 | 위치 / 링크 |
| --- | --- |
| 요구사항 원문 | `vue-report-editor/AGENTS.md` (커밋 `4dfadb8`), `CLAUDE.md` |
| 기존 기능 문서 | `vue-report-editor/README.md` |
| 현재 코드 | `vue-report-editor/src/App.vue`, `src/components/*`, `src/extensions/*`, `src/utils/*`, `src/data/*`, `src/style.css`, `tests/*` |
| insait 공개 CSS 사본·토큰 목록 | `/workspace/work/insait-check/index.css`, `tokens.txt` (367개 `--in-*` 선언), `root.html`, `docmng.html` |
| insait 라이브 | `https://white.insa-it.com/ela/doc-mng` (로그인 필요 — 이번엔 미확인) |
| 참고 공개 저장소 | `https://github.com/deabal0701/insait-frontend` (master 트리에 doc-mng 화면 없음) |
| 기준선 테스트 | 10파일 73개 통과 (2026-12-17, Node v24.24.0) |
