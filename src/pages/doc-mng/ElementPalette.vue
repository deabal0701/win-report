<script setup>
import { DRAG_MIME } from '../../data/componentTypes'

const props = defineProps({
  groups: { type: Array, default: () => [] },
  armedId: { type: String, default: '' },
})

const emit = defineEmits(['select'])

function payloadFor(item) {
  if (item.type === 'variable') return { kind: 'variable', key: item.variable }
  if (item.type === 'preset') return { kind: 'preset', presetId: item.presetId }
  if (item.type === 'sample') return { kind: 'sample', sampleId: item.sampleId }
  if (item.type === 'action') return { kind: 'action', action: item.action }
  return { kind: 'element', nodeName: item.nodeName }
}

function onDragStart(event, item) {
  if (!item.available) {
    event.preventDefault()
    return
  }
  const payload = payloadFor(item)
  event.dataTransfer.setData('application/x-vue-report-component', JSON.stringify(payload))
  event.dataTransfer.setData(DRAG_MIME, JSON.stringify(payload))
  event.dataTransfer.setData('text/plain', item.label)
  event.dataTransfer.effectAllowed = 'copy'
  event.dataTransfer.dropEffect = 'copy'
}

function onClick(item) {
  emit('select', item)
}
</script>

<template>
  <aside class="doc-palette" aria-label="요소 목록">
    <section v-for="group in groups" :key="group.id" class="doc-palette__group" :data-group="group.id">
      <h3 class="doc-palette__title">{{ group.label }}</h3>
      <ul class="doc-palette__list">
        <li
          v-for="item in group.items"
          :key="item.id"
          class="doc-palette__item"
          :class="{
            'is-disabled': !item.available,
            'is-armed': armedId === item.id,
            'is-auto': item.autoFill,
          }"
          :data-item-id="item.id"
          :data-item-type="item.type"
          :draggable="item.available ? 'true' : 'false'"
          :aria-disabled="item.available ? 'false' : 'true'"
          :title="item.available ? `${item.label} — 클릭해 배치, 끌어서 놓기` : item.reason"
          @dragstart="onDragStart($event, item)"
          @click="onClick(item)"
        >
          <span class="doc-palette__icon" aria-hidden="true">{{ item.icon }}</span>
          <span class="doc-palette__text">
            <span class="doc-palette__name">
              {{ item.label }}
              <span v-if="item.autoFill" class="doc-palette__badge">자동 채움</span>
            </span>
            <span v-if="!item.available" class="doc-palette__reason">{{ item.reason }}</span>
            <span v-else class="doc-palette__desc">{{ item.description }}</span>
          </span>
          <span class="doc-palette__grip" aria-hidden="true">⠿</span>
        </li>
      </ul>
    </section>
  </aside>
</template>
