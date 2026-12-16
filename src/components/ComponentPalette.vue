<script setup>
import { COMPONENT_META, DRAG_MIME } from '../data/componentTypes'

defineProps({
  variables: { type: Array, default: () => [] },
})

const emit = defineEmits(['insert', 'insert-variable'])

function onDragStart(event, nodeName) {
  const meta = COMPONENT_META[nodeName]
  const payload = { kind: 'form-component', nodeName }
  event.dataTransfer.setData(DRAG_MIME, JSON.stringify(payload))
  event.dataTransfer.setData('text/plain', meta.label)
  event.dataTransfer.effectAllowed = 'copy'
  event.dataTransfer.dropEffect = 'copy'
}
</script>

<template>
  <div class="palette">
    <section class="palette-section">
      <h3 class="panel-title">입력 컴포넌트</h3>
      <p class="panel-hint">
        문서의 원하는 위치(표 셀 포함)로 <strong>끌어다 놓거나</strong>, 클릭해 커서 위치에 삽입하세요.
      </p>
      <ul class="palette-list">
        <li
          v-for="(meta, nodeName) in COMPONENT_META"
          :key="nodeName"
          class="palette-item"
          :class="`palette-item--${meta.slug}`"
          draggable="true"
          :title="`${meta.label} — 문서로 끌어다 놓기`"
          @dragstart="onDragStart($event, nodeName)"
          @click="emit('insert', nodeName)"
        >
          <span class="palette-item__icon" aria-hidden="true">{{ meta.icon }}</span>
          <span class="palette-item__text">
            <strong>{{ meta.label }}</strong>
            <span>{{ meta.description }}</span>
          </span>
          <span class="palette-item__grip" aria-hidden="true">⠿</span>
        </li>
      </ul>
    </section>

    <section class="palette-section">
      <h3 class="panel-title">변수 삽입</h3>
      <p class="panel-hint">
        클릭하면 커서 위치에 <code v-text="'{{변수}}'"></code>가 들어갑니다. 값은 오른쪽 JSON 데이터에서 바뀝니다.
      </p>
      <div class="chip-list">
        <button
          v-for="key in variables"
          :key="key"
          type="button"
          class="var-chip"
          :title="`{{${key}}} 변수 삽입`"
          @click="emit('insert-variable', key)"
          v-text="`{{${key}}}`"
        ></button>
      </div>
      <p v-if="!variables.length" class="panel-hint panel-hint--muted">
        JSON 데이터에 키를 추가하면 변수 버튼이 표시됩니다.
      </p>
    </section>
  </div>
</template>
