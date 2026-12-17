<script setup>
defineProps({
  tabs: { type: Array, default: () => [] },
  active: { type: String, default: 'all' },
})

const emit = defineEmits(['select'])

function onKeydown(event) {
  if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
  event.preventDefault()
  const index = event.currentTarget.getAttribute('data-index')
  const buttons = Array.from(event.currentTarget.parentElement.querySelectorAll('[role="tab"]'))
  const current = buttons.indexOf(event.currentTarget)
  const next = event.key === 'ArrowRight' ? current + 1 : current - 1
  if (next >= 0 && next < buttons.length) {
    buttons[next].focus()
    emit('select', buttons[next].getAttribute('data-kind'))
  }
  void index
}
</script>

<template>
  <div class="doc-mng-tabs" role="tablist" aria-label="문서 종류">
    <button
      v-for="tab in tabs"
      :key="tab.id"
      type="button"
      role="tab"
      class="doc-mng-tab"
      :class="{ 'is-active': active === tab.id }"
      :aria-selected="active === tab.id ? 'true' : 'false'"
      :data-kind="tab.id"
      :data-testid="`doc-tab-${tab.id}`"
      @click="emit('select', tab.id)"
      @keydown="onKeydown"
    >
      <span class="doc-mng-tab__label">{{ tab.label }}</span>
      <span class="doc-mng-tab__count">{{ tab.count }}</span>
    </button>
  </div>
</template>
