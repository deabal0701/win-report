<script setup>
import { ref } from 'vue'

defineProps({
  html: { type: String, default: '' },
  stampLayerHtml: { type: String, default: '' },
  watermarkLayerHtml: { type: String, default: '' },
  editorType: { type: String, default: 'direct' },
})

const emit = defineEmits(['close', 'update-field'])

const sheetBody = ref(null)
const padField = ref('')
const padCanvas = ref(null)
let drawing = false

function onInput(event) {
  const el = event.target
  if (!(el instanceof HTMLInputElement) && !(el instanceof HTMLSelectElement) && !(el instanceof HTMLTextAreaElement)) return
  const field = el.getAttribute('data-pf-field') || el.getAttribute('data-pf-radio') || el.getAttribute('data-pf-check')
  if (!field) return
  if (el instanceof HTMLInputElement && el.type === 'checkbox') {
    emit('update-field', field, el.checked)
    return
  }
  if (el instanceof HTMLInputElement && el.type === 'radio') {
    if (el.checked) emit('update-field', field, el.value)
    return
  }
  emit('update-field', field, el.value)
}

function onFileChange(event) {
  const input = event.target
  if (!(input instanceof HTMLInputElement) || input.type !== 'file') return
  const label = input.closest('[data-pf-node="formAttachment"]')
  const field = label?.getAttribute('data-pf-field')
  if (!field) return
  const files = Array.from(input.files || [])
  const max = Number(label.getAttribute('data-pf-max') || 1)
  const accept = String(label.getAttribute('data-pf-accept') || '')
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean)
  const allowed = files.filter((file) => {
    if (!accept.length) return true
    const name = file.name.toLowerCase()
    return accept.some((rule) => (rule.startsWith('.') ? name.endsWith(rule) : file.type === rule))
  })
  const names = allowed.slice(0, max).map((file) => ({ name: file.name, size: file.size, type: file.type }))
  const nameEl = label.querySelector('.pf-attachment__name')
  if (nameEl) nameEl.textContent = names.length ? names.map((item) => item.name).join(', ') : '선택된 파일 없음'
  emit('update-field', field, names)
}

function onClick(event) {
  const target = event.target instanceof Element ? event.target.closest('[data-pf-node="formSignature"]') : null
  if (!target) return
  padField.value = target.getAttribute('data-pf-field') || ''
  requestAnimationFrame(() => preparePad())
}

function preparePad() {
  const canvas = padCanvas.value
  if (!canvas) return
  const ctx = canvas.getContext?.('2d')
  if (!ctx) return
  ctx.lineWidth = 2.4
  ctx.lineCap = 'round'
  ctx.strokeStyle = '#111827'
}

function pointerPos(event) {
  const canvas = padCanvas.value
  const rect = canvas?.getBoundingClientRect?.() || { left: 0, top: 0, width: 1, height: 1 }
  const scaleX = canvas.width / (rect.width || 1)
  const scaleY = canvas.height / (rect.height || 1)
  return { x: (event.clientX - rect.left) * scaleX, y: (event.clientY - rect.top) * scaleY }
}

function startDraw(event) {
  const ctx = padCanvas.value?.getContext?.('2d')
  if (!ctx) return
  drawing = true
  const { x, y } = pointerPos(event)
  ctx.beginPath()
  ctx.moveTo(x, y)
}

function draw(event) {
  if (!drawing) return
  const ctx = padCanvas.value?.getContext?.('2d')
  if (!ctx) return
  const { x, y } = pointerPos(event)
  ctx.lineTo(x, y)
  ctx.stroke()
}

function endDraw() {
  drawing = false
}

function clearPad() {
  const canvas = padCanvas.value
  const ctx = canvas?.getContext?.('2d')
  if (!canvas || !ctx) return
  ctx.clearRect(0, 0, canvas.width, canvas.height)
}

function savePad() {
  const canvas = padCanvas.value
  const field = padField.value
  if (!canvas || !field) {
    padField.value = ''
    return
  }
  const dataUrl = canvas.toDataURL?.('image/png') || ''
  emit('update-field', field, dataUrl)
  const box = sheetBody.value?.querySelector?.(`[data-pf-node="formSignature"][data-pf-field="${field}"] .pf-signature__box`)
  if (box) box.innerHTML = `<img class="pf-signature__img" src="${dataUrl}" alt="서명">`
  padField.value = ''
}

function closePad() {
  padField.value = ''
}
</script>

<template>
  <div class="doc-dialog-backdrop" @click.self="emit('close')">
    <div class="doc-preview" role="dialog" aria-modal="true" aria-label="작성 화면 미리보기">
      <header class="doc-preview__head">
        <h2 class="doc-preview__title">작성 화면 미리보기</h2>
        <button type="button" class="doc-dialog__close" aria-label="닫기" @click="emit('close')">×</button>
      </header>
      <div class="doc-preview__body">
        <div class="doc-preview__scroll">
          <div class="a4-sheet doc-preview__sheet">
            <div class="doc-watermark-layer" v-html="watermarkLayerHtml"></div>
            <div
              v-if="editorType === 'direct'"
              ref="sheetBody"
              class="a4-content report-content preview-content"
              @input="onInput"
              @change="onInput"
              @click="onClick"
              v-html="html"
            ></div>
            <div v-else ref="sheetBody" class="doc-preview__file">
              <p class="doc-fields__empty">파일 불러오기 양식은 배치한 칸을 화면에서 확인합니다.</p>
            </div>
            <div class="doc-stamp-layer" v-html="stampLayerHtml"></div>
          </div>
        </div>
      </div>

      <div v-if="padField" class="doc-dialog-backdrop doc-sign-pad" @click.self="closePad">
        <div class="doc-dialog" role="dialog" aria-modal="true" aria-label="서명 입력">
          <h3 class="doc-dialog__title">서명 입력</h3>
          <canvas
            ref="padCanvas"
            class="doc-sign-pad__canvas"
            width="480"
            height="180"
            @pointerdown.prevent="startDraw"
            @pointermove.prevent="draw"
            @pointerup="endDraw"
            @pointerleave="endDraw"
          ></canvas>
          <div class="doc-confirm__actions">
            <button type="button" class="doc-btn doc-btn--ghost" @click="clearPad">지우기</button>
            <button type="button" class="doc-btn doc-btn--primary" data-testid="sign-save" @click="savePad">서명 넣기</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
