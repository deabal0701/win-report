<script setup>
import { computed, ref, watch } from 'vue'
import { COMPONENT_META } from '../data/componentTypes'

const props = defineProps({
  selected: { type: Object, default: null },
  jsonText: { type: String, default: '{}' },
  jsonError: { type: String, default: '' },
  jsonKeys: { type: Array, default: () => [] },
  fields: { type: Array, default: () => [] },
  fieldValues: { type: Object, default: () => ({}) },
})

const emit = defineEmits(['update:jsonText', 'update-field-value', 'update-selected', 'delete-selected'])

const selectedMeta = computed(() => (props.selected ? COMPONENT_META[props.selected.type] : null))
const isTextLike = computed(
  () => !!props.selected && ['formText', 'formNumber', 'formSelect', 'formDate'].includes(props.selected.type),
)

/* 선택한 노드가 바뀔 때만 드래프트를 다시 채웁니다. (타이핑 중 값이 덮이지 않도록) */
const fieldDraft = ref('')
const widthDraft = ref('')
const optionsDraft = ref('')

const selectedKey = computed(() => {
  if (!props.selected) return ''
  return `${props.selected.type}:${props.selected.pos}`
})

watch(
  () => [selectedKey.value, props.selected?.attrs.field],
  () => {
    fieldDraft.value = props.selected?.attrs.field || ''
  },
  { immediate: true },
)

watch(
  () => [selectedKey.value, props.selected?.attrs.width],
  () => {
    widthDraft.value = props.selected?.attrs.width || ''
  },
  { immediate: true },
)

watch(
  () => [selectedKey.value, (props.selected?.attrs.options || []).join('\n')],
  () => {
    optionsDraft.value = (props.selected?.attrs.options || []).join('\n')
  },
  { immediate: true },
)

function patchSelected(patch) {
  emit('update-selected', patch)
}

function commitFieldName() {
  const next = fieldDraft.value.trim()
  const current = props.selected?.attrs.field || ''
  if (!next) {
    fieldDraft.value = current
    return
  }
  fieldDraft.value = next
  if (next !== current) patchSelected({ field: next })
}

function commitWidth() {
  let value = widthDraft.value.trim()
  if (/^\d+$/.test(value)) value = `${value}px`
  if (!value) value = props.selected?.attrs.width || '160px'
  widthDraft.value = value
  if (value !== props.selected?.attrs.width) patchSelected({ width: value })
}

function commitOptions() {
  const options = optionsDraft.value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
  const current = (props.selected?.attrs.options || []).join('\n')
  if (options.join('\n') !== current && options.length) patchSelected({ options })
  else if (!options.length) optionsDraft.value = current.split('\n').filter(Boolean).join('\n')
}

function fieldTypeLabel(type) {
  return COMPONENT_META[type]?.label || '컴포넌트'
}

function fieldDisplayLabel(field) {
  const a = field.attrs
  if (field.type === 'formCheckbox') return a.label || a.field
  return a.field || '(이름 없음)'
}

function onValueInput(field, event) {
  const el = event.target
  const value = el.type === 'checkbox' ? el.checked : el.value
  emit('update-field-value', field, value)
}
</script>

<template>
  <div class="data-panel">
    <section v-if="selected" class="panel-section panel-section--selected">
      <div class="panel-section__head">
        <h3 class="panel-title">선택한 컴포넌트</h3>
        <span class="type-badge" :class="`type-badge--${selectedMeta?.slug}`">{{ selectedMeta?.label }}</span>
      </div>

      <label class="form-row">
        <span class="form-row__label">필드 이름 (변수명)</span>
        <input
          v-model="fieldDraft"
          type="text"
          class="text-input"
          placeholder="예: 회사명"
          @change="commitFieldName"
          @blur="commitFieldName"
          @keydown.enter.prevent="$event.target.blur()"
        />
      </label>

      <template v-if="isTextLike">
        <label v-if="selected.type !== 'formDate'" class="form-row">
          <span class="form-row__label">안내문구 (placeholder)</span>
          <input
            type="text"
            class="text-input"
            :value="selected.attrs.placeholder"
            @input="patchSelected({ placeholder: $event.target.value })"
          />
        </label>

        <label class="form-row">
          <span class="form-row__label">너비</span>
          <input
            v-model="widthDraft"
            type="text"
            class="text-input"
            placeholder="예: 160px"
            @change="commitWidth"
            @blur="commitWidth"
            @keydown.enter.prevent="$event.target.blur()"
          />
        </label>
      </template>

      <label v-if="selected.type === 'formSelect'" class="form-row">
        <span class="form-row__label">콤보 옵션 (한 줄에 하나씩)</span>
        <textarea
          v-model="optionsDraft"
          class="text-input text-area"
          rows="4"
          placeholder="옵션 1&#10;옵션 2&#10;옵션 3"
          @change="commitOptions"
          @blur="commitOptions"
        ></textarea>
      </label>

      <label v-if="selected.type === 'formCheckbox'" class="form-row">
        <span class="form-row__label">체크 라벨</span>
        <input
          type="text"
          class="text-input"
          :value="selected.attrs.label"
          @input="patchSelected({ label: $event.target.value })"
        />
      </label>

      <button type="button" class="btn btn--danger btn--block" @click="emit('delete-selected')">
        이 컴포넌트 삭제
      </button>
    </section>

    <section class="panel-section">
      <h3 class="panel-title">데이터 바인딩 (JSON)</h3>
      <p class="panel-hint">
        <code v-text="'{{키}}'"></code> 변수의 값을 여기서 편집합니다. 미리보기·인쇄·HTML 내보내기 시 실제 값으로 치환됩니다.
      </p>
      <textarea
        class="json-editor"
        spellcheck="false"
        :value="jsonText"
        rows="12"
        @input="emit('update:jsonText', $event.target.value)"
      ></textarea>
      <p v-if="jsonError" class="json-status json-status--error">{{ jsonError }}</p>
      <p v-else class="json-status json-status--ok">유효한 JSON · 키 {{ jsonKeys.length }}개</p>
    </section>

    <section class="panel-section">
      <div class="panel-section__head">
        <h3 class="panel-title">폼 컴포넌트 값</h3>
        <span class="count-badge">{{ fields.length }}</span>
      </div>
      <p v-if="!fields.length" class="panel-hint panel-hint--muted">
        왼쪽 팔레트에서 텍스트·숫자·콤보박스 등을 문서로 끌어다 놓으면 여기에 필드가 추가됩니다.
      </p>
      <div v-else class="field-value-list">
        <div v-for="(field, index) in fields" :key="`${field.attrs.field}-${index}`" class="field-value-row">
          <div class="field-value-row__head">
            <span class="type-badge" :class="`type-badge--${COMPONENT_META[field.type]?.slug}`">
              {{ fieldTypeLabel(field.type) }}
            </span>
            <span class="field-value-row__name">{{ fieldDisplayLabel(field) }}</span>
          </div>

          <select
            v-if="field.type === 'formSelect'"
            class="text-input"
            :value="fieldValues[field.attrs.field] ?? ''"
            @change="onValueInput(field.attrs.field, $event)"
          >
            <option value="">{{ field.attrs.placeholder || '선택하세요' }}</option>
            <option v-for="opt in field.attrs.options || []" :key="opt" :value="opt">{{ opt }}</option>
          </select>

          <label v-else-if="field.type === 'formCheckbox'" class="checkbox-value">
            <input
              type="checkbox"
              :checked="Boolean(fieldValues[field.attrs.field])"
              @change="onValueInput(field.attrs.field, $event)"
            />
            <span>{{ field.attrs.label || '체크' }}</span>
          </label>

          <input
            v-else
            class="text-input"
            :type="field.type === 'formNumber' ? 'number' : field.type === 'formDate' ? 'date' : 'text'"
            :placeholder="field.attrs.placeholder || ''"
            :value="fieldValues[field.attrs.field] ?? ''"
            @input="onValueInput(field.attrs.field, $event)"
          />
        </div>
      </div>
    </section>
  </div>
</template>
