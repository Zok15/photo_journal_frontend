<script setup>
import { journalFolder, journalQuery, rememberSeriesList } from '../lib/seriesNavigation'
import { onMounted, ref } from 'vue'
import { api } from '../lib/api'
import { t, currentLocale } from '../lib/i18n'
import { folders, loadFolders, folderLoadFailed } from '../lib/folders'
import ImportParameters from './ImportParameters.vue'

const parameters = ref(null)
const name = ref('')
const keys = ref([])
const error = ref('')
const busy = ref(false)

async function run(action) {
  busy.value = true
  error.value = ''
  try {
    await action()
  } catch (e) {
    error.value = e.fields?.name ? t('Проверьте название. Возможно, оно уже занято.') : t('Не удалось сохранить изменения. Попробуйте ещё раз.')
  } finally {
    busy.value = false
  }
}

async function loadKeys() {
  keys.value = (await api.get('/import-keys')).data
}

onMounted(() => run(loadKeys))

function create() {
  run(async () => {
    await api.post('/folders', { name: name.value })
    name.value = ''
    await loadFolders()
  })
}

function rename(folder) {
  const next = window.prompt(t('Название папки'), folder.name)?.trim()
  if (!next || next === folder.name) return
  run(async () => {
    await api.patch('/folders/' + folder.id, { name: next })
    await loadFolders()
  })
}

function remove(folder) {
  if (!window.confirm(t('Удалить папку «{name}»? Серии сохранятся. Привязанные ключи импорта будут отозваны.', { name: folder.name }))) return
  run(async () => {
    await api.delete('/folders/' + folder.id)
    if (journalQuery.value.folder === String(folder.id)) rememberSeriesList(journalFolder())
    await Promise.all([loadFolders(), loadKeys()])
  })
}

function move(index, delta) {
  const ids = folders.value.map(folder => folder.id)
  ids.splice(index + delta, 0, ...ids.splice(index, 1))
  run(async () => {
    await api.put('/folders/order', { folder_ids: ids })
    await loadFolders()
  })
}

function revoke(key) {
  if (!window.confirm(t('Отозвать ключ «{name}»?', { name: key.name }))) return
  run(async () => {
    await api.delete('/import-keys/' + key.id)
    await loadKeys()
  })
}
</script>

<template>
  <fieldset :disabled="busy">
    <legend>{{ t('Папки') }}</legend>
    <p v-if="folderLoadFailed" role="alert">{{ t('Не удалось загрузить папки.') }}</p>
    <form @submit.prevent="create">
      <input v-model.trim="name" required maxlength="120" :placeholder="t('Название папки')" :aria-label="t('Название папки')" />
      <button :disabled="!name">{{ t('Создать папку') }}</button>
    </form>
    <div v-for="(folder, i) in folders" :key="folder.id" class="row">
      <RouterLink :to="journalFolder(folder.id)">{{ folder.name }} ({{ folder.series_count }})</RouterLink>
      <code :title="t('Ключ папки')">{{ folder.slug }}</code>
      <button type="button" @click="parameters.open(folder)">{{ t('Параметры запроса') }}</button>
      <button :disabled="!i" :aria-label="t('Выше')" @click="move(i, -1)">↑</button>
      <button :disabled="i === folders.length - 1" :aria-label="t('Ниже')" @click="move(i, 1)">↓</button>
      <button @click="rename(folder)">{{ t('Переименовать') }}</button>
      <button @click="remove(folder)">{{ t('Удалить') }}</button>
    </div>
    <div class="row">
      <strong>{{ t('Без папки') }}</strong>
      <button type="button" @click="parameters.open()">{{ t('Параметры запроса') }}</button>
    </div>
    <p v-if="error" role="alert">{{ error }}</p>
  </fieldset>
  <fieldset v-if="keys.length" :disabled="busy">
    <legend>{{ t('Ключи импорта') }}</legend>
    <div v-for="key in keys" :key="key.id" class="row">
      <strong>{{ key.name }}</strong>
      <code>{{ key.slug }}</code>
      <span v-if="key.unfiled_only">{{ t('Без папки') }}</span>
      <span v-else>{{ key.folder_id ? (folders.find(f => f.id === key.folder_id)?.name || 'ID ' + key.folder_id) : t('Все папки') }}</span>
      <small>{{ t('Последнее использование') }} · {{ key.last_used_at ? new Date(key.last_used_at).toLocaleString(currentLocale) : '—' }}</small>
      <button @click="revoke(key)">{{ t('Отозвать') }}</button>
    </div>
  </fieldset>
  <ImportParameters ref="parameters" @issued="run(loadKeys)" />
</template>

<style scoped>
fieldset { min-width: 0; border: 0; border-top: 1px solid var(--line); padding: 12px 0 0; margin: 26px 0 0; }
legend { font-weight: 700; font-size: 1.2rem; padding-right: 12px; }
form, .row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 10px; }
.row { border-top: 1px solid var(--line); padding: 10px 0 0; overflow-wrap: anywhere; }
a, strong, input { flex: 1 1 180px; }
input, button { font: inherit; font-size: 0.9rem; padding: 8px 10px; border: 1px solid var(--line); border-radius: 8px; min-width: 0; max-width: 100%; }
button { background: #edf1ec; cursor: pointer; }
button:disabled { opacity: .5; cursor: default; }
form button { background: #335e49; color: white; }
code { user-select: all; }
[role=alert] { color: #a32e2e; }
</style>
