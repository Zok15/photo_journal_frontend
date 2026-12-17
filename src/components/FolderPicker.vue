<script setup>
import { ref } from 'vue'
import { api } from '../lib/api'
import { t } from '../lib/i18n'
import { folders, loadFolders } from '../lib/folders'

const emit = defineEmits(['saved'])
const dialog = ref(null)
const seriesId = ref(null)
const selected = ref([])
const busy = ref(false)
const failed = ref(false)

async function open(id) {
  seriesId.value = id
  selected.value = []
  failed.value = false
  dialog.value.showModal()
  busy.value = true
  try {
    const { data } = await api.get('/series/' + id + '/folders')
    selected.value = data.folder_ids
  } catch {
    failed.value = true
  } finally {
    busy.value = false
  }
}

async function save() {
  busy.value = true
  try {
    await api.put('/series/' + seriesId.value + '/folders', { folder_ids: selected.value })
    dialog.value.close()
    loadFolders()
    emit('saved')
  } catch {
    failed.value = true
  } finally {
    busy.value = false
  }
}

defineExpose({ open })
</script>

<template>
  <dialog ref="dialog" aria-labelledby="folder-heading" @cancel="busy && $event.preventDefault()">
    <form @submit.prevent="save">
      <h2 id="folder-heading">{{ t('Папки серии') }}</h2>
      <p v-if="failed" role="alert">{{ t('Не удалось обновить папки. Попробуйте ещё раз.') }}</p>
      <p v-else-if="busy">{{ t('Загрузка...') }}</p>
      <div v-else class="choices">
        <label v-for="folder in folders" :key="folder.id">
          <input v-model="selected" type="checkbox" :value="folder.id" />
          {{ folder.name }}
        </label>
      </div>
      <footer>
        <button type="button" :disabled="busy" @click="dialog.close()">{{ t('Отмена') }}</button>
        <button :disabled="busy || failed">{{ t('Сохранить') }}</button>
      </footer>
    </form>
  </dialog>
</template>

<style scoped>
dialog { border: 1px solid var(--line); border-radius: 14px; color: var(--text); background: var(--panel); width: min(340px, 85vw); }
dialog::backdrop { background: #192a2266; }
h2 { margin: 0 0 14px; font-size: 1.2rem; }
.choices { max-height: 50vh; overflow: auto; }
label { display: flex; gap: 8px; padding: 6px; overflow-wrap: anywhere; align-items: center; }
input { width: auto; }
footer { display: flex; justify-content: flex-end; gap: 8px; margin-top: 16px; }
button { padding: 8px 12px; border-radius: 8px; border: 1px solid var(--line); background: #edf1ec; cursor: pointer; }
button:last-child { background: #335e49; color: white; }
</style>
