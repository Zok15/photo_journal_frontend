<script setup>
import { computed, ref } from 'vue'
import { t } from '../lib/i18n'
import { getApiBaseUrl } from '../lib/url'

const dialog = ref(null)
const folder = ref(null)
const example = ref(null)
const feedback = ref('')
const base = new URL(getApiBaseUrl(), window.location.origin).href.replace(/\/$/, '')
const endpoint = base + '/import/series'
const command = computed(() => [
  "curl -fsS '" + endpoint + "'",
  '-H "Authorization: Bearer $PHOTOLOG_TOKEN"',
  "-H 'Accept: application/json'",
  "-F 'title=" + t('Поездка') + "'",
  "-F 'description=" + t('Первый день поездки') + "'",
  ...(folder.value ? ["-F 'folder_key=" + folder.value.slug + "'"] : []),
  "-F 'photos[]=@photo.jpg'",
].join(' \\\n  '))

function open(target = null) {
  folder.value = target
  feedback.value = ''
  dialog.value.showModal()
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
  <dialog ref="dialog" aria-labelledby="import-heading">
    <h2 id="import-heading">{{ t('Параметры запроса') }} · {{ folder?.name ?? t('Без папки') }}</h2>
    <p>{{ t('Серия создаётся приватной. Опубликовать её можно позже в журнале.') }}</p>
    <code>POST {{ endpoint }}</code>
    <p><code>multipart/form-data</code></p>
    <dl>
      <dt>title</dt><dd>{{ t('Название серии, обязательно') }}</dd>
      <dt>photos[]</dt><dd>{{ t('Минимум одно фото. Повторите поле для каждого файла.') }}</dd>
      <dt>description</dt><dd>{{ t('Описание, необязательно') }}</dd>
      <dt>external_id</dt><dd>{{ t('Необязательный уникальный ID серии для защиты от повторной загрузки.') }}</dd>
      <dt>folder_key</dt>
      <dd v-if="folder"><code>{{ folder.slug }}</code></dd>
      <dd v-else>{{ t('Пропустите оба поля папки.') }} <code>folder_key</code>, <code>folder_id</code></dd>
    </dl>
    <p>{{ t('Требуется подтверждённый email. Сохраните поле token из ответа на запрос входа в переменной PHOTOLOG_TOKEN.') }}</p>
    <code>POST {{ base }}/auth/login · email, password</code>
    <pre ref="example">{{ command }}</pre>
    <footer>
      <button type="button" @click="copy">{{ t('Скопировать cURL') }}</button>
      <span role="status">{{ feedback }}</span>
      <button type="button" @click="dialog.close()">{{ t('Закрыть') }}</button>
    </footer>
  </dialog>
</template>

<style scoped>
dialog { width: min(620px, 92vw); max-height: 90dvh; box-sizing: border-box; padding: 20px; border: 1px solid var(--line); border-radius: 14px; color: var(--text); background: var(--panel); overflow-wrap: anywhere; font-size: .95rem; }
dialog::backdrop { background: #192a2266; }
h2 { margin: 0; font-size: 1.2rem; }
dl { display: grid; grid-template-columns: max-content 1fr; gap: 8px 14px; }
dt { font-family: monospace; font-weight: 700; }
dd { margin: 0; }
pre { white-space: pre-wrap; user-select: all; background: #edf1ec; border-radius: 8px; padding: 12px; line-height: 1.5; }
footer { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
button { border: 1px solid var(--line); border-radius: 8px; padding: 8px 12px; background: #edf1ec; cursor: pointer; }
button:first-child { background: #335e49; color: white; }
button:last-child { margin-left: auto; }
</style>
