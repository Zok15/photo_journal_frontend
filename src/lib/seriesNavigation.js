import { shallowRef } from 'vue'
import { parseQuery, stringifyQuery } from 'vue-router'

const journalKey = 'pj_journal_query'
const galleryKey = 'pj_gallery_query'

export const journalQuery = shallowRef(parseQuery(sessionStorage.getItem(journalKey) || ''))
export const galleryQuery = shallowRef(parseQuery(sessionStorage.getItem(galleryKey) || ''))

export function rememberSeriesList(route) {
  const journal = route.name === 'series.list'
  if (!journal && route.name !== 'series.public') return

  const fields = ['search', 'tag', 'date_from', 'date_to', 'date_field', 'sort', 'page']
  fields.push(...(journal ? ['folder', 'date'] : ['author_id']))
  const query = Object.fromEntries(fields.filter(key => route.query[key] != null).map(key => [key, route.query[key]]))
  const state = journal ? journalQuery : galleryQuery
  state.value = query
  sessionStorage.setItem(journal ? journalKey : galleryKey, stringifyQuery(query))
}

export function clearSeriesLists() {
  journalQuery.value = {}
  galleryQuery.value = {}
  sessionStorage.removeItem(journalKey)
  sessionStorage.removeItem(galleryKey)
}

export function journalFolder(folder) {
  const query = { ...journalQuery.value }
  if (String(folder ?? '') !== String(query.folder ?? '')) delete query.page
  if (folder == null) delete query.folder
  else query.folder = String(folder)
  return { name: 'series.list', query }
}
