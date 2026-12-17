<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  editor: { type: Object, default: null },
  editorType: { type: String, default: 'direct' },
  zoom: { type: Number, default: 100 },
  guides: { type: Boolean, default: false },
  fileName: { type: String, default: '' },
})

const emit = defineEmits(['update:zoom', 'toggle-guides', 'switch-to-file', 'switch-to-direct', 'insert-char'])

const charsOpen = ref(false)

const SPECIAL_CHARS = [
  '㈜', '㉾', '①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨', '⑩',
  '☎', '✉', '㎡', '㎥', '㎏', '℃', '℉', '±', '×', '÷', '≤', '≥',
  '≠', '→', '←', '↑', '↓', '○', '●', '□', '■', '△', '▲', '☆',
  '★', '※', '·', 'ㆍ', '「', '」', '『', '』', '《', '》', '〈', '〉',
  '〔', '〕', '【', '】',
]

const zoomOptions = [50, 75, 100, 125, 150]

const canUndo = computed(() => Boolean(props.editor?.can?.().undo?.()))
const canRedo = computed(() => Boolean(props.editor?.can?.().redo?.()))

function undo() {
  props.editor?.chain().focus().undo().run()
}

function redo() {
  props.editor?.chain().focus().redo().run()
}

function pickChar(char) {
  charsOpen.value = false
  emit('insert-char', char)
}
</script>

<template>
  <div class="doc-canvas-toolbar" role="toolbar" aria-label="캔버스 도구">
    <div class="doc-canvas-toolbar__group">
      <button
        v-if="editorType === 'direct'"
        type="button"
        class="doc-btn doc-btn--ghost doc-btn--small"
        data-testid="switch-to-file"
        @click="emit('switch-to-file')"
      >
        파일 불러오기
      </button>
      <button
        v-else
        type="button"
        class="doc-btn doc-btn--ghost doc-btn--small"
        data-testid="switch-to-direct"
        @click="emit('switch-to-direct')"
      >
        직접 작성으로
      </button>
      <span class="doc-canvas-toolbar__mode">
        {{ editorType === 'direct' ? 'A4 직접 작성' : `PDF 배경 · ${fileName || '파일'} ` }}
      </span>
    </div>

    <div class="doc-canvas-toolbar__group">
      <button type="button" class="doc-icon-btn" title="실행 취소 (Ctrl+Z)" :disabled="!canUndo" @click="undo">
        ↶
      </button>
      <button type="button" class="doc-icon-btn" title="다시 실행 (Ctrl+Y)" :disabled="!canRedo" @click="redo">
        ↷
      </button>
    </div>

    <div class="doc-canvas-toolbar__group">
      <button
        type="button"
        class="doc-toggle"
        role="switch"
        :aria-checked="guides ? 'true' : 'false'"
        :class="{ 'is-on': guides }"
        data-testid="toggle-guides"
        @click="emit('toggle-guides')"
      >
        <span class="doc-toggle__dot" aria-hidden="true"></span>
        편집 점선
      </button>
    </div>

    <div class="doc-canvas-toolbar__group doc-canvas-toolbar__popover-wrap">
      <button type="button" class="doc-btn doc-btn--ghost doc-btn--small" @click="charsOpen = !charsOpen">
        특수문자
      </button>
      <div v-if="charsOpen" class="doc-popover doc-char-grid" role="dialog" aria-label="특수문자">
        <button
          v-for="char in SPECIAL_CHARS"
          :key="char"
          type="button"
          class="doc-char"
          data-testid="special-char"
          @click="pickChar(char)"
        >
          {{ char }}
        </button>
      </div>
    </div>

    <div class="doc-canvas-toolbar__group doc-canvas-toolbar__right">
      <label class="doc-zoom">
        <span class="doc-mng__sr-only">확대 비율</span>
        <select
          class="doc-select doc-select--small"
          :value="String(zoom)"
          data-testid="zoom-select"
          @change="emit('update:zoom', Number($event.target.value))"
        >
          <option v-for="value in zoomOptions" :key="value" :value="String(value)">{{ value }}%</option>
        </select>
      </label>
    </div>
  </div>
</template>
