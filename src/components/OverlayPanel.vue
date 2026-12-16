<script setup>
import { computed } from 'vue'
import { SEAL_OPTIONS, WATERMARK_PRESETS, STAMP_MIN_SIZE, STAMP_MAX_SIZE } from '../utils/overlay'

const props = defineProps({
  overlay: { type: Object, required: true },
  selectedStampId: { type: String, default: '' },
})

const emit = defineEmits([
  'update-overlay',
  'update-watermark',
  'update-stamp',
  'add-stamp',
  'remove-stamp',
  'reset-stamp',
  'select-stamp',
])

const stamps = computed(() => props.overlay.stamps || [])
const watermark = computed(() => props.overlay.watermark || {})
const selected = computed(
  () => stamps.value.find((stamp) => stamp.id === props.selectedStampId) || stamps.value[0] || null,
)

function setShowStamp(event) {
  emit('update-overlay', { showStamp: event.target.checked })
}

function setShowWatermark(event) {
  emit('update-overlay', { showWatermark: event.target.checked })
}

function patchStamp(patch) {
  if (!selected.value) return
  emit('update-stamp', { id: selected.value.id, patch })
}

function patchWatermark(patch) {
  emit('update-watermark', patch)
}

function onWatermarkText(event) {
  patchWatermark({ text: event.target.value })
}

function applyWatermarkPreset(preset) {
  patchWatermark({ ...preset })
}

function onStampImage(event) {
  const input = event.target
  const file = input.files && input.files[0]
  if (!file || !selected.value) return
  const reader = new FileReader()
  reader.onload = () => {
    emit('update-stamp', {
      id: selected.value.id,
      patch: { kind: 'image', src: String(reader.result || ''), name: file.name },
    })
  }
  reader.readAsDataURL(file)
  input.value = ''
}

/** 도장 종류 select — 내장 직인 3종 / 직접 올린 이미지 */
function onStampKind(event) {
  const value = event.target.value
  if (value === 'image') patchStamp({ kind: 'image', src: selected.value?.src || '' })
  else patchStamp({ kind: 'builtin', seal: value })
}

function numberValue(event, fallback = 0) {
  const value = Number.parseFloat(event.target.value)
  return Number.isFinite(value) ? value : fallback
}

function stampLabel(stamp, index) {
  const kind = stamp.kind === 'image' ? '이미지' : SEAL_OPTIONS.find((o) => o.value === stamp.seal)?.label || '직인'
  return stamp.name || `${kind.split(' ')[0]} ${index + 1}`
}
</script>

<template>
  <div class="overlay-panel">
    <!-- ------------------------------ 도장(직인) ------------------------------ -->
    <section class="panel-section">
      <div class="panel-section__head">
        <h3 class="panel-title">도장(직인) 오버레이</h3>
        <span class="count-badge">{{ stamps.length }}</span>
      </div>

      <label class="toggle-row">
        <input type="checkbox" :checked="overlay.showStamp" @change="setShowStamp" />
        <span>도장 표시 <small>(showStamp)</small></span>
      </label>

      <p class="panel-hint">
        A4 시트 위에서 도장을 <strong>끌어</strong> 글자·표 테두리와 겹치게 옮길 수 있습니다. 편집 모드에서만
        테두리와 손잡이가 보이고, 미리보기·인쇄·HTML 내보내기에는 도장만 남습니다.
      </p>

      <div v-if="stamps.length" class="stamp-list">
        <div
          v-for="(stamp, index) in stamps"
          :key="stamp.id"
          class="stamp-row"
          :class="{ 'is-active': selected && selected.id === stamp.id }"
        >
          <button type="button" class="stamp-row__pick" @click="emit('select-stamp', stamp.id)">
            <span class="stamp-row__dot" aria-hidden="true"></span>
            <span class="stamp-row__name">{{ stampLabel(stamp, index) }}</span>
            <span class="stamp-row__pos">x {{ Math.round(stamp.x) }}% · y {{ Math.round(stamp.y) }}%</span>
          </button>
          <button
            type="button"
            class="stamp-row__remove"
            title="이 도장 삭제"
            @click="emit('remove-stamp', stamp.id)"
          >
            ×
          </button>
        </div>
      </div>
      <p v-else class="panel-hint panel-hint--muted">아직 도장이 없습니다. 아래 “도장 추가”를 눌러 주세요.</p>

      <button type="button" class="btn btn--small btn--block" @click="emit('add-stamp')">+ 도장 추가</button>

      <template v-if="selected">
        <div class="overlay-divider"></div>

        <label class="form-row">
          <span class="form-row__label">도장 종류</span>
          <select
            class="text-input"
            :value="selected.kind === 'image' ? 'image' : selected.seal"
            @change="onStampKind"
          >
            <option v-for="option in SEAL_OPTIONS" :key="option.value" :value="option.value">
              {{ option.label }}
            </option>
            <option value="image">직접 올린 이미지 (PNG/JPG)</option>
          </select>
        </label>

        <div v-if="selected.kind === 'image'" class="form-row">
          <span class="form-row__label">도장 이미지 (투명 배경 PNG 권장)</span>
          <input type="file" accept="image/png,image/jpeg" class="file-input" @change="onStampImage" />
          <span v-if="selected.name" class="panel-hint panel-hint--muted">{{ selected.name }}</span>
        </div>

        <label class="form-row">
          <span class="form-row__label">크기 · {{ Math.round(selected.size) }}mm</span>
          <input
            type="range"
            class="range-input"
            :min="STAMP_MIN_SIZE"
            :max="STAMP_MAX_SIZE"
            step="1"
            :value="selected.size"
            @input="patchStamp({ size: numberValue($event, selected.size) })"
          />
        </label>

        <label class="form-row">
          <span class="form-row__label">투명도 · {{ Math.round(selected.opacity * 100) }}%</span>
          <input
            type="range"
            class="range-input"
            min="0.2"
            max="1"
            step="0.02"
            :value="selected.opacity"
            @input="patchStamp({ opacity: numberValue($event, selected.opacity) })"
          />
        </label>

        <label class="form-row">
          <span class="form-row__label">회전 · {{ Math.round(selected.rotation) }}°</span>
          <input
            type="range"
            class="range-input"
            min="-90"
            max="90"
            step="1"
            :value="selected.rotation"
            @input="patchStamp({ rotation: numberValue($event, selected.rotation) })"
          />
        </label>

        <div class="form-row form-row--split">
          <label class="split-field">
            <span class="form-row__label">위치 X (%)</span>
            <input
              type="number"
              class="text-input"
              step="0.5"
              :value="Math.round(selected.x * 10) / 10"
              @input="patchStamp({ x: numberValue($event, selected.x) })"
            />
          </label>
          <label class="split-field">
            <span class="form-row__label">위치 Y (%)</span>
            <input
              type="number"
              class="text-input"
              step="0.5"
              :value="Math.round(selected.y * 10) / 10"
              @input="patchStamp({ y: numberValue($event, selected.y) })"
            />
          </label>
        </div>

        <button type="button" class="btn btn--small btn--block" @click="emit('reset-stamp', selected.id)">
          원본 위치로
        </button>
        <button
          type="button"
          class="btn btn--danger btn--small btn--block"
          style="margin-top: 6px"
          @click="emit('remove-stamp', selected.id)"
        >
          이 도장 삭제
        </button>
      </template>
    </section>

    <!-- ------------------------------ 워터마크 ------------------------------ -->
    <section class="panel-section">
      <h3 class="panel-title">배경 워터마크</h3>

      <label class="toggle-row">
        <input type="checkbox" :checked="overlay.showWatermark" @change="setShowWatermark" />
        <span>워터마크 표시 <small>(showWatermark)</small></span>
      </label>

      <div class="preset-row">
        <button
          v-for="preset in WATERMARK_PRESETS"
          :key="preset.label"
          type="button"
          class="chip-btn"
          :class="{ 'is-active': watermark.text === preset.text }"
          @click="applyWatermarkPreset(preset)"
        >
          {{ preset.label }}
        </button>
      </div>

      <label class="form-row">
        <span class="form-row__label">문구 (직접 입력)</span>
        <input
          type="text"
          class="text-input"
          maxlength="40"
          :value="watermark.text"
          placeholder="예: 대외비"
          @input="onWatermarkText"
        />
      </label>

      <label class="form-row">
        <span class="form-row__label">배치</span>
        <select
          class="text-input"
          :value="watermark.mode"
          @change="patchWatermark({ mode: $event.target.value === 'tiled' ? 'tiled' : 'single' })"
        >
          <option value="single">중앙 대형 1개</option>
          <option value="tiled">대각선 바둑판 반복</option>
        </select>
      </label>

      <label class="form-row">
        <span class="form-row__label">글자 크기 · {{ Math.round(watermark.size) }}px</span>
        <input
          type="range"
          class="range-input"
          min="24"
          max="240"
          step="2"
          :value="watermark.size"
          @input="patchWatermark({ size: numberValue($event, watermark.size) })"
        />
      </label>

      <label class="form-row">
        <span class="form-row__label">투명도 · {{ Math.round(watermark.opacity * 100) }}%</span>
        <input
          type="range"
          class="range-input"
          min="0.03"
          max="0.5"
          step="0.01"
          :value="watermark.opacity"
          @input="patchWatermark({ opacity: numberValue($event, watermark.opacity) })"
        />
      </label>

      <label class="form-row">
        <span class="form-row__label">회전 · {{ Math.round(watermark.rotation) }}°</span>
        <input
          type="range"
          class="range-input"
          min="-60"
          max="60"
          step="1"
          :value="watermark.rotation"
          @input="patchWatermark({ rotation: numberValue($event, watermark.rotation) })"
        />
      </label>

      <label class="form-row form-row--inline">
        <span class="form-row__label">색상</span>
        <input
          type="color"
          class="color-input"
          :value="watermark.color"
          @input="patchWatermark({ color: $event.target.value })"
        />
        <span class="color-code">{{ watermark.color }}</span>
      </label>

      <p class="panel-hint panel-hint--muted">
        워터마크는 글자 뒤쪽 레이어에 깔리고, 도장은 글자 위쪽 레이어에 놓입니다. 인쇄·PDF·HTML 내보내기에도 같은
        순서로 반영됩니다.
      </p>
    </section>
  </div>
</template>

<style scoped>
.overlay-panel {
  padding-top: 2px;
}

.toggle-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  font-size: 12.5px;
  font-weight: 600;
  color: #1e293b;
  cursor: pointer;
}

.toggle-row input {
  width: 15px;
  height: 15px;
  accent-color: #1d4ed8;
}

.toggle-row small {
  color: #94a3b8;
  font-weight: 500;
}

.stamp-list {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin-bottom: 8px;
}

.stamp-row {
  display: flex;
  align-items: stretch;
  gap: 4px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  background: #ffffff;
  overflow: hidden;
}

.stamp-row.is-active {
  border-color: #2563eb;
  box-shadow: 0 0 0 1px rgba(37, 99, 235, 0.25);
}

.stamp-row__pick {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 7px 9px;
  border: none;
  background: transparent;
  font-size: 12px;
  color: #1e293b;
  text-align: left;
  cursor: pointer;
}

.stamp-row__dot {
  width: 11px;
  height: 11px;
  flex: none;
  border: 2px solid #c8102e;
  border-radius: 50%;
}

.stamp-row__name {
  font-weight: 700;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.stamp-row__pos {
  margin-left: auto;
  font-size: 10.5px;
  color: #64748b;
  white-space: nowrap;
}

.stamp-row__remove {
  width: 26px;
  border: none;
  border-left: 1px solid #e2e8f0;
  background: #f8fafc;
  color: #64748b;
  font-size: 15px;
  line-height: 1;
  cursor: pointer;
}

.stamp-row__remove:hover {
  background: #fee2e2;
  color: #b91c1c;
}

.overlay-divider {
  height: 1px;
  margin: 14px 0 12px;
  background: #e2e8f0;
}

.form-row--split {
  flex-direction: row;
  gap: 8px;
}

.split-field {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.form-row--inline {
  flex-direction: row;
  align-items: center;
  gap: 8px;
}

.range-input {
  width: 100%;
  accent-color: #1d4ed8;
}

.color-input {
  width: 44px;
  height: 28px;
  padding: 2px;
  border: 1px solid #cbd5e1;
  border-radius: 7px;
  background: #ffffff;
}

.color-code {
  font-size: 11.5px;
  color: #64748b;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}

.file-input {
  font-size: 11.5px;
}

.preset-row {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-bottom: 10px;
}

.chip-btn {
  padding: 5px 10px;
  border: 1px solid #cbd5e1;
  border-radius: 999px;
  background: #ffffff;
  color: #1e293b;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
}

.chip-btn.is-active {
  border-color: #1d4ed8;
  background: #eff6ff;
  color: #1d4ed8;
}
</style>
