<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  mode: { type: String, default: 'register' },
  name: { type: String, default: '' },
  nameError: { type: String, default: '' },
  savedAtText: { type: String, default: '' },
  editorType: { type: String, default: 'direct' },
  hasSaved: { type: Boolean, default: false },
})

const emit = defineEmits([
  'back',
  'update:name',
  'temp-save',
  'save',
  'preview',
  'download-html',
  'copy-html',
  'print',
  'open-overlay',
  'delete',
])

const moreOpen = ref(false)
const title = computed(() => (props.mode === 'edit' ? '편집' : '작성'))
const printDisabled = computed(() => props.editorType === 'file')

function onNameInput(event) {
  emit('update:name', event.target.value)
}

function run(action) {
  moreOpen.value = false
  emit(action)
}
</script>

<template>
  <header class="doc-topbar">
    <button type="button" class="doc-icon-btn doc-topbar__back" aria-label="뒤로" data-testid="editor-back" @click="emit('back')">
      ←
    </button>
    <span class="doc-topbar__title" data-testid="editor-title">{{ title }}</span>
    <input
      type="text"
      class="doc-topbar__name"
      :class="{ 'is-error': !!nameError }"
      :value="name"
      maxlength="60"
      placeholder="양식 이름을 입력하세요"
      aria-label="양식 이름"
      data-testid="editor-name"
      @input="onNameInput"
    />
    <span v-if="nameError" class="doc-topbar__error">{{ nameError }}</span>
    <span v-else-if="savedAtText" class="doc-topbar__saved">{{ savedAtText }}</span>

    <div class="doc-topbar__actions">
      <button type="button" class="doc-btn" data-testid="temp-save" @click="emit('temp-save')">임시저장</button>
      <button type="button" class="doc-btn doc-btn--primary" data-testid="save-done" @click="emit('save')">
        저장 후 완료
      </button>
      <button type="button" class="doc-btn" data-testid="preview" @click="emit('preview')">미리보기</button>
      <div class="doc-more">
        <button type="button" class="doc-btn" data-testid="more" @click="moreOpen = !moreOpen">더보기 ▾</button>
        <div v-if="moreOpen" class="doc-more__menu" role="menu">
          <button type="button" class="doc-more__item" @click="run('download-html')">HTML 내려받기</button>
          <button type="button" class="doc-more__item" @click="run('copy-html')">HTML 복사</button>
          <button type="button" class="doc-more__item" :disabled="printDisabled" @click="run('print')">
            인쇄 / PDF
          </button>
          <p v-if="printDisabled" class="doc-more__note">
            파일 불러오기 양식은 화면 배치와 저장까지 지원합니다.
          </p>
          <button type="button" class="doc-more__item" @click="run('open-overlay')">도장 · 워터마크 열기</button>
          <hr class="doc-more__divider" />
          <button type="button" class="doc-more__item doc-more__item--danger" :disabled="!hasSaved" @click="run('delete')">
            양식 삭제
          </button>
        </div>
      </div>
    </div>
  </header>
</template>
