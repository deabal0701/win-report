<script setup>
import { computed, reactive, watch } from 'vue'
import { INSAIT_DATA_ITEMS, INSAIT_SAMPLE_DATA } from '../../data/insaitDataItems'
import { KIND_REASONS, getDocKind } from '../../data/docKinds'
import { fieldMeta } from '../../data/docFieldMeta'

const props = defineProps({
  selected: { type: Object, default: null },
  kind: { type: String, default: 'form' },
  ownerSelectable: { type: Boolean, default: false },
  editorType: { type: String, default: 'direct' },
  jsonText: { type: String, default: '{}' },
  jsonError: { type: String, default: '' },
  overlay: { type: Object, default: () => ({}) },
})

const emit = defineEmits([
  'update-selected',
  'delete-selected',
  'update:json-text',
  'update-overlay',
  'update-watermark',
  'add-stamp',
  'remove-stamp',
])

const kindInfo = computed(() => getDocKind(props.kind))
const meta = computed(() => (props.selected ? fieldMeta(props.selected.type) : null))
const attrs = computed(() => props.selected?.attrs || {})
const isFileBox = computed(() => props.editorType === 'file' && props.selected?.box === true)

const selectedKey = computed(() =>
  props.selected ? `${props.selected.type}:${props.selected.pos}:${props.selected.id || ''}` : '',
)

const form = reactive({
  field: '',
  width: '',
  height: '',
  placeholder: '',
  label: '',
  text: '',
  options: '',
  rows: 3,
  accept: '',
  maxCount: 1,
  x: 0,
  y: 0,
  boxWidth: 0,
  boxHeight: 0,
})

function toNumber(value, fallback = 0) {
  const number = Number.parseFloat(value)
  return Number.isFinite(number) ? number : fallback
}

function sync() {
  const a = attrs.value
  form.field = a.field || ''
  form.width = a.width || ''
  form.height = a.height || ''
  form.placeholder = a.placeholder || ''
  form.label = a.label || ''
  form.text = a.text || ''
  form.options = Array.isArray(a.options) ? a.options.join('\n') : ''
  form.rows = a.rows ?? 3
  form.accept = a.accept || ''
  form.maxCount = a.maxCount ?? 1
  form.x = toNumber(a.x, 0)
  form.y = toNumber(a.y, 0)
  form.boxWidth = toNumber(a.width, 20)
  form.boxHeight = toNumber(a.height, 6)
}

watch(() => [selectedKey.value, props.selected], sync, { immediate: true, deep: true })

function patch(patchValue) {
  emit('update-selected', patchValue)
}

function commitField() {
  const next = String(form.field || '').trim()
  if (!next) {
    form.field = attrs.value.field || ''
    return
  }
  if (next !== attrs.value.field) patch({ field: next })
}

function normalizeSize(value, fallback) {
  const raw = String(form[value] || '').trim()
  if (!raw) return fallback
  return /^\d+(\.\d+)?$/.test(raw) ? `${raw}px` : raw
}

function commitWidth() {
  form.width = normalizeSize('width', attrs.value.width || '160px')
  if (form.width !== attrs.value.width) patch({ width: form.width })
}

function commitHeight() {
  form.height = normalizeSize('height', attrs.value.height || '56px')
  if (form.height !== attrs.value.height) patch({ height: form.height })
}

function commitPlaceholder() {
  if (form.placeholder !== attrs.value.placeholder) patch({ placeholder: form.placeholder })
}

function commitLabel() {
  if (form.label !== attrs.value.label) patch({ label: form.label })
}

function commitText() {
  if (form.text !== attrs.value.text) patch({ text: form.text })
}

function commitOptions() {
  const options = String(form.options || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
  form.options = options.join('\n')
  if (options.join('\n') !== (attrs.value.options || []).join('\n')) patch({ options })
}

function commitRows() {
  const rows = Math.max(1, Math.min(20, Number(form.rows) || 3))
  form.rows = rows
  if (rows !== attrs.value.rows) patch({ rows })
}

function commitAccept() {
  if (form.accept !== attrs.value.accept) patch({ accept: form.accept })
}

function commitMax() {
  const maxCount = Math.max(1, Math.min(10, Number(form.maxCount) || 1))
  form.maxCount = maxCount
  if (maxCount !== attrs.value.maxCount) patch({ maxCount })
}

function commitGeometry() {
  patch({
    x: Math.min(100, Math.max(0, toNumber(form.x, 0))),
    y: Math.min(100, Math.max(0, toNumber(form.y, 0))),
    width: Math.min(100, Math.max(5, toNumber(form.boxWidth, 20))),
    height: Math.min(100, Math.max(3, toNumber(form.boxHeight, 6))),
  })
}
</script>

<template>
  <div class="doc-props">
    <div v-if="!selected" class="doc-props__empty" data-testid="props-empty">
      문서에서 요소를 누르면 여기에서 설정을 바꿀 수 있습니다
    </div>

    <section v-if="selected" class="doc-props__section" data-testid="props-selected">
      <header class="doc-props__head">
        <h3 class="doc-props__title">선택한 요소</h3>
        <span class="doc-kind-badge doc-kind-badge--neutral">{{ meta?.label }}</span>
      </header>

      <label v-if="isFileBox" class="doc-form-row">
        <span class="doc-form-row__label">위치 X (%)</span>
        <input v-model="form.x" type="number" class="doc-input" min="0" max="100" @change="commitGeometry" />
      </label>
      <label v-if="isFileBox" class="doc-form-row">
        <span class="doc-form-row__label">위치 Y (%)</span>
        <input v-model="form.y" type="number" class="doc-input" min="0" max="100" @change="commitGeometry" />
      </label>
      <label v-if="isFileBox" class="doc-form-row">
        <span class="doc-form-row__label">크기 가로 (%)</span>
        <input v-model="form.boxWidth" type="number" class="doc-input" min="5" max="100" @change="commitGeometry" />
      </label>
      <label v-if="isFileBox" class="doc-form-row">
        <span class="doc-form-row__label">크기 세로 (%)</span>
        <input v-model="form.boxHeight" type="number" class="doc-input" min="3" max="100" @change="commitGeometry" />
      </label>

      <label v-if="selected.type !== 'fixedText'" class="doc-form-row">
        <span class="doc-form-row__label">필드 이름 (변수명)</span>
        <input
          v-model="form.field"
          type="text"
          class="doc-input"
          data-testid="prop-field"
          placeholder="예: 회사명"
          @change="commitField"
          @blur="commitField"
          @keydown.enter.prevent="$event.target.blur()"
        />
      </label>

      <label v-if="selected.type !== 'fixedText'" class="doc-check-row">
        <input
          type="checkbox"
          :checked="Boolean(attrs.required)"
          data-testid="prop-required"
          @change="patch({ required: $event.target.checked })"
        />
        <span>필수 입력</span>
      </label>

      <fieldset v-if="selected.type !== 'fixedText'" class="doc-fieldset">
        <legend class="doc-form-row__label">입력 담당</legend>
        <label class="doc-radio-row" :class="{ 'is-disabled': !ownerSelectable }">
          <input
            type="radio"
            name="doc-owner"
            value="recipient"
            :checked="(attrs.owner || 'recipient') !== 'company'"
            :disabled="!ownerSelectable"
            @change="patch({ owner: 'recipient' })"
          />
          <span>받는 사람</span>
        </label>
        <label class="doc-radio-row" :class="{ 'is-disabled': !ownerSelectable }">
          <input
            type="radio"
            name="doc-owner"
            value="company"
            :checked="attrs.owner === 'company'"
            :disabled="!ownerSelectable"
            @change="patch({ owner: 'company' })"
          />
          <span>회사</span>
        </label>
        <p v-if="!ownerSelectable" class="doc-props__reason">{{ KIND_REASONS.owner }}</p>
      </fieldset>

      <template v-if="['formText', 'formNumber'].includes(selected.type)">
        <label class="doc-form-row">
          <span class="doc-form-row__label">안내문구</span>
          <input v-model="form.placeholder" type="text" class="doc-input" @change="commitPlaceholder" />
        </label>
        <label class="doc-form-row">
          <span class="doc-form-row__label">너비</span>
          <input v-model="form.width" type="text" class="doc-input" placeholder="160px" @change="commitWidth" />
        </label>
      </template>

      <template v-if="selected.type === 'formDate'">
        <label class="doc-form-row">
          <span class="doc-form-row__label">너비</span>
          <input v-model="form.width" type="text" class="doc-input" placeholder="150px" @change="commitWidth" />
        </label>
      </template>

      <template v-if="['formSelect', 'formRadio'].includes(selected.type)">
        <label class="doc-form-row">
          <span class="doc-form-row__label">옵션 (한 줄에 하나)</span>
          <textarea v-model="form.options" rows="4" class="doc-input doc-textarea" @change="commitOptions"></textarea>
        </label>
      </template>

      <template v-if="selected.type === 'formSelect'">
        <label class="doc-form-row">
          <span class="doc-form-row__label">안내문구</span>
          <input v-model="form.placeholder" type="text" class="doc-input" @change="commitPlaceholder" />
        </label>
        <label class="doc-form-row">
          <span class="doc-form-row__label">너비</span>
          <input v-model="form.width" type="text" class="doc-input" @change="commitWidth" />
        </label>
      </template>

      <template v-if="selected.type === 'formRadio'">
        <label class="doc-form-row">
          <span class="doc-form-row__label">배치</span>
          <select class="doc-select" :value="attrs.direction || 'horizontal'" @change="patch({ direction: $event.target.value })">
            <option value="horizontal">가로</option>
            <option value="vertical">세로</option>
          </select>
        </label>
      </template>

      <template v-if="selected.type === 'formCheckbox'">
        <label class="doc-form-row">
          <span class="doc-form-row__label">체크 라벨</span>
          <input v-model="form.label" type="text" class="doc-input" @change="commitLabel" />
        </label>
      </template>

      <template v-if="selected.type === 'formTextarea'">
        <label class="doc-form-row">
          <span class="doc-form-row__label">안내문구</span>
          <input v-model="form.placeholder" type="text" class="doc-input" @change="commitPlaceholder" />
        </label>
        <label class="doc-form-row">
          <span class="doc-form-row__label">너비</span>
          <input v-model="form.width" type="text" class="doc-input" @change="commitWidth" />
        </label>
        <label class="doc-form-row">
          <span class="doc-form-row__label">행 수</span>
          <input v-model="form.rows" type="number" min="1" max="20" class="doc-input" @change="commitRows" />
        </label>
      </template>

      <template v-if="selected.type === 'formLink'">
        <label class="doc-form-row">
          <span class="doc-form-row__label">안내문구</span>
          <input v-model="form.placeholder" type="text" class="doc-input" @change="commitPlaceholder" />
        </label>
        <label class="doc-form-row">
          <span class="doc-form-row__label">너비</span>
          <input v-model="form.width" type="text" class="doc-input" @change="commitWidth" />
        </label>
      </template>

      <template v-if="selected.type === 'formSignature'">
        <label class="doc-form-row">
          <span class="doc-form-row__label">서명자 안내문구</span>
          <input v-model="form.label" type="text" class="doc-input" @change="commitLabel" />
        </label>
        <label class="doc-form-row">
          <span class="doc-form-row__label">상자 가로</span>
          <input v-model="form.width" type="text" class="doc-input" @change="commitWidth" />
        </label>
        <label class="doc-form-row">
          <span class="doc-form-row__label">상자 세로</span>
          <input v-model="form.height" type="text" class="doc-input" @change="commitHeight" />
        </label>
      </template>

      <template v-if="selected.type === 'formAttachment'">
        <label class="doc-form-row">
          <span class="doc-form-row__label">라벨</span>
          <input v-model="form.label" type="text" class="doc-input" @change="commitLabel" />
        </label>
        <label class="doc-form-row">
          <span class="doc-form-row__label">허용 확장자</span>
          <input v-model="form.accept" type="text" class="doc-input" @change="commitAccept" />
        </label>
        <label class="doc-form-row">
          <span class="doc-form-row__label">최대 개수</span>
          <input v-model="form.maxCount" type="number" min="1" max="10" class="doc-input" @change="commitMax" />
        </label>
      </template>

      <template v-if="selected.type === 'fixedText'">
        <label class="doc-form-row">
          <span class="doc-form-row__label">문구</span>
          <textarea v-model="form.text" rows="3" class="doc-input doc-textarea" @change="commitText"></textarea>
        </label>
        <label class="doc-form-row">
          <span class="doc-form-row__label">글자 크기</span>
          <input
            type="text"
            class="doc-input"
            :value="attrs.fontSize"
            @change="patch({ fontSize: $event.target.value })"
          />
        </label>
        <label class="doc-form-row">
          <span class="doc-form-row__label">정렬</span>
          <select class="doc-select" :value="attrs.align || 'left'" @change="patch({ align: $event.target.value })">
            <option value="left">왼쪽</option>
            <option value="center">가운데</option>
            <option value="right">오른쪽</option>
          </select>
        </label>
        <label class="doc-check-row">
          <input type="checkbox" :checked="Boolean(attrs.bold)" @change="patch({ bold: $event.target.checked })" />
          <span>굵게</span>
        </label>
        <label class="doc-form-row">
          <span class="doc-form-row__label">색</span>
          <input type="color" class="doc-color" :value="attrs.color || '#444444'" @change="patch({ color: $event.target.value })" />
        </label>
      </template>

      <button type="button" class="doc-btn doc-btn--danger doc-btn--block" data-testid="delete-element" @click="emit('delete-selected')">
        이 칸 삭제
      </button>
    </section>

    <section v-if="!selected" class="doc-props__section">
      <h3 class="doc-props__title">문서 설정</h3>
      <div class="doc-props__setting">
        <span class="doc-form-row__label">양식 종류</span>
        <span class="doc-kind-badge" :class="`doc-kind-badge--${kindInfo.tone}`">{{ kindInfo.label }} (읽기)</span>
      </div>
      <p class="doc-props__reason">{{ kindInfo.ruleText }}</p>

      <details class="doc-details" open>
        <summary class="doc-details__summary">도장 · 워터마크</summary>
        <div class="doc-details__body">
          <label class="doc-check-row">
            <input
              type="checkbox"
              :checked="Boolean(overlay.showStamp)"
              @change="emit('update-overlay', { showStamp: $event.target.checked })"
            />
            <span>도장(직인) 표시</span>
          </label>
          <button type="button" class="doc-btn doc-btn--ghost doc-btn--small doc-btn--block" @click="emit('add-stamp')">
            회사 직인 추가
          </button>
          <ul v-if="(overlay.stamps || []).length" class="doc-stamp-list">
            <li v-for="stamp in overlay.stamps" :key="stamp.id" class="doc-stamp-list__item">
              <span>{{ stamp.label || '법인 직인' }}</span>
              <button type="button" class="doc-icon-btn" aria-label="도장 삭제" @click="emit('remove-stamp', stamp.id)">×</button>
            </li>
          </ul>
          <label class="doc-check-row">
            <input
              type="checkbox"
              :checked="Boolean(overlay.showWatermark)"
              @change="emit('update-overlay', { showWatermark: $event.target.checked })"
            />
            <span>배경 워터마크</span>
          </label>
          <input
            v-if="overlay.showWatermark"
            type="text"
            class="doc-input"
            :value="overlay.watermark?.text || ''"
            placeholder="워터마크 문구"
            @change="emit('update-watermark', { text: $event.target.value })"
          />
        </div>
      </details>

      <details class="doc-details">
        <summary class="doc-details__summary">입력 데이터 (인사잇 샘플 · 읽기 전용)</summary>
        <div class="doc-details__body">
          <table class="doc-data-table">
            <tbody>
              <tr v-for="item in INSAIT_DATA_ITEMS" :key="item.key">
                <th scope="row">{{ item.label }}</th>
                <td>{{ INSAIT_SAMPLE_DATA[item.key] || '(빈 값)' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </details>

      <details class="doc-details">
        <summary class="doc-details__summary">JSON 데이터 (고급)</summary>
        <div class="doc-details__body">
          <textarea
            class="doc-input doc-textarea json-editor"
            spellcheck="false"
            rows="8"
            :value="jsonText"
            @input="emit('update:json-text', $event.target.value)"
          ></textarea>
          <p v-if="jsonError" class="doc-json-status doc-json-status--error">{{ jsonError }}</p>
          <p v-else class="doc-json-status">유효한 JSON</p>
        </div>
      </details>
    </section>
  </div>
</template>
