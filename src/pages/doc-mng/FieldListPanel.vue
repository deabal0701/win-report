<script setup>
import { computed } from 'vue'
import { fieldMeta } from '../../data/docFieldMeta'
import { INSAIT_DATA_ITEMS } from '../../data/insaitDataItems'

const props = defineProps({
  fields: { type: Array, default: () => [] },
  kind: { type: String, default: 'form' },
  ownerSelectable: { type: Boolean, default: false },
  usedDataKeys: { type: Array, default: () => [] },
  stampUsed: { type: Boolean, default: false },
})

const emit = defineEmits(['select'])

const total = computed(() => props.fields.length)

const companyFields = computed(() => (props.ownerSelectable ? props.fields.filter((field) => field.attrs?.owner === 'company') : []))
const recipientFields = computed(() =>
  props.ownerSelectable ? props.fields.filter((field) => field.attrs?.owner !== 'company') : props.fields,
)

const autoItems = computed(() => {
  const items = props.usedDataKeys.map((key) => {
    const meta = INSAIT_DATA_ITEMS.find((item) => item.key === key)
    return { id: `auto-${key}`, label: meta?.label || key, description: `{{${key}}}` }
  })
  if (props.stampUsed) items.push({ id: 'auto-stamp', label: '회사 직인', description: '도장 오버레이' })
  return items
})

function nameOf(field) {
  if (field.type === 'fixedText') return field.attrs?.text || '고정 문구'
  return field.attrs?.field || '(이름 없음)'
}

function labelOf(field) {
  return fieldMeta(field.type).label
}
</script>

<template>
  <div class="doc-fields" data-testid="field-list">
    <p class="doc-fields__summary">총 {{ total }}개</p>

    <section v-if="ownerSelectable" class="doc-fields__group" data-group="company">
      <h3 class="doc-fields__title">회사가 입력 ({{ companyFields.length }})</h3>
      <p v-if="!companyFields.length" class="doc-fields__empty">회사가 채우는 칸이 없습니다.</p>
      <ul class="doc-fields__list">
        <li v-for="(field, index) in companyFields" :key="`c-${field.pos}-${index}`">
          <button type="button" class="doc-field-row" @click="emit('select', field)">
            <span class="doc-field-row__badge">{{ labelOf(field) }}</span>
            <span class="doc-field-row__name">{{ nameOf(field) }}</span>
            <span v-if="field.attrs?.required" class="doc-field-row__req">*</span>
          </button>
        </li>
      </ul>
    </section>

    <section class="doc-fields__group" data-group="recipient">
      <h3 class="doc-fields__title">받는 사람이 입력 ({{ recipientFields.length }})</h3>
      <p v-if="!recipientFields.length" class="doc-fields__empty">받는 사람이 채우는 칸이 없습니다.</p>
      <ul class="doc-fields__list">
        <li v-for="(field, index) in recipientFields" :key="`r-${field.pos}-${index}`">
          <button type="button" class="doc-field-row" @click="emit('select', field)">
            <span class="doc-field-row__badge">{{ labelOf(field) }}</span>
            <span class="doc-field-row__name">{{ nameOf(field) }}</span>
            <span v-if="field.attrs?.required" class="doc-field-row__req">*</span>
          </button>
        </li>
      </ul>
    </section>

    <section class="doc-fields__group" data-group="auto">
      <h3 class="doc-fields__title">자동 채움 (읽기 전용) ({{ autoItems.length }})</h3>
      <p v-if="!autoItems.length" class="doc-fields__empty">문서에 넣은 인사잇 데이터 항목이 없습니다.</p>
      <ul class="doc-fields__list">
        <li v-for="item in autoItems" :key="item.id" class="doc-fields__auto" :data-auto-key="item.id">
          <span class="doc-field-row__badge doc-field-row__badge--auto">자동</span>
          <span class="doc-field-row__name">{{ item.label }}</span>
          <span class="doc-fields__var">{{ item.description }}</span>
        </li>
      </ul>
    </section>
  </div>
</template>
