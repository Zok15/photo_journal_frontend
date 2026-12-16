import { formatLocalizedTagLabel } from './tagLabels'

export function buildTagTree(tags, parents, query, locale) {
  const nodes = new Map()
  const roots = []
  function ensure(name) {
    if (nodes.has(name)) return nodes.get(name)
    const node = { name, children: [], label: formatLocalizedTagLabel(name, locale) }
    nodes.set(name, node)
    const parent = Object.hasOwn(parents, name) && parents[name]
    if (parent) ensure(parent).children.push(node)
    else roots.push(node)
    return node
  }
  tags.forEach(ensure)

  const term = query.trim().replace(/^#/, '').toLowerCase()
  const collator = new Intl.Collator(locale, { numeric: true })
  function visible(branch, search) {
    return branch.filter(node => {
      const match = !search || node.name.toLowerCase().includes(term) || node.label.toLowerCase().includes(term)
      node.children = visible(node.children, !match)
      return match || node.children.length
    }).sort((a, b) => Number(!!b.children.length) - Number(!!a.children.length)
      || collator.compare(a.label, b.label))
  }
  return visible(roots, Boolean(term))
}
