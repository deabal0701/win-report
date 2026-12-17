<script setup>
import { computed } from 'vue'
import { NodeViewWrapper, nodeViewProps } from '@tiptap/vue-3'
import { fieldMeta } from '../data/docFieldMeta'

const props = defineProps(nodeViewProps)

const nodeTypeName = computed(() => props.node.type.name)
const meta = computed(() => fieldMeta(nodeTypeName.value))
const attrs = computed(() => props.node.attrs)

const fieldName = computed(() => attrs.value.field || '변수명 없음')

const summary = computed(() => {
  switch (nodeTypeName.value) {
    case 'formText':
      return attrs.value.placeholder || '내용을 입력하세요'
    case 'formNumber':
      return `숫자 · ${attrs.value.placeholder || '0'}`
    case 'formSelect': {
      const count = Array.isArray(attrs.value.options) ? attrs.value.options.length : 0
      return `${attrs.value.placeholder || '선택하세요'} ▾ · 옵션 ${count}개`
    }
    case 'formDate':
      return '날짜 선택'
    case 'formCheckbox':
      return `☐ ${attrs.value.label || '동의합니다'}`
    case 'formSignature':
      return `${attrs.value.label || '서명'} · ${attrs.value.width || '160px'} × ${attrs.value.height || '56px'}`
    case 'formRadio': {
      const count = Array.isArray(attrs.value.options) ? attrs.value.options.length : 0
      return `옵션 ${count}개 · ${attrs.value.direction === 'vertical' ? '세로' : '가로'}`
    }
    case 'formTextarea':
      return `${attrs.value.placeholder || '내용을 입력하세요'} · ${attrs.value.rows || 3}행`
    case 'formLink':
      return attrs.value.placeholder || 'https://'
    case 'formAttachment':
      return `${attrs.value.label || '첨부파일'} · 최대 ${attrs.value.maxCount || 1}개`
    case 'fixedText':
      return String(attrs.value.text || '').slice(0, 24)
    default:
      return ''
  }
})

function selectSelf(event) {
  event.preventDefault()
  event.stopPropagation()
  const pos = props.getPos()
  if (typeof pos === 'number') {
    props.editor.commands.setNodeSelection(pos)
  }
}

function removeSelf(event) {
  event.preventDefault()
  event.stopPropagation()
  props.deleteNode()
}
</script>

<template>
  <NodeViewWrapper
    as="span"
    class="pf-chip"
    :class="[`pf-chip--${meta.slug}`, { 'is-selected': selected }]"
    contenteditable="false"
    :data-field="attrs.field"
    :title="`${meta.label} 컴포넌트 · 클릭해서 오른쪽 패널에서 속성을 편집하세요`"
    @mousedown.prevent.stop="selectSelf"
    @click.stop="selectSelf"
  >
    <span class="pf-chip__icon" aria-hidden="true">{{ meta.icon }}</span>
    <span class="pf-chip__field">{{ fieldName }}</span>
    <span class="pf-chip__summary">{{ summary }}</span>
    <button
      type="button"
      class="pf-chip__remove"
      title="컴포넌트 삭제"
      aria-label="컴포넌트 삭제"
      @mousedown.stop.prevent
      @click="removeSelf"
    >
      ×
    </button>
  </NodeViewWrapper>
</template>

<style scoped>
.pf-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin: 0 2px;
  padding: 1px 4px 1px 3px;
  border: 1px dashed #6366f1;
  border-radius: 5px;
  background-color: #eef2ff;
  color: #3730a3;
  font-size: 0.82em;
  line-height: 1.5;
  vertical-align: baseline;
  white-space: nowrap;
  cursor: pointer;
  user-select: none;
}

.pf-chip:hover {
  background-color: #e0e7ff;
}

.pf-chip.is-selected {
  outline: 2px solid #2563eb;
  outline-offset: 1px;
  background-color: #dbeafe;
}

.pf-chip__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 15px;
  height: 15px;
  border-radius: 3px;
  background-color: #4f46e5;
  color: #ffffff;
  font-size: 0.72em;
  font-weight: 700;
  line-height: 1;
}

.pf-chip__field {
  font-weight: 700;
}

.pf-chip__summary {
  max-width: 150px;
  overflow: hidden;
  text-overflow: ellipsis;
  font-weight: 400;
  color: #4f46e5;
}

.pf-chip__remove {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 14px;
  height: 14px;
  margin-left: 1px;
  padding: 0;
  border: none;
  border-radius: 3px;
  background: transparent;
  color: #6366f1;
  font-size: 12px;
  line-height: 1;
  cursor: pointer;
}

.pf-chip__remove:hover {
  background-color: #fee2e2;
  color: #b91c1c;
}

.pf-chip--number {
  border-color: #0d9488;
  background-color: #f0fdfa;
  color: #115e59;
}
.pf-chip--number .pf-chip__icon {
  background-color: #0d9488;
}
.pf-chip--number .pf-chip__summary {
  color: #0f766e;
}

.pf-chip--select {
  border-color: #7c3aed;
  background-color: #f5f3ff;
  color: #5b21b6;
}
.pf-chip--select .pf-chip__icon {
  background-color: #7c3aed;
}
.pf-chip--select .pf-chip__summary {
  color: #6d28d9;
}

.pf-chip--date {
  border-color: #0284c7;
  background-color: #f0f9ff;
  color: #075985;
}
.pf-chip--date .pf-chip__icon {
  background-color: #0284c7;
}
.pf-chip--date .pf-chip__summary {
  color: #0369a1;
}

.pf-chip--checkbox {
  border-color: #059669;
  background-color: #ecfdf5;
  color: #065f46;
}
.pf-chip--checkbox .pf-chip__icon {
  background-color: #059669;
}
.pf-chip--checkbox .pf-chip__summary {
  color: #047857;
}

.pf-chip--signature {
  border-color: #0f766e;
  background-color: #f0fdfa;
  color: #115e59;
}
.pf-chip--signature .pf-chip__icon {
  background-color: #0f766e;
}
.pf-chip--signature .pf-chip__summary {
  color: #115e59;
}

.pf-chip--radio {
  border-color: #b45309;
  background-color: #fffbeb;
  color: #92400e;
}
.pf-chip--radio .pf-chip__icon {
  background-color: #b45309;
}
.pf-chip--radio .pf-chip__summary {
  color: #b45309;
}

.pf-chip--textarea {
  border-color: #475569;
  background-color: #f8fafc;
  color: #334155;
}
.pf-chip--textarea .pf-chip__icon {
  background-color: #475569;
}

.pf-chip--link {
  border-color: #1d4ed8;
  background-color: #eff6ff;
  color: #1e40af;
}
.pf-chip--link .pf-chip__icon {
  background-color: #1d4ed8;
}

.pf-chip--attachment {
  border-color: #7c3aed;
  background-color: #f5f3ff;
  color: #5b21b6;
}
.pf-chip--attachment .pf-chip__icon {
  background-color: #7c3aed;
}

.pf-chip--fixed {
  border-color: #7c7c7c;
  background-color: #f5f5f5;
  color: #444444;
}
.pf-chip--fixed .pf-chip__icon {
  background-color: #7c7c7c;
}
</style>
