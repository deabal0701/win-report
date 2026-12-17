<script setup>
import { computed } from 'vue'
import { getDocKind } from '../../data/docKinds'

const props = defineProps({
  doc: { type: Object, required: true },
})

const emit = defineEmits(['edit'])

const kind = computed(() => getDocKind(props.doc.kind))

const updated = computed(() => {
  const raw = props.doc.updatedAt || props.doc.createdAt
  if (!raw) return ''
  const date = new Date(raw)
  if (Number.isNaN(date.getTime())) return ''
  return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}.${String(date.getDate()).padStart(2, '0')}`
})
</script>

<template>
  <article class="doc-card" :data-doc-id="doc.id" :data-kind="doc.kind">
    <div class="doc-card__top">
      <span class="doc-kind-badge" :class="`doc-kind-badge--${kind.tone}`">{{ kind.label }}</span>
      <span v-if="doc.status === 'draft'" class="doc-card__draft">임시저장</span>
    </div>
    <h2 class="doc-card__title">{{ doc.name || '(이름 없음)' }}</h2>
    <p class="doc-card__desc">{{ doc.description || kind.description }}</p>
    <div class="doc-card__foot">
      <span class="doc-card__date">수정일 {{ updated }}</span>
      <button type="button" class="doc-card__edit" @click="emit('edit', doc.id)">편집</button>
    </div>
  </article>
</template>
