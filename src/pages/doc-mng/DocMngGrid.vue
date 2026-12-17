<script setup>
import { computed } from 'vue'
import DocMngCard from './DocMngCard.vue'
import { kindLabel } from '../../data/docKinds'

const props = defineProps({
  docs: { type: Array, default: () => [] },
  kind: { type: String, default: 'all' },
  query: { type: String, default: '' },
})

const emit = defineEmits(['edit', 'register'])

const emptyMessage = computed(() => {
  if (props.query) return `‘${props.query}’에 맞는 양식을 찾지 못했습니다.`
  if (props.kind !== 'all') return `등록된 ${kindLabel(props.kind)} 양식이 없습니다. [등록]으로 첫 양식을 만들어 보세요.`
  return '등록된 양식이 없습니다. [등록]으로 첫 양식을 만들어 보세요.'
})
</script>

<template>
  <div class="doc-mng-grid-wrap">
    <div v-if="docs.length" class="doc-mng-grid" data-testid="doc-mng-grid">
      <DocMngCard v-for="doc in docs" :key="doc.id" :doc="doc" @edit="emit('edit', $event)" />
    </div>
    <div v-else class="doc-mng-empty">
      <p class="doc-mng-empty__text">{{ emptyMessage }}</p>
      <button type="button" class="doc-btn doc-btn--primary" @click="emit('register')">등록</button>
    </div>
  </div>
</template>
