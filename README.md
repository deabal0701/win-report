# Vue 리포트 에디터 (vue-report-editor)

Vue 3 + Vite + Tiptap 기반의 **OZ Report 스타일 A4 문서·보고서 편집기 MVP**입니다.
A4 용지 그대로 편집하고, **텍스트·숫자·콤보박스 같은 입력 컴포넌트를 문서(표 셀 포함)로 끌어다 놓아(Drag & Drop)** 값이 들어갈 자리를 만들고, JSON 데이터 바인딩으로 미리보기·인쇄(PDF)·독립 실행형 HTML 내보내기까지 할 수 있습니다.

## 주요 기능

### 1. A4 용지 캔버스 · 인쇄 최적화
- `210mm × 297mm` A4 시트(여백 15mm, 그림자·패딩 포함) 위에서 바로 편집
- `@media print` + `@page { size: A4; margin: 15mm; }` CSS 내장 → 브라우저 **인쇄 / PDF 저장** 시 툴바·패널·사이드바 없이 문서만 출력
- 인쇄 전용 렌더링 영역이 있어 편집 중에 `Ctrl+P`를 눌러도 `{{변수}}` 치환과 폼 값이 자동 반영됩니다.

### 2. 워드 스타일 툴바
- 실행 취소 / 다시 실행
- 문단 스타일: 본문, 제목 1 / 2 / 3 (H1~H3)
- 글자 서식: **굵게**, *기울임*, <u>밑줄</u>, ~~취소선~~
- 글자색 · 형광펜(색상 팔레트 + 직접 선택 + 지우기)
- 정렬: 왼쪽 / 가운데 / 오른쪽 / 양쪽
- 목록: 글머리기호 / 번호 목록

### 3. 표 & 셀 서식 (OZ Report 스타일)
- 표 삽입(행/열 개수 지정, 기본 3×3, 머리글 행 포함)
- 행 추가(위/아래) · 행 삭제 · 열 추가(왼쪽/오른쪽) · 열 삭제
- **셀 병합 / 셀 나누기**, 머리글 행 전환, 표 삭제
- 선택한 셀(여러 셀 드래그 선택 가능)에 다음 서식 적용:
  - `backgroundColor` — 배경색 (팔레트 / 직접 선택 / 배경 없음)
  - `borderColor` — 테두리 색
  - `borderWidth` — 테두리 굵기 (`0px`, `1px`, `2px`, `3px`)
  - `borderStyle` — 테두리 스타일 (`solid`, `dashed`, `dotted`, `none`)
- 위 속성들은 `CustomTableCell` / `CustomTableHeader` 확장의 커스텀 속성으로 저장되며 HTML 내보내기에도 그대로 유지됩니다.

### 4. 드래그 & 드롭 입력 컴포넌트
왼쪽 **컴포넌트 팔레트**의 항목을 문서의 원하는 위치로 **끌어다 놓으면** 그 자리에 입력 필드가 들어갑니다. 표 셀 안에도, 문단 중간에도, 기존 글자 사이에도 떨어뜨릴 수 있습니다. (클릭하면 현재 커서 위치에 삽입)

| 컴포넌트 | 노드 이름 | 설명 |
| --- | --- | --- |
| **텍스트 입력** | `formText` | 한 줄 글자 입력 (`input[type=text]`) |
| **숫자 입력** | `formNumber` | 숫자 입력 (`input[type=number]`) |
| **콤보박스** | `formSelect` | 드롭다운 선택 (`select`, 옵션 편집 가능) |
| **날짜** | `formDate` | 날짜 선택 (`input[type=date]`) |
| **체크박스** | `formCheckbox` | 예/아니요 체크 (`input[type=checkbox]` + 라벨) |

- **동작 방식**
  - **편집 모드**: 컴포넌트는 문서 안에서 `[T 텍스트1 · 내용을 입력하세요]` 같은 배지(칩)로 보이며, 클릭하면 선택되어 오른쪽 패널에서 속성을 편집할 수 있습니다.
  - **미리보기 · 작성 모드**: 배지가 실제 **입력 가능한 컨트롤(input / number / select / date / checkbox)** 로 바뀌어 시트 위에서 바로 값을 채울 수 있습니다.
  - **인쇄 / HTML 내보내기**: 현재 채워진 값이 그대로 들어간 실제 폼 컨트롤 HTML로 출력됩니다.
- **드래그 & 드롭 구현**: 팔레트는 드래그 시작 시 `dataTransfer`에 커스텀 MIME 타입(`application/x-vue-report-component`)을 싣고, Tiptap `editorProps.handleDOMEvents`의 `dragover`/`drop`에서 `view.posAtCoords({ left: event.clientX, top: event.clientY })`로 드롭 위치를 계산해 해당 위치(문단/표 셀 내부)에 노드를 삽입합니다. 문단 밖 좌표(표 테두리 등)에 떨어지면 가장 가까운 문단 안으로 자동 보정합니다.
- **컴포넌트 속성 편집** (오른쪽 패널):
  - 필드 이름 (변수명) — 이름을 바꾸면 저장된 값도 함께 옮겨집니다.
  - 안내문구(placeholder), 너비(px)
  - 콤보 옵션 (한 줄에 하나씩)
  - 체크 라벨
  - 삭제 버튼(또는 배지의 × 버튼)

### 5. 데이터 바인딩 (`{{변수}}`) · JSON 데이터 패널
- 왼쪽 **변수 삽입** 목록에서 `{{회사명}}`, `{{작성일}}`, `{{담당자}}`, `{{합계금액}}` 같은 변수를 커서 위치에 클릭 삽입
- 오른쪽 **데이터 바인딩 (JSON)** 패널에서 `{ "키": "값" }` JSON을 편집하면 실시간으로 유효성 검사(오류 메시지 표시)
- **미리보기 · 작성 모드**에서 `{{변수}}`가 JSON 값으로 치환되어 표시되며, 값이 없는 변수는 원문 그대로 남습니다. 중첩 키(`고객.이름`)도 지원합니다.

### 6. HTML 내보내기
- **HTML 내려받기**: 값이 채워진 독립 실행형 `.html` 파일 저장 (A4 용지·표·폼 컨트롤·인쇄 CSS 인라인 포함, 파일 하나만 열어도 인쇄/PDF 가능)
- **HTML 복사**: 같은 HTML을 클립보드로 복사

### 7. 리포트 목록(메인 화면) · 문서 템플릿
앱을 열면(`/`) 편집기로 바로 들어가지 않고 **리포트 목록**이 먼저 나옵니다. 템플릿 카드마다 분류 배지·이름·설명·용지 정보·`열기` 버튼이 있고, 카드를 누르면 그 문서가 편집기로 열리며 주소도 `?template=<id>` 로 바뀝니다. 편집기 헤더의 **`← 목록`** 버튼으로 언제든 목록에 돌아올 수 있습니다.

| 템플릿 (`?template=`) | 설명 |
| --- | --- |
| **견적서** (`quote`, 기본) | 비즈니스 · 색상 표 머리글(네이비/틸/연블루), 1px/2px/점선 테두리, 공급자/고객 정보·견적 항목·합계·진행 현황 표, 변수 16개와 샘플 JSON |
| **근로소득 원천징수영수증 (1쪽)** (`withholding`) | 국세청 서식 · 소득세법 시행규칙 **[별지 제24호서식(1)] 1쪽**을 원본 좌표 그대로 재현 — 표제부 + 표 오른쪽 분류 8줄, 징수의무자 ①~⑤, 소득자 ⑥~⑧, Ⅰ 근무처별 소득명세 ⑨~⑯(주(현)·종(전)×2·⑯-1 납세조합·합계), Ⅱ 비과세 및 감면소득 명세 ⑱~⑳-1, Ⅲ 세액명세 71~75·77~79, 하단 영수·작성일·서명 |
| **새 빈 문서** (`blank`) | 빈 문서 · 서식 없이 A4 한 장에서 시작 |

- 템플릿을 바꾸면 본문·`{{변수}}` JSON·폼 값이 그 템플릿의 것으로 함께 바뀝니다. (직접 고친 내용이 있으면 먼저 확인을 받습니다)

- 모든 템플릿은 `src/data/templates.js` 목록에서 관리합니다. 항목 하나를 추가하면 목록 카드와 선택기에 자동으로 나타납니다.
- **주소로 바로 열기**: `?template=withholding` 처럼 `?template=<id>` 를 붙이면 목록을 건너뛰고 그 문서부터 엽니다(예: `https://win-report.pages.dev/?template=withholding`). 목록에서 카드를 누르거나 헤더에서 템플릿을 바꾸면 주소의 `?template=` 도 함께 바뀌어 새로고침해도 같은 문서가 열립니다. `← 목록`을 누르면 주소에서 `?template=` 이 빠집니다.
- **모바일 화면(좁은 폭)**: 헤더가 줄바꿈되어 템플릿 선택기가 화면 밖으로 잘리지 않고, 작업 영역은 문서 → 컴포넌트 팔레트 → 데이터 패널 순으로 한 줄로 쌓이며, 리포트 목록은 카드 한 줄로 바뀝니다.
- 근로소득 원천징수영수증은 `downloads/withholding_form.pdf` 1쪽의 **가로줄·세로줄 좌표를 그대로 옮겨** 표 7개(안내 줄 · 표제부 · 징수의무자/소득자 · Ⅰ · Ⅱ · Ⅲ · 하단 영수)로 만들었습니다. 표마다 `data-variant`를 붙이고 문서 전용 CSS(`.doc-withholding`)가 구역별 표 높이·글자 크기·테두리를 정합니다. 원본에서 따로 떨어진 줄(⑱-5~⑱-40, Ⅱ의 5개 칸, Ⅲ의 71~75, 72/73 기납부세액)은 **합치지 않고 한 줄씩** 살렸습니다.
- 값 칸은 라벨(고정 서식 글자)과 분리해 모두 `formText`·`formNumber`·`formSelect`·`formCheckbox`·`formDate` 컴포넌트 또는 합계 `{{변수}}`로 매핑했고, 필드 이름은 서식의 항목 번호를 그대로 붙였습니다(`(1)법인명`, `(13)급여`, `(71)결정세액_소득세` …). 편집 모드에서는 칸마다 어떤 필드가 매핑됐는지 칩으로 보이고, 미리보기·작성 모드에서 바로 채울 수 있습니다. 지금 매핑된 값 칸은 54개입니다.
- A4 **한 장**에 들어가도록 표 높이를 잡았습니다(브라우저 인쇄로 1쪽 확인).

## 실행 방법

```bash
npm install
npm run dev       # 개발 서버 (기본 http://localhost:5173)
npm run build     # 프로덕션 빌드 (dist/)
npm run preview   # 빌드 결과 미리보기
npm test          # Vitest + jsdom 테스트 (21개)
```

### 브라우저 인쇄 / PDF 저장 팁
1. 상단 **인쇄 / PDF** 버튼(또는 `Ctrl+P`)을 누릅니다.
2. 용지 크기 **A4**, 여백은 기본값(또는 “없음”이 아닌 기본)으로 두고 배경 그래픽 포함을 켭니다.
3. Chrome의 “머리글/바닥글” 옵션을 해제하면 더 깔끔하게 저장됩니다.

## 기술 스택

- **Vue 3** (`<script setup>`) + **Vite 8**
- **Tiptap 2.27.x**
  - `@tiptap/vue-3`, `@tiptap/pm`, `@tiptap/core`, `@tiptap/starter-kit`
  - `@tiptap/extension-table`, `-table-row`, `-table-header`, `-table-cell`
  - `@tiptap/extension-text-style`, `-color`, `-underline`, `-text-align`, `-highlight`
- **Vitest + jsdom** (헤드리스 검증 테스트)

## 프로젝트 구조

```
vue-report-editor/
├── index.html
├── package.json
├── vite.config.js
├── src/
│   ├── main.js
│   ├── style.css                       # 앱 레이아웃, A4 시트, 문서 본문, 인쇄 CSS
│   ├── App.vue                         # 편집/미리보기 모드, 드래그&드롭 처리, 내보내기
│   ├── components/
│   │   ├── EditorToolbar.vue           # 워드 스타일 툴바 + 표/셀 서식
│   │   ├── ComponentPalette.vue        # 드래그 가능한 컴포넌트 팔레트 + 변수 삽입
│   │   ├── DataPanel.vue               # 선택 컴포넌트 속성, JSON 데이터, 폼 값 편집
│   │   └── FormFieldView.vue           # 폼 컴포넌트 Vue NodeView (편집용 배지)
│   ├── extensions/
│   │   ├── CustomTable.js              # 표에 data-variant(구역 이름) 속성 추가
│   │   ├── CustomTableCell.js          # td/th 배경색·테두리·테두리없음 커스텀 속성
│   │   └── FormFieldNodes.js           # formText / formNumber / formSelect / formDate / formCheckbox
│   ├── utils/
│   │   ├── editorComponents.js         # 컴포넌트 삽입 위치 계산(posAtCoords 보정), 이름 생성
│   │   ├── reportHtml.js               # {{변수}} 치환, 폼 값 반영, 독립 HTML 생성
│   │   ├── exportCss.js                # 내보내기용 인라인 CSS (A4 인쇄 포함)
│   │   └── color.js                    # rgb → hex 변환
│   └── data/
│       ├── componentTypes.js           # 컴포넌트 메타데이터 (아이콘, 기본값, 접두어)
│       ├── templates.js                # 템플릿 목록 (견적서 / 원천징수영수증 / 새 빈 문서) + 목록 카드 정보
│       ├── sampleTemplate.js           # 기본 견적서 샘플 HTML + 샘플 JSON
│       └── withholdingTemplate.js      # [별지 제24호서식(1)] 1쪽 HTML + 샘플 JSON + 폼 기본값
└── tests/
    ├── editor.test.js                  # Tiptap 노드/표/치환/내보내기 단위 테스트
    ├── templates.test.js               # 리포트 목록 화면 · 1쪽 서식 구조 · 템플릿 전환 테스트
    └── app.smoke.test.js               # 앱 마운트·삽입·드래그&드롭·미리보기 스모크 테스트
```

## 데이터 모델 메모

- 폼 컴포넌트 값은 `field` 이름을 키로 하는 `fieldValues`에 저장됩니다.
- `editor.getHTML()` 직렬화 결과는 실제 `<input>` / `<select>` / `<label><input type=checkbox>` 컨트롤이며,
  미리보기·인쇄·내보내기 시 `renderReportHtml()`이 `applyFieldValues()` + `substituteVariables()`로 값을 채웁니다.
- 셀 서식 인라인 스타일 예: `style="background-color: rgb(219, 234, 254); border: 2px solid rgb(30, 58, 138)"`
