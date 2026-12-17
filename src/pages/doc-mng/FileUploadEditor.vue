<script setup>
import { computed, ref } from 'vue'
import { fieldMeta } from '../../data/docFieldMeta'
import { moveBox, normalizeBox, percentFromPoint, resizeBox } from '../../utils/fileLayout'

const props = defineProps({
  file: { type: Object, default: null },
  blobUrl: { type: String, default: '' },
  selectedId: { type: String, default: '' },
  armedItem: { type: Object, default: null },
})

const emit = defineEmits(['place', 'select', 'move', 'remove'])

const pageEl = ref(null)
const drag = ref(null)

const boxes = computed(() => props.file?.fields || [])
const fixedBoxes = computed(() => props.file?.fixed || [])
const allBoxes = computed(() => [...boxes.value, ...fixedBoxes.value])

const armedLabel = computed(() => props.armedItem?.label || '')

function rectOf() {
  return pageEl.value?.getBoundingClientRect?.() || { left: 0, top: 0, width: 1, height: 1 }
}

function onPageClick(event) {
  if (event.target !== event.currentTarget && !event.target.classList?.contains('file-box-layer')) return
  if (props.armedItem) {
    const point = percentFromPoint(rectOf(), event)
    emit('place', point)
    return
  }
  emit('select', '')
}

function onBoxPointerDown(event, box) {
  event.stopPropagation()
  emit('select', box.id)
  if (props.armedItem) return
  const rect = rectOf()
  drag.value = {
    mode: 'move',
    id: box.id,
    box: { ...normalizeBox(box) },
    startX: event.clientX,
    startY: event.clientY,
    rect,
    element: event.currentTarget,
  }
  window.addEventListener('pointermove', onPointerMove)
  window.addEventListener('pointerup', onPointerUp)
}

function onResizePointerDown(event, box) {
  event.stopPropagation()
  event.preventDefault()
  emit('select', box.id)
  drag.value = {
    mode: 'resize',
    id: box.id,
    box: { ...normalizeBox(box) },
    startX: event.clientX,
    startY: event.clientY,
    rect: rectOf(),
    element: event.currentTarget?.closest?.('.file-box') || event.currentTarget,
  }
  window.addEventListener('pointermove', onPointerMove)
  window.addEventListener('pointerup', onPointerUp)
}

function onPointerMove(event) {
  const state = drag.value
  if (!state) return
  const dx = ((event.clientX - state.startX) / state.rect.width) * 100
  const dy = ((event.clientY - state.startY) / state.rect.height) * 100
  const next =
    state.mode === 'resize'
      ? resizeBox(state.box, { dw: dx, dh: dy })
      : moveBox(state.box, { dx, dy })
  state.next = next
  if (state.element) {
    state.element.style.left = `${next.x}%`
    state.element.style.top = `${next.y}%`
    if (state.mode === 'resize') {
      state.element.style.width = `${next.width}%`
      state.element.style.height = `${next.height}%`
    }
  }
}

function onPointerUp() {
  const state = drag.value
  drag.value = null
  window.removeEventListener('pointermove', onPointerMove)
  window.removeEventListener('pointerup', onPointerUp)
  if (!state?.next) return
  emit('move', { id: state.id, ...state.next })
}

function styleOf(box) {
  const normalized = normalizeBox(box)
  return {
    left: `${normalized.x}%`,
    top: `${normalized.y}%`,
    width: `${normalized.width}%`,
    height: `${normalized.height}%`,
  }
}

function labelOf(box) {
  return fieldMeta(box.type).label
}

function fixedStyle(box) {
  return {
    ...styleOf(box),
    fontSize: box.fontSize || '10.5pt',
    fontWeight: box.bold ? '700' : '400',
    textAlign: box.align || 'left',
    color: box.color || '#444444',
  }
}
</script>

<template>
  <div class="file-editor">
    <div class="file-editor__bar">
      <span class="file-editor__name">{{ file?.background?.name || '올린 PDF 없음' }}</span>
      <span v-if="armedLabel" class="file-editor__armed">{{ armedLabel }} — PDF 위에서 놓을 위치를 클릭하세요</span>
    </div>
    <div class="file-editor__scroll">
      <div ref="pageEl" class="file-page" :class="{ 'is-armed': !!armedItem }" @click="onPageClick">
        <iframe v-if="blobUrl" class="file-page__pdf" :src="blobUrl" title="올린 PDF"></iframe>
        <div v-else class="file-page__empty">
          <p>PDF를 올리면 이 자리에 배경으로 보입니다.</p>
        </div>
        <div class="file-box-layer">
          <div
            v-for="box in boxes"
            :key="box.id"
            class="file-box"
            :class="{ 'is-selected': selectedId === box.id }"
            :style="styleOf(box)"
            :data-box-id="box.id"
            :data-box-type="box.type"
            @pointerdown="onBoxPointerDown($event, box)"
          >
            <span class="file-box__label">{{ labelOf(box) }}</span>
            <span class="file-box__field">{{ box.attrs?.field || '' }}</span>
            <span class="file-box__handle" aria-hidden="true" @pointerdown="onResizePointerDown($event, box)"></span>
          </div>
          <div
            v-for="box in fixedBoxes"
            :key="box.id"
            class="file-box file-box--fixed"
            :class="{ 'is-selected': selectedId === box.id }"
            :style="fixedStyle(box)"
            :data-box-id="box.id"
            :data-box-type="box.type"
            @pointerdown="onBoxPointerDown($event, box)"
          >
            <span class="file-box__text">{{ box.text }}</span>
            <span class="file-box__handle" aria-hidden="true" @pointerdown="onResizePointerDown($event, box)"></span>
          </div>
        </div>
      </div>
    </div>
    <p v-if="!allBoxes.length" class="file-editor__hint">
      왼쪽 요소 목록에서 칸을 골라 PDF 위에 놓으세요. 끌어서 옮기고 모서리로 크기를 바꿉니다.
    </p>
  </div>
</template>
