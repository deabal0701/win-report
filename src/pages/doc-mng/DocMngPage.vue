<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import DocMngTabs from './DocMngTabs.vue'
import DocMngSearchBar from './DocMngSearchBar.vue'
import DocMngGrid from './DocMngGrid.vue'
import KindPickerDialog from './KindPickerDialog.vue'
import DocEditorModal from './DocEditorModal.vue'
import { DOC_KIND_TABS, DOC_KIND_LIST } from '../../data/docKinds'
import { countDocs, initStore, listDocs } from '../../data/docMngStore'
import { buildDocEditorUrl, buildDocMngUrl, navigate, parseRoute, REPORTS_PATH } from '../../utils/appRoute'

const props = defineProps({
  route: { type: Object, default: null },
})

const view = ref(props.route ? { ...props.route } : parseRoute())
const docs = ref([])
const counts = ref({ all: 0, form: 0, certificate: 0, contract: 0 })
const pickerOpen = ref(false)
const toast = ref('')
let toastTimer = null
let searchTimer = null
let storageWarned = false

const kind = computed(() => (view.value.kind && view.value.kind !== 'all' ? view.value.kind : 'all'))
const query = computed(() => view.value.q || '')
const editorOpen = computed(() => view.value.view === 'editor')
const editorKind = computed(() => (kind.value === 'all' ? 'form' : kind.value))
const editorMode = computed(() => (view.value.mode === 'edit' && view.value.docId ? 'edit' : 'register'))

const tabs = computed(() =>
  DOC_KIND_TABS.map((tab) => ({
    id: tab.id,
    label: tab.label,
    count: counts.value[tab.id] ?? 0,
  })),
)

function showToast(message) {
  toast.value = message
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    toast.value = ''
  }, 2600)
}

function refresh() {
  docs.value = listDocs({ kind: kind.value, q: query.value })
  counts.value = countDocs()
}

function applyRoute(next) {
  if (!next) return
  view.value = {
    ...view.value,
    ...next,
    view: next.view || 'list',
  }
}

watch(
  () => props.route,
  (next) => applyRoute(next),
  { deep: true },
)

watch([kind, query], () => refresh())

onMounted(() => {
  initStore()
  refresh()
  if (!storageWarned && typeof window !== 'undefined' && !window.localStorage) {
    storageWarned = true
    showToast('브라우저 저장소를 쓸 수 없어 이번 세션에만 보관합니다.')
  }
})

onBeforeUnmount(() => {
  if (toastTimer) clearTimeout(toastTimer)
  if (searchTimer) clearTimeout(searchTimer)
})

function goListUrl({ kind: nextKind = kind.value, q = query.value } = {}) {
  return buildDocMngUrl({ kind: nextKind, q })
}

function setKind(nextKind) {
  if (nextKind === kind.value) return
  view.value = { ...view.value, name: 'doc-mng', view: 'list', kind: nextKind, q: query.value, docId: null }
  navigate(goListUrl({ kind: nextKind }))
  refresh()
}

function onSearch(value) {
  view.value = { ...view.value, q: value }
  if (searchTimer) clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    navigate(goListUrl({ q: value }), { replace: true })
    refresh()
  }, 200)
}

function openEditor({ mode = 'register', kind: editorKindValue = editorKind.value, docId = null } = {}) {
  pickerOpen.value = false
  view.value = {
    ...view.value,
    name: 'doc-mng',
    view: 'editor',
    mode,
    docId,
    kind: kind.value,
  }
  navigate(buildDocEditorUrl({ mode, kind: editorKindValue, docId }))
}

function onRegister() {
  if (kind.value === 'all') {
    pickerOpen.value = true
    return
  }
  openEditor({ mode: 'register', kind: kind.value })
}

function pickKind(nextKind) {
  pickerOpen.value = false
  view.value = { ...view.value, kind: nextKind }
  navigate(goListUrl({ kind: nextKind }), { replace: true })
  openEditor({ mode: 'register', kind: nextKind })
}

function onEdit(docId) {
  openEditor({ mode: 'edit', docId })
}

function closeEditor() {
  view.value = { ...view.value, view: 'list', mode: null, docId: null }
  navigate(goListUrl())
  refresh()
}

function onSaved() {
  closeEditor()
  showToast('양식을 저장했습니다.')
}

function onDeleted() {
  closeEditor()
  showToast('양식을 삭제했습니다.')
}

function goReports() {
  navigate(REPORTS_PATH)
}

defineExpose({ refresh })
</script>

<template>
  <div class="doc-mng">
    <header class="doc-mng__head">
      <nav class="doc-mng__crumb" aria-label="현재 위치">환경설정 &gt; 양식만들기 &gt; 문서 양식 관리</nav>
      <div class="doc-mng__head-row">
        <div class="doc-mng__titles">
          <h1 class="doc-mng__title">문서 양식 관리</h1>
          <p class="doc-mng__desc">서식 · 증명서 · 계약서 양식을 등록하고 관리합니다.</p>
        </div>
        <div class="doc-mng__actions">
          <a class="doc-mng__link" :href="REPORTS_PATH" @click.prevent="goReports">리포트 목록</a>
          <button type="button" class="doc-btn doc-btn--primary" data-testid="doc-register" @click="onRegister">
            등록
          </button>
        </div>
      </div>
    </header>

    <div class="doc-mng__toolbar">
      <DocMngTabs :tabs="tabs" :active="kind" @select="setKind" />
      <DocMngSearchBar :value="query" @input="onSearch" />
    </div>

    <DocMngGrid :docs="docs" :kind="kind" :query="query" @edit="onEdit" @register="onRegister" />

    <p class="doc-mng__hint">
      양식은 이 브라우저에 저장됩니다(localStorage · PDF는 IndexedDB). 다른 기기와는 공유되지 않습니다.
    </p>

    <KindPickerDialog v-if="pickerOpen" @pick="pickKind" @close="pickerOpen = false" />

    <DocEditorModal
      v-if="editorOpen"
      :key="`${editorMode}-${view.docId || editorKind}`"
      :mode="editorMode"
      :kind="editorKind"
      :doc-id="view.docId"
      @close="closeEditor"
      @saved="onSaved"
      @deleted="onDeleted"
    />

    <div v-if="toast" class="toast" role="status">{{ toast }}</div>

    <span class="doc-mng__sr-only" aria-live="polite">{{ DOC_KIND_LIST.length }}종 문서 종류</span>
  </div>
</template>
