import { afterEach, beforeEach, expect, it, vi } from 'vitest'

beforeEach(() => {
  const data = new Map()
  vi.stubGlobal('sessionStorage', {
    setItem: (key, value) => data.set(key, value),
    getItem: key => data.get(key),
    removeItem: key => data.delete(key),
  })
  vi.resetModules()
})

afterEach(() => vi.unstubAllGlobals())

it('restores journal and gallery filters separately after reload and clears them on logout', async () => {
  const { rememberSeriesList } = await import('./seriesNavigation')
  const journal = { folder: 'none', tag: 'sea,bird', date: '2026-01-02', date_field: 'taken', page: '3' }
  const gallery = { author_id: '7', search: 'Море + горы', sort: 'old', date_from: '2025-12-01', date_to: '2026-01-01' }
  rememberSeriesList({ name: 'series.list', query: journal })
  rememberSeriesList({ name: 'series.public', query: gallery })
  rememberSeriesList({ name: 'series.view', query: {} })
  vi.resetModules()
  const restored = await import('./seriesNavigation')
  expect(restored.journalQuery.value).toEqual(journal)
  expect(restored.galleryQuery.value).toEqual(gallery)
  restored.clearSeriesLists()
  expect(restored.journalQuery.value).toEqual({})
  expect(restored.galleryQuery.value).toEqual({})
})

it('resets only pagination when changing folders and keeps the original list intact', async () => {
  const { rememberSeriesList, journalFolder } = await import('./seriesNavigation')
  const filters = { tag: 'sea', search: 'Trip', date_from: '2025-12-01', sort: 'taken_new' }
  const query = { ...filters, folder: '7', page: '2' }
  rememberSeriesList({ name: 'series.list', query })
  expect(journalFolder(8).query).toEqual({ ...filters, folder: '8' })
  expect(journalFolder('none').query).toEqual({ ...filters, folder: 'none' })
  expect(journalFolder().query).toEqual(filters)
  expect(journalFolder(7).query).toEqual(query)
})
