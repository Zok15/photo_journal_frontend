<script setup>
import { computed, ref } from 'vue'
import { api } from '../lib/api'
import { t } from '../lib/i18n'
import { getApiBaseUrl } from '../lib/url'

const emit = defineEmits(['issued'])
const dialog = ref(null)
const token = ref('')
const error = ref('')
let requestId = 0
const folder = ref(null)
const example = ref(null)
const feedback = ref('')
const base = new URL(getApiBaseUrl(), window.location.origin).href.replace(/\/$/, '')
const endpoint = base + '/import/series'
const command = computed(() => [
  "curl -fsS '" + endpoint + "'",
  "-H 'Authorization: Bearer " + token.value + "'",
  "-H 'Accept: application/json'",
  "-F 'title=" + t('Поездка') + "'",
  "-F 'description=" + t('Первый день поездки') + "'",
  ...(folder.value ? ["-F 'folder_key=" + folder.value.slug + "'"] : []),
  "-F 'photos[]=@photo.jpg'",
].join(' \\\n  '))

function clear() {
  requestId++
  token.value = ''
  error.value = ''
  feedback.value = ''
}

async function open(target = null) {
  clear()
  const current = requestId
  folder.value = target
  dialog.value.showModal()
  try {
    const response = await api.post('/import-keys/parameters', { folder_id: target?.id ?? null })
    if (response.status === 201) emit('issued')
    if (current === requestId) token.value = response.data.token
  } catch (e) {
    if (current !== requestId) return
    error.value = e.status === 403
      ? t('Подтвердите email, чтобы активировать все возможности аккаунта.')
      : t('Не удалось получить токен импорта.')
  }
}

async function copy() {
  try {
    await navigator.clipboard.writeText(command.value)
    feedback.value = t('Скопировано')
  } catch {
    const range = document.createRange()
    range.selectNodeContents(example.value)
    window.getSelection().removeAllRanges()
    window.getSelection().addRange(range)
    feedback.value = t('Скопируйте выделенный текст вручную.')
  }
}

defineExpose({ open })
</script>

<template>
  <dialog ref="dialog" @close="clear" aria-labelledby="import-heading">
    <h2 id="import-heading">{{ t('Параметры запроса') }} · {{ folder?.name ?? t('Без папки') }}</h2>
    <p v-if="error" role="alert">{{ error }}</p>
    <pre v-else-if="token" ref="example">{{ command }}</pre>
    <p v-else>{{ t('Загрузка...') }}</p>
    <footer>
      <button v-if="token" type="button" @click="copy">{{ t('Скопировать cURL') }}</button>
      <span role="status">{{ feedback }}</span>
      <button type="button" @click="dialog.close()">{{ t('Закрыть') }}</button>
    </footer>
  </dialog>
</template>

<style scoped>
dialog { width: min(620px, 92vw); max-height: 90dvh; box-sizing: border-box; padding: 20px; border: 1px solid var(--line); border-radius: 14px; color: var(--text); background: var(--panel); overflow-wrap: anywhere; font-size: .95rem; }
dialog::backdrop { background: #192a2266; }
h2 { margin: 0; font-size: 1.2rem; }
pre { white-space: pre-wrap; user-select: all; background: #edf1ec; border-radius: 8px; padding: 12px; line-height: 1.5; }
footer { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
button { border: 1px solid var(--line); border-radius: 8px; padding: 8px 12px; background: #edf1ec; cursor: pointer; }
button:first-child { background: #335e49; color: white; }
button:last-child { margin-left: auto; }
</style>
