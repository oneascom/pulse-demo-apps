import { colorTokenGroups } from './color-tokens.generated'

interface ColorToken {
  name: string
  displayName: string
  alias?: string
}

function foregroundBackground(name: string) {
  if (name.startsWith('--schemes-on-')) return name.replace('--schemes-on-', '--schemes-')
  if (name === '--schemes-inverse-on-surface') return '--schemes-inverse-surface'
}

export function initColorTokens() {
  const filter = document.querySelector<HTMLInputElement>('#token-filter')!
  const count = document.querySelector('#token-count')!
  const unresolvedOutput = document.querySelector<HTMLElement>('#token-unresolved')!
  const empty = document.querySelector<HTMLElement>('#token-empty')!
  const container = document.querySelector('#token-groups')!
  let groups: { section: HTMLElement, cards: { item: HTMLLIElement, search: string }[] }[] = []

  function renderToken(
    { name, displayName, alias }: ColorToken,
    resolved: Map<string, string>,
    candidate: boolean,
  ) {
    const item = document.createElement('li')
    const swatch = document.createElement('div')
    swatch.className = 'token-swatch'
    swatch.setAttribute('aria-hidden', 'true')

    const value = resolved.get(name)
    if (value) {
      const fill = document.createElement('div')
      fill.style.backgroundColor = value
      swatch.append(fill)
    } else {
      swatch.classList.add('token-swatch-unresolved')
    }

    const title = document.createElement('strong')
    title.textContent = displayName
    const property = document.createElement('code')
    property.textContent = name
    const details = document.createElement('p')
    details.textContent = value ?? 'Unresolved'
    if (alias && !candidate) details.append(` (source: ${alias})`)
    item.append(swatch, title, property, details)

    const backgroundName = foregroundBackground(name)
    const background = backgroundName && resolved.get(backgroundName)
    if (value && background && backgroundName) {
      const sample = document.createElement('span')
      sample.className = 'token-sample'
      sample.style.color = value
      sample.style.backgroundColor = background
      sample.textContent = 'Sample text'
      sample.setAttribute('aria-hidden', 'true')
      item.append(sample)
    }

    return { item, search: `${displayName} ${name}`.toLowerCase() }
  }

  function updateFilter() {
    const query = filter.value.trim().toLowerCase()
    let visible = 0
    for (const { section, cards } of groups) {
      let groupVisible = 0
      for (const { item, search } of cards) {
        item.hidden = !search.includes(query)
        if (!item.hidden) groupVisible++
      }
      section.hidden = groupVisible === 0
      visible += groupVisible
    }
    count.textContent = `${visible} semantic ${visible === 1 ? 'token' : 'tokens'}`
    empty.hidden = visible !== 0
  }

  function refresh(candidate = false) {
    const rootStyle = getComputedStyle(document.documentElement)
    const resolved = new Map<string, string>()
    let unresolved = 0
    for (const { tokens } of colorTokenGroups) {
      for (const { name } of tokens) {
        const value = rootStyle.getPropertyValue(name).trim()
        if (value && CSS.supports('color', value)) resolved.set(name, value)
        else unresolved++
      }
    }

    unresolvedOutput.textContent = unresolved ? `Unresolved tokens: ${unresolved}` : ''
    unresolvedOutput.hidden = unresolved === 0
    container.replaceChildren()
    groups = colorTokenGroups.map(({ group, tokens }) => {
      const section = document.createElement('section')
      const heading = document.createElement('h2')
      heading.textContent = group
      const items = document.createElement('ul')
      items.className = 'token-grid'
      const cards = tokens.map(token => renderToken(token, resolved, candidate))
      items.append(...cards.map(({ item }) => item))
      section.append(heading, items)
      container.append(section)
      return { section, cards }
    })
    updateFilter()
  }

  filter.addEventListener('input', updateFilter)
  refresh()
  return refresh
}
