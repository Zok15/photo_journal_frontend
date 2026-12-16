import { expect, it, vi } from 'vitest'

it('uses the profile language for reasons and counts without reloading', async () => {
  vi.stubGlobal('localStorage', { getItem: () => null, setItem: vi.fn() })
  try {
    const { syncLocaleFromUser, t } = await import('./i18n')
    const { moderationLabel } = await import('./moderation')
    syncLocaleFromUser({ locale: 'en' })
    expect(moderationLabel('moderation_unavailable')).toBe('Photo review failed. The series was saved as a draft. Try publishing it again later.')
    expect(moderationLabel('sexual/act')).toBe('Sexual activity')
    expect(t('Отклонено фото: {count}', { count: 2 })).toBe('Rejected photos: 2')
    expect(moderationLabel('manual')).toBe('Rejected by a moderator')
    expect(t('Удалить все отклонённые фото')).toBe('Delete all rejected photos')
    expect(t('Будет удалено фото: {count}. Восстановить их будет невозможно.', { count: 2 }))
      .toBe('Photos to delete: 2. This cannot be undone.')
    syncLocaleFromUser({ locale: 'ru' })
    expect(moderationLabel('moderation_unavailable')).toBe('Не удалось проверить фото. Серия сохранена в черновиках. Попробуйте опубликовать её позже.')
    expect(moderationLabel('sexual/act')).toBe('Сексуальные действия')
    expect(moderationLabel('manual')).toBe('Отклонено модератором')
    expect(t('Удалить все отклонённые фото')).toBe('Удалить все отклонённые фото')
    expect(t('Отклонено фото: {count}', { count: 2 })).toBe('Отклонено фото: 2')
  } finally {
    vi.unstubAllGlobals()
  }
})
