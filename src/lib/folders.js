import { ref, watch } from 'vue'
import { api } from './api'
import { getToken } from './session'

export const folders = ref([])
export const unfiledCount = ref(0)
export const folderLoadFailed = ref(false)
let revision = 0

export async function loadFolders() {
  const request = ++revision
  if (!getToken()) return
  try {
    const { data } = await api.get('/folders')
    if (request !== revision) return
    folders.value = data.data
    unfiledCount.value = data.unfiled_count
    folderLoadFailed.value = false
  } catch {
    if (request === revision) folderLoadFailed.value = true
  }
}

watch(getToken, () => {
  folders.value = []
  unfiledCount.value = 0
  folderLoadFailed.value = false
  loadFolders()
}, { immediate: true })
