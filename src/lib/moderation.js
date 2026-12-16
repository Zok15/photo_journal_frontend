import { t } from './i18n'

const labels = {
  'nudity/genitalia_male': 'Обнажённые мужские гениталии',
  'nudity/genitalia_female': 'Обнажённые женские гениталии',
  'nudity/anus': 'Обнажённый анус',
  'nudity/breasts': 'Обнажённая грудь',
  'sexual/act': 'Сексуальные действия',
  'sexual/semen': 'Сперма',
  'sexual/extreme_fetish': 'Экстремальный фетишизм',
  'animal/sex_act': 'Сексуальные действия с животными',
  'nudity/buttocks': 'Обнажённые ягодицы',
  'sexual/suggestive': 'Сексуальный подтекст',
  'sexual/toys': 'Секс-игрушки',
  'animal/genitalia': 'Гениталии животных',
  'violence/gore': 'Сцены жестокости',
  'violence/self_harm': 'Самоповреждение',
  'violence/assault': 'Нападение',
  'violence/weapons': 'Оружие',
  'abuse/drugs': 'Наркотики',
  'hate/symbols': 'Символы ненависти',
  'medium/photo': 'Фотография',
  'medium/render_3d': '3D-графика',
  'medium/drawing': 'Рисунок',
  'medium/doodle': 'Набросок',
  'context/fine_art': 'Изобразительное искусство',
  'context/artistic_nude': 'Художественная обнажённая натура',
  'context/medical': 'Медицинский контекст',
  'context/censored': 'Цензура',
  'subject/furry': 'Фурри',
  'subject/minor': 'Несовершеннолетний',
  nsfl: 'Шокирующий контент',
  nsfw: 'Контент для взрослых',
  sfw: 'Безопасный контент',
  manual: 'Отклонено модератором',
  moderation_unavailable: 'Не удалось проверить фото. Серия сохранена в черновиках. Попробуйте опубликовать её позже.',
  photo_rejected: 'Серия отклонена из-за фотографий',
  'Blocked content detected during automatic moderation.': 'Серия отклонена автоматически',
}

export function moderationLabel(code) {
  return labels[code] ? t(labels[code]) : code
}
