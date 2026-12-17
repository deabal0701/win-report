<script setup>
import { DOC_KIND_LIST } from '../../data/docKinds'

const emit = defineEmits(['pick', 'close'])
</script>

<template>
  <div class="doc-dialog-backdrop" @click.self="emit('close')">
    <div class="doc-dialog kind-picker" role="dialog" aria-modal="true" aria-label="만들 문서 종류 선택">
      <header class="doc-dialog__head">
        <h2 class="doc-dialog__title">만들 문서 종류를 선택하세요</h2>
        <button type="button" class="doc-dialog__close" aria-label="닫기" @click="emit('close')">×</button>
      </header>
      <p class="doc-dialog__desc">
        [전체] 탭에서는 종류를 정할 수 없습니다. 종류에 따라 쓸 수 있는 칸이 달라집니다.
      </p>
      <ul class="kind-picker__list">
        <li v-for="kind in DOC_KIND_LIST" :key="kind.id" class="kind-picker__item">
          <button
            type="button"
            class="kind-card"
            :class="`kind-card--${kind.tone}`"
            :data-kind="kind.id"
            @click="emit('pick', kind.id)"
          >
            <span class="doc-kind-badge" :class="`doc-kind-badge--${kind.tone}`">{{ kind.label }}</span>
            <strong class="kind-card__title">{{ kind.label }} 양식</strong>
            <span class="kind-card__desc">{{ kind.description }}</span>
            <span class="kind-card__rule">{{ kind.ruleText }}</span>
          </button>
        </li>
      </ul>
    </div>
  </div>
</template>
