<script setup>
defineProps({
  title: { type: String, default: '저장하지 않은 변경이 있습니다' },
})

const emit = defineEmits(['continue', 'discard', 'temp-save'])
</script>

<template>
  <div class="doc-dialog-backdrop" @click.self="emit('continue')">
    <div class="doc-dialog doc-confirm" role="dialog" aria-modal="true" aria-label="이탈 확인">
      <h2 class="doc-dialog__title">저장하지 않은 변경이 있습니다</h2>
      <p class="doc-dialog__desc">저장하지 않고 나가시겠습니까?</p>
      <div class="doc-confirm__actions">
        <button type="button" class="doc-btn doc-btn--ghost" data-testid="leave-continue" @click="emit('continue')">
          계속 편집
        </button>
        <button type="button" class="doc-btn" data-testid="leave-temp-save" @click="emit('temp-save')">
          임시저장 후 나가기
        </button>
        <button type="button" class="doc-btn doc-btn--danger" data-testid="leave-discard" @click="emit('discard')">
          저장하지 않고 나가기
        </button>
      </div>
    </div>
  </div>
</template>
