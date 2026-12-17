<script setup>
defineProps({
  value: { type: String, default: '' },
})

const emit = defineEmits(['input'])

function onInput(event) {
  emit('input', event.target.value)
}

function clear(input) {
  emit('input', '')
  void input
}
</script>

<template>
  <div class="doc-mng-search">
    <span class="doc-mng-search__icon" aria-hidden="true">⌕</span>
    <input
      type="search"
      class="doc-mng-search__input"
      :value="value"
      placeholder="양식 이름으로 검색"
      aria-label="양식 이름으로 검색"
      @input="onInput"
    />
    <button v-if="value" type="button" class="doc-mng-search__clear" aria-label="검색어 지우기" @click="emit('input', '')">
      ×
    </button>
  </div>
</template>
