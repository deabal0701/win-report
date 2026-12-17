<script setup>
import { computed, ref } from 'vue'
import { toHex } from '../utils/color'

const props = defineProps({
  editor: { type: Object, required: true },
  showHistory: { type: Boolean, default: true },
})

const rows = ref(3)
const cols = ref(3)

const textSwatches = ['#111827', '#1d4ed8', '#b91c1c', '#047857', '#b45309', '#7c3aed', '#475569', '#ffffff']
const highlightSwatches = ['#fef08a', '#bbf7d0', '#bfdbfe', '#fecaca', '#fde68a', '#e9d5ff', '#f1f5f9']
const cellBackgrounds = ['#eff6ff', '#dbeafe', '#ccfbf1', '#dcfce7', '#fef3c7', '#fee2e2', '#f1f5f9', '#1e3a8a', '#111827']

const blockStyle = computed(() => {
  const e = props.editor
  if (!e) return 'p'
  for (const level of [1, 2, 3]) {
    if (e.isActive('heading', { level })) return `h${level}`
  }
  return 'p'
})

function setBlockStyle(value) {
  const e = props.editor
  if (value === 'p') e.chain().focus().setParagraph().run()
  else e.chain().focus().setHeading({ level: Number(value.slice(1)) }).run()
}

const textColor = computed(() => toHex(props.editor?.getAttributes('textStyle')?.color, '#111827'))
const highlightColor = computed(() => toHex(props.editor?.getAttributes('highlight')?.color, '#fef08a'))

function setTextColor(color) {
  props.editor.chain().focus().setColor(color).run()
}
function clearTextColor() {
  props.editor.chain().focus().unsetColor().run()
}
function setHighlight(color) {
  props.editor.chain().focus().setHighlight({ color }).run()
}
function clearHighlight() {
  props.editor.chain().focus().unsetHighlight().run()
}

function insertTable() {
  const r = Math.max(1, Math.min(20, Number(rows.value) || 3))
  const c = Math.max(1, Math.min(10, Number(cols.value) || 3))
  props.editor.chain().focus().insertTable({ rows: r, cols: c, withHeaderRow: true }).run()
}

const inTable = computed(() => {
  const e = props.editor
  return !!e && (e.isActive('tableCell') || e.isActive('tableHeader'))
})

const cellType = computed(() => (props.editor?.isActive('tableHeader') ? 'tableHeader' : 'tableCell'))

const cellAttrs = computed(() => {
  const e = props.editor
  if (!e || !inTable.value) return {}
  return e.getAttributes(cellType.value) || {}
})

const cellBackgroundHex = computed(() => toHex(cellAttrs.value.backgroundColor, '#ffffff'))
const cellBorderColorHex = computed(() => toHex(cellAttrs.value.borderColor, '#334155'))
const cellBorderWidth = computed(() => cellAttrs.value.borderWidth || '1px')
const cellBorderStyle = computed(() => cellAttrs.value.borderStyle || 'solid')

function setCellAttr(name, value) {
  props.editor.chain().focus().setCellAttribute(name, value).run()
}

function runTableCommand(command) {
  props.editor.chain().focus()[command]().run()
}
</script>

<template>
  <div class="toolbar" role="toolbar" aria-label="편집 도구 모음">
    <!-- 실행 취소 / 다시 실행 -->
    <div v-if="showHistory" class="tb-group">
      <button
        type="button"
        class="tb-btn"
        title="실행 취소 (Ctrl+Z)"
        :disabled="!editor.can().undo()"
        @mousedown.prevent
        @click="editor.chain().focus().undo().run()"
      >
        ↶ 실행취소
      </button>
      <button
        type="button"
        class="tb-btn"
        title="다시 실행 (Ctrl+Y)"
        :disabled="!editor.can().redo()"
        @mousedown.prevent
        @click="editor.chain().focus().redo().run()"
      >
        ↷ 다시실행
      </button>
    </div>

    <!-- 문단 스타일 -->
    <div class="tb-group">
      <select class="tb-select" :value="blockStyle" aria-label="문단 스타일" @change="setBlockStyle($event.target.value)">
        <option value="p">본문</option>
        <option value="h1">제목 1</option>
        <option value="h2">제목 2</option>
        <option value="h3">제목 3</option>
      </select>
    </div>

    <!-- 글자 서식 -->
    <div class="tb-group">
      <button
        type="button"
        class="tb-btn tb-btn--icon"
        :class="{ 'is-active': editor.isActive('bold') }"
        title="굵게 (Ctrl+B)"
        @mousedown.prevent
        @click="editor.chain().focus().toggleBold().run()"
      >
        <strong>B</strong>
      </button>
      <button
        type="button"
        class="tb-btn tb-btn--icon"
        :class="{ 'is-active': editor.isActive('italic') }"
        title="기울임 (Ctrl+I)"
        @mousedown.prevent
        @click="editor.chain().focus().toggleItalic().run()"
      >
        <em>I</em>
      </button>
      <button
        type="button"
        class="tb-btn tb-btn--icon"
        :class="{ 'is-active': editor.isActive('underline') }"
        title="밑줄 (Ctrl+U)"
        @mousedown.prevent
        @click="editor.chain().focus().toggleUnderline().run()"
      >
        <u>U</u>
      </button>
      <button
        type="button"
        class="tb-btn tb-btn--icon"
        :class="{ 'is-active': editor.isActive('strike') }"
        title="취소선"
        @mousedown.prevent
        @click="editor.chain().focus().toggleStrike().run()"
      >
        <s>S</s>
      </button>
    </div>

    <!-- 글자색 / 형광펜 -->
    <div class="tb-group">
      <details class="tb-popover">
        <summary class="tb-btn" title="글자색">
          <span class="color-dot" :style="{ backgroundColor: textColor }"></span>
          글자색
        </summary>
        <div class="tb-popover__body">
          <div class="swatch-grid">
            <button
              v-for="color in textSwatches"
              :key="color"
              type="button"
              class="swatch"
              :style="{ backgroundColor: color }"
              :title="color"
              @mousedown.prevent
              @click="setTextColor(color)"
            ></button>
          </div>
          <div class="popover-row">
            <input type="color" :value="textColor" aria-label="글자색 직접 선택" @input="setTextColor($event.target.value)" />
            <button type="button" class="tb-btn tb-btn--small" @mousedown.prevent @click="clearTextColor">색 없음</button>
          </div>
        </div>
      </details>

      <details class="tb-popover">
        <summary class="tb-btn" title="형광펜">
          <span class="color-dot" :style="{ backgroundColor: highlightColor }"></span>
          형광펜
        </summary>
        <div class="tb-popover__body">
          <div class="swatch-grid">
            <button
              v-for="color in highlightSwatches"
              :key="color"
              type="button"
              class="swatch"
              :style="{ backgroundColor: color }"
              :title="color"
              @mousedown.prevent
              @click="setHighlight(color)"
            ></button>
          </div>
          <div class="popover-row">
            <input
              type="color"
              :value="highlightColor"
              aria-label="형광펜 색 직접 선택"
              @input="setHighlight($event.target.value)"
            />
            <button type="button" class="tb-btn tb-btn--small" @mousedown.prevent @click="clearHighlight">형광펜 없음</button>
          </div>
        </div>
      </details>
    </div>

    <!-- 정렬 -->
    <div class="tb-group">
      <button
        v-for="align in ['left', 'center', 'right', 'justify']"
        :key="align"
        type="button"
        class="tb-btn tb-btn--icon"
        :class="{ 'is-active': editor.isActive({ textAlign: align }) }"
        :title="{ left: '왼쪽 정렬', center: '가운데 정렬', right: '오른쪽 정렬', justify: '양쪽 정렬' }[align]"
        @mousedown.prevent
        @click="editor.chain().focus().setTextAlign(align).run()"
      >
        {{ { left: '≡', center: '☰', right: '≡', justify: '▤' }[align] }}
      </button>
    </div>

    <!-- 목록 -->
    <div class="tb-group">
      <button
        type="button"
        class="tb-btn tb-btn--icon"
        :class="{ 'is-active': editor.isActive('bulletList') }"
        title="글머리기호 목록"
        @mousedown.prevent
        @click="editor.chain().focus().toggleBulletList().run()"
      >
        • 목록
      </button>
      <button
        type="button"
        class="tb-btn tb-btn--icon"
        :class="{ 'is-active': editor.isActive('orderedList') }"
        title="번호 목록"
        @mousedown.prevent
        @click="editor.chain().focus().toggleOrderedList().run()"
      >
        1. 목록
      </button>
    </div>

    <!-- 표 삽입 -->
    <div class="tb-group">
      <label class="tb-inline-field">
        <span>행</span>
        <input v-model.number="rows" type="number" min="1" max="20" class="num-input" aria-label="표 행 수" />
      </label>
      <label class="tb-inline-field">
        <span>열</span>
        <input v-model.number="cols" type="number" min="1" max="10" class="num-input" aria-label="표 열 수" />
      </label>
      <button type="button" class="tb-btn tb-btn--primary" title="표 삽입" @mousedown.prevent @click="insertTable">
        ⊞ 표 삽입
      </button>
    </div>

    <!-- 표 편집 -->
    <div class="tb-group">
      <button type="button" class="tb-btn" :disabled="!inTable" @mousedown.prevent @click="runTableCommand('addRowBefore')">+행 위</button>
      <button type="button" class="tb-btn" :disabled="!inTable" @mousedown.prevent @click="runTableCommand('addRowAfter')">+행 아래</button>
      <button type="button" class="tb-btn" :disabled="!inTable" @mousedown.prevent @click="runTableCommand('deleteRow')">행 삭제</button>
      <button type="button" class="tb-btn" :disabled="!inTable" @mousedown.prevent @click="runTableCommand('addColumnBefore')">+열 왼쪽</button>
      <button type="button" class="tb-btn" :disabled="!inTable" @mousedown.prevent @click="runTableCommand('addColumnAfter')">+열 오른쪽</button>
      <button type="button" class="tb-btn" :disabled="!inTable" @mousedown.prevent @click="runTableCommand('deleteColumn')">열 삭제</button>
      <button type="button" class="tb-btn" :disabled="!editor.can().mergeCells()" @mousedown.prevent @click="runTableCommand('mergeCells')">셀 병합</button>
      <button type="button" class="tb-btn" :disabled="!editor.can().splitCell()" @mousedown.prevent @click="runTableCommand('splitCell')">셀 나누기</button>
      <button type="button" class="tb-btn" :disabled="!inTable" @mousedown.prevent @click="runTableCommand('toggleHeaderRow')">머리글 행</button>
      <button type="button" class="tb-btn tb-btn--danger" :disabled="!inTable" @mousedown.prevent @click="runTableCommand('deleteTable')">표 삭제</button>
    </div>

    <!-- 선택 셀 서식 -->
    <div class="tb-group tb-group--cell">
      <span class="tb-group__label">선택 셀</span>
      <details class="tb-popover" :class="{ 'is-disabled': !inTable }">
        <summary class="tb-btn" title="셀 배경색">
          <span class="color-dot" :style="{ backgroundColor: cellBackgroundHex }"></span>
          셀 배경
        </summary>
        <div class="tb-popover__body">
          <div class="swatch-grid">
            <button
              v-for="color in cellBackgrounds"
              :key="color"
              type="button"
              class="swatch"
              :style="{ backgroundColor: color }"
              :title="color"
              @mousedown.prevent
              @click="setCellAttr('backgroundColor', color)"
            ></button>
          </div>
          <div class="popover-row">
            <input
              type="color"
              :value="cellBackgroundHex"
              aria-label="셀 배경색 직접 선택"
              @input="setCellAttr('backgroundColor', $event.target.value)"
            />
            <button type="button" class="tb-btn tb-btn--small" @mousedown.prevent @click="setCellAttr('backgroundColor', null)">
              배경 없음
            </button>
          </div>
        </div>
      </details>

      <label class="tb-inline-field">
        <span>테두리</span>
        <input
          type="color"
          class="color-input"
          :value="cellBorderColorHex"
          :disabled="!inTable"
          aria-label="셀 테두리 색"
          @input="setCellAttr('borderColor', $event.target.value)"
        />
      </label>

      <select
        class="tb-select tb-select--small"
        :value="cellBorderWidth"
        :disabled="!inTable"
        aria-label="셀 테두리 굵기"
        @change="setCellAttr('borderWidth', $event.target.value)"
      >
        <option value="0px">0px</option>
        <option value="1px">1px</option>
        <option value="2px">2px</option>
        <option value="3px">3px</option>
      </select>

      <select
        class="tb-select tb-select--small"
        :value="cellBorderStyle"
        :disabled="!inTable"
        aria-label="셀 테두리 스타일"
        @change="setCellAttr('borderStyle', $event.target.value)"
      >
        <option value="solid">실선</option>
        <option value="dashed">파선</option>
        <option value="dotted">점선</option>
        <option value="none">없음</option>
      </select>
    </div>
  </div>
</template>
