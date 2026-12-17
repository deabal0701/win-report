<script setup>
import { ref } from 'vue'
import { EditorContent } from '@tiptap/vue-3'

const props = defineProps({
  editor: { type: Object, default: null },
  zoom: { type: Number, default: 100 },
  guides: { type: Boolean, default: false },
  armedLabel: { type: String, default: '' },
  stampLayerHtml: { type: String, default: '' },
  watermarkLayerHtml: { type: String, default: '' },
  docClass: { type: String, default: '' },
})

const emit = defineEmits(['canvas-click', 'update-stamp', 'select-stamp', 'cancel-arm'])

const sheetEl = ref(null)
let drag = null

function onClick(event) {
  emit('canvas-click', { clientX: event.clientX, clientY: event.clientY, target: event.target })
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

function onPointerDown(event) {
  const target = event.target instanceof Element ? event.target.closest('.doc-stamp') : null
  if (!target) return
  const id = target.getAttribute('data-stamp-id') || ''
  if (!id) return
  event.preventDefault()
  emit('select-stamp', id)

  const rect = sheetEl.value?.getBoundingClientRect?.()
  const startLeft = Number.parseFloat(target.style.left || '0') || 0
  const startTop = Number.parseFloat(target.style.top || '0') || 0
  drag = {
    id,
    element: target,
    startX: event.clientX,
    startY: event.clientY,
    startLeft,
    startTop,
    width: rect && rect.width ? rect.width : 680,
    height: rect && rect.height ? rect.height : 960,
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerUp)
  }
}

function onPointerMove(event) {
  if (!drag) return
  const x = clamp(drag.startLeft + ((event.clientX - drag.startX) / drag.width) * 100, 0, 95)
  const y = clamp(drag.startTop + ((event.clientY - drag.startY) / drag.height) * 100, 0, 95)
  drag.next = { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 }
  if (drag.element) {
    drag.element.style.left = `${drag.next.x}%`
    drag.element.style.top = `${drag.next.y}%`
  }
}

function onPointerUp() {
  if (!drag) return
  if (typeof window !== 'undefined') {
    window.removeEventListener('pointermove', onPointerMove)
    window.removeEventListener('pointerup', onPointerUp)
    window.removeEventListener('pointercancel', onPointerUp)
  }
  const { id, next, startLeft, startTop } = drag
  drag = null
  if (next && (next.x !== startLeft || next.y !== startTop)) emit('update-stamp', { id, ...next })
}

void props
</script>

<template>
  <div class="doc-canvas">
    <div v-if="armedLabel" class="doc-armed-banner">
      <span>{{ armedLabel }} — 문서에서 놓을 위치를 클릭하세요</span>
      <button type="button" class="doc-btn doc-btn--ghost doc-btn--small" @click="emit('cancel-arm')">Esc 취소</button>
    </div>
    <div class="doc-canvas__scroll">
      <div class="doc-canvas__zoom" :style="{ zoom: zoom / 100 }">
        <div
          ref="sheetEl"
          class="a4-sheet doc-sheet"
          :class="[{ 'is-guides': guides, 'is-armed': !!armedLabel }, docClass]"
          @click="onClick"
        >
          <div class="doc-watermark-layer" v-html="watermarkLayerHtml"></div>
          <EditorContent v-if="editor" :editor="editor" class="a4-content editor-host report-content" />
          <div
            class="doc-stamp-layer is-editable"
            v-html="stampLayerHtml"
            @pointerdown="onPointerDown"
          ></div>
        </div>
      </div>
    </div>
  </div>
</template>
