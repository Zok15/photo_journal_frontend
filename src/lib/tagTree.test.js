import { expect, it } from 'vitest'
import { buildTagTree } from './tagTree'

const parents = { flamingo: 'bird', bird: 'animal', fox: 'animal' }
const tags = ['flamingo', 'fox', 'myCustomTag']

it('adds missing ancestors once and keeps unrelated manual tags', () => {
  const tree = buildTagTree([...tags, 'bird', 'flamingo'], parents, '', 'ru')
  expect(tree.map(node => node.name)).toEqual(['animal', 'myCustomTag'])
  expect(tree[0].children.map(node => node.name)).toEqual(['bird', 'fox'])
  expect(tree[0].children[0].children.map(node => node.name)).toEqual(['flamingo'])
})

it('keeps the path to a matching tag and shows children for localized branches', () => {
  for (const [query, locale, title] of [['птиц', 'ru', 'Птицы'], ['Birds', 'en', 'Birds'], ['#Flamingo', 'en', 'Birds']]) {
    const tree = buildTagTree(tags, parents, query, locale)
    expect(tree).toHaveLength(1)
    expect(tree[0].children).toHaveLength(1)
    expect(tree[0].children[0].label).toBe(title)
    expect(tree[0].children[0].children[0].name).toBe('flamingo')
  }
  expect(buildTagTree(tags, parents, 'unknown', 'en')).toEqual([])
})

it('supports a flat response from an older server', () => {
  expect(buildTagTree(['bird'], {}, '', 'en')).toEqual([{ name: 'bird', label: 'Birds', children: [] }])
})
