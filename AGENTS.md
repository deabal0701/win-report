# AGENTS.md

## win-report 의 목적

insait 사이트의 **환경설정 > 양식만들기 > 문서 양식 관리**에서는 서식 · 증명서 · 계약서 양식을 만든다. win-report 는 이 화면을 win-report 안에 재현하고, **새로 만들기([등록])에 win-report 편집기를 넣어** 양식을 더 단순하고 직관적으로 만들게 한다.

- **화면은 insait 를 재현한다.** 문서 양식 관리 목록, 편집기 틀, 왼쪽 요소 목록, 오른쪽 설정 패널의 배치와 모양을 insait 사이트와 같게 이 저장소 안에 만들고, 따로 실행한다. insait 소스는 없으므로 사이트를 보고 만든다.
- **새로 만들 때는 win-report 방식이다.** [등록]을 누르면 win-report 편집기가 열린다. 루트 앱처럼 A4 위에서 워드처럼 쓰고, 표를 그리고, 입력 칸을 끌어다 놓는 OZ Report 방식(Tiptap)이다. insait 편집기 안쪽의 GrapesJS 엔진(`@win/report`)은 가져오지 않는다.
- **[파일 불러오기]는 유지한다.** 올린 파일(PDF) 위에 입력 칸을 배치하는 방식도 재현 화면에 둔다. 필요하면 고칠 수 있다.
  - insait 에서는 직접 작성 편집기에서 [파일 불러오기]로 파일을 올리면 파일 업로드 편집기로 바뀌고, [직접 작성으로]를 누르면 돌아온다. 오가는 동안 양식 이름과 상단 제목(작성 / 편집)은 그대로다. win-report 편집기도 이 연결을 지킨다.
  - 두 편집기는 같은 왼쪽 요소 목록과 오른쪽 패널 모양을 쓴다. 파일 불러오기에는 「고정 문구」 묶음이 있고 표 · 쪽 나누기 · 샘플 문서는 없다.
- **이미 만든 양식을 [편집]할 때 어느 편집기로 열지는 아직 정하지 않았다.** 정해지기 전까지 임의로 정하지 말고 사용자에게 묻는다.
- insait 에서 참조하는 것은 문서 양식 관리 화면뿐이다. 백엔드, 저장 REST, 결재 · 인사 화면 등 나머지는 대상이 아니다.

## 참조할 insait 화면 (스타일)

화면 모양은 운영 중인 insait 사이트 **https://white.insa-it.com/** 에서 직접 보고 맞춘다. insait 소스는 없다. 색 · 간격 · 글자 크기 같은 실제 값은 사이트에서 브라우저 개발자 도구로 읽는다.

- 로그인 계정은 저장소에 적지 않는다. 각자 `CLAUDE.local.md`(git 제외)에 둔다.
- 사이트 화면을 Playwright 로 열면 `.playwright-mcp/` 에 스냅숏이 쌓이고, 입력한 비밀번호가 들어갈 수 있다. 이 폴더는 git 에서 제외되어 있다.
- 로그인을 여러 번 틀리면 30분간 막힌다. 계정이 맞지 않으면 다시 시도하지 말고 사용자에게 묻는다.

| 화면 / 부품 | 사이트에서 찾는 곳 | 모양 |
| --- | --- | --- |
| 문서 양식 관리(목록) | 환경설정 > 양식만들기 > 문서 양식 관리 (`/ela/doc-mng`) | 페이지 머리 + 탭(전체 · 서식 · 증명서 · 계약서) + 검색바 + 그리드 + [등록] / [편집] |
| 편집기 틀 | 문서 양식 관리에서 [등록] 또는 [편집] | 전체화면 모달. 상단 바에 뒤로가기 · 제목 · 양식 이름 입력 · [임시저장] [저장 후 완료] [미리보기] [더보기], 저장 안 한 변경이 있으면 닫기 전에 확인 |
| 편집기 본문 | 〃 | 왼쪽 요소 목록 · 가운데 A4 캔버스(위에 실행 취소/다시 실행 · 편집 점선 · 특수문자 · 확대 비율) · 오른쪽 패널 |
| 왼쪽 요소 목록 | 〃 | 묶음 순서: 기본 항목 → 인사잇 데이터 항목 → 문서 요소(제목과 본문 · 표 · 레이아웃 · 문서 정보 · 서명란과 결재란) → 샘플 문서. 아이콘 + 이름, 누르면 배치 대기, 끌면 문서에 놓기. 쓸 수 없는 항목은 숨기지 않고 이유를 보인다 |
| 오른쪽 패널 | 〃 | 두 탭: [속성](고른 요소 설정, 아무것도 안 골랐으면 "문서에서 요소를 누르면 여기에서 설정을 바꿀 수 있습니다") / [필드 목록](누가 채우는지로 묶은 입력 칸 목록과 개수) |
| 미리보기 | 편집기 상단 [미리보기] | 작성 화면 미리보기 모달 |
| 디자인 토큰 | 사이트 CSS 변수 | semantic 토큰 `--in-{용도}-{상황}`(브랜드 `#0d9bdb`, 본문 글자 `#444444`) |

win-report 의 의존성은 Vue 와 Tiptap 뿐이다(Element Plus · Tailwind · Pinia · vue-i18n 없음). 재현 화면도 이 안에서 사이트를 보며 만든다.

### 문서 종류별 차이 (insait 편집기의 규칙, win-report 편집기도 지킨다)

| 규칙 | 서식 | 증명서 | 계약서 |
| --- | --- | --- | --- |
| 첨부파일 칸(받는 사람이 서명할 때 파일을 올림) | 못 씀 | 못 씀 | 씀 |
| 발급 번호 칸(발급 · 수락 때 번호가 붙음) | 못 씀 | 씀 | 씀 |
| 칸마다 입력 담당(회사 / 받는 사람) 고르기 | 없음, 모두 받는 사람 | 없음, 모두 받는 사람 | 있음 |

- 인사잇 데이터 항목과 회사 직인은 자동으로 채워지는 읽기 전용 칸이다.
- 목록의 [전체] 탭에서는 새 양식의 종류를 정할 수 없어, [등록] 전에 서식 · 증명서 · 계약서 탭을 먼저 고르게 한다.
- 쓸 수 없는 칸도 왼쪽 목록에서 숨기지 않고, 흐리게 두고 이유를 보인다.

### 입력 칸 대응 (insait → win-report)

insait 편집기 왼쪽 목록의 입력 칸과 win-report 에 지금 있는 것:

| insait | win-report |
| --- | --- |
| 텍스트 | `formText` |
| 숫자 | `formNumber` |
| 날짜 | `formDate` |
| 드롭다운 | `formSelect` |
| 체크박스 | `formCheckbox` |
| 인사잇 데이터 항목(성명 · 회사명 · 대표자 · 회사 주소 · 부서 · 직위 · 입사일 · 퇴직일 · 발급일자 · 발급 번호) | `{{변수}}` + JSON 데이터 바인딩 |
| 회사 직인 | 도장(직인) 오버레이 |
| 서명 · 라디오 · 여러 줄 · 링크 · 첨부파일 · 고정 문구 | 없음 |

## win-report 문서 만드는 방식 (루트 앱)

### 명령

```bash
npm install
npm run dev        # http://localhost:5173, ?template=<id> 로 문서를 바로 연다
npm run build
npm test           # vitest run, 전체
npx vitest run tests/daily-labor-submit.test.js   # 파일 하나
npx vitest run -t "값 칸마다 항목 번호가 붙은"      # 이름으로 테스트 고르기
```

린트 설정은 없다. vitest 설정 파일이 없어 테스트 파일마다 첫 줄에 `// @vitest-environment jsdom` 을 둔다.

### 구조

앱 상태는 거의 전부 `src/App.vue` 에 있다: `view`(`'list'` | `'editor'`), `mode`(`'edit'` | `'preview'`), `templateId`, `jsonData`, `fieldValues`, `overlayState`. Tiptap 확장 구성과 드래그 앤 드롭 처리도 여기 있고, `components/` 의 패널(EditorToolbar, ComponentPalette, DataPanel, OverlayPanel)은 props/emit 만 쓴다.

문서 하나는 세 층이다.

1. **본문 HTML (Tiptap 문서)**: 문단 · 표 · `{{변수}}` 글자 · 폼 노드.
   - 폼 컴포넌트(`src/extensions/FormFieldNodes.js`)는 인라인 atom 노드다. 편집 모드에서는 `FormFieldView.vue` 배지로 보이고, `getHTML()` 결과는 `data-pf-node` · `data-pf-field` 가 붙은 실제 `<input>` / `<select>` / `<label><input type=checkbox>` 다. 템플릿 HTML 도 이 형식으로 쓰면 노드로 읽힌다.
   - 팔레트 드래그는 `dataTransfer` 에 `application/x-vue-report-component` 를 싣고, 놓을 때 `view.posAtCoords()` 로 위치를 구한다. 문단 밖에 떨어지면 `src/utils/editorComponents.js` 가 가장 가까운 문단 안으로 보정한다.
   - `CustomTable` 은 표에 `data-variant`(구역 이름)를, `CustomTableCell` / `CustomTableHeader` 는 셀 배경 · 테두리 속성을 더한다.
2. **값**: 폼 값은 `fieldValues[필드이름]`, `{{키}}` 값은 `jsonData`(점 표기 중첩 키)에 있다. `src/utils/reportHtml.js` 의 `renderReportHtml()` 이 둘을 HTML 에 채우고(미리보기 · 인쇄 · 내보내기 공통), `buildStandaloneHtml()` 이 `EXPORT_CSS` 와 오버레이를 붙여 독립 HTML 을 만든다.
3. **오버레이**: 도장(직인) · 워터마크는 Tiptap 문서 밖 레이어다. `src/utils/overlay.js` 가 만든 HTML 문자열을 편집 · 미리보기 · 인쇄 · 내보내기가 같이 쓴다. 도장 좌표는 본문 상자(180mm × 267mm) 기준 % 다.

### 템플릿(서식)

- `src/data/templates.js` 의 `TEMPLATES` 배열이 목록 카드와 템플릿 선택기의 유일한 출처다. 항목: `id`(= `?template=`), `label`, `badge`, `description`, `meta`, `cssClass`, `html`, `data` / `dataText`, `fieldDefaults`, `overlay`.
- 템플릿 파일(`src/data/<name>Template.js`)은 `<NAME>_TEMPLATE_HTML`, `_DATA`, `_DATA_TEXT`, `_FIELD_DEFAULTS`, `_OVERLAY` 를 내보낸다. HTML 은 구역별 열 폭 배열에 `cell()` / `row()` / `table()` 헬퍼를 조합한 문자열이다(복합 서식은 `templateKit.js`).
- **문서 전용 CSS 는 두 곳에 같은 값으로**: `.doc-<name>` 규칙은 `src/style.css`(화면 · 인쇄)와 `src/utils/exportCss.js`(HTML 내보내기) 양쪽에 있어야 한다.
- **Tiptap 은 `<p>` · 제목의 `class` 를 버린다**: 제목 · 부제는 요소 선택자와 순서(`h1`, `h1 + p`, `h3`)로, 표 구역 모양은 `table[data-variant='…']` 로, 셀 배경 · 테두리는 셀 인라인 style 로 잡는다.
- **표 폭**: 표마다 `colwidth` 합이 본문 폭과 같아야 한다(복합 서식 · 근로소득 서식 674px, 그 밖의 국세청 서식 644px). Tiptap 표의 최소 열 폭이 25px 이라 더 좁은 칸은 25px 로 올리고 이웃 칸에서 덜어 합계를 맞춘다.
- **colspan / rowspan 이 겹치면 안 된다.** 서식 테스트가 격자를 채워 확인한다.
- 필드 이름은 서식 항목 번호를 그대로 쓴다: `(1)상호`, `(24)과세소득_1`. 라벨 칸과 값 칸을 나누고, 계산되는 합계는 `{{변수}}` 로 둔다. 서식은 A4 한 장에 들어가야 한다.
- 새 템플릿을 넣으면 `templates.js` 등록, `.doc-<name>` CSS 두 곳, `tests/<name>.test.js`(기존 서식 테스트와 같은 항목), `tests/templates.test.js` 의 id 목록, README 를 같이 고친다.
