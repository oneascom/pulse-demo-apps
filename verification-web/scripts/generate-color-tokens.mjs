import { readFileSync, writeFileSync } from 'node:fs'

const source = 'node_modules/@pulse/tokens/src/pulse-light.css'
const css = readFileSync(new URL(`../${source}`, import.meta.url), 'utf8')
  .replace(/\/\*[\s\S]*?\*\//g, '')
const groups = ['Primary', 'Secondary', 'Tertiary', 'Error', 'Surface', 'Outline', 'Inverse', 'Utility']
const tokens = new Map(groups.map(group => [group, []]))

for (const [, name, role, expression] of css.matchAll(/^\s*(--schemes-([a-z0-9-]+))\s*:\s*([^;{}]+);/gm)) {
  // --schemes-figma-page-background is the design-tool canvas, not an app color role.
  if (name === '--schemes-figma-page-background' || /\d+$/.test(name)) continue
  const family = role.replace(/^on-/, '').split('-')[0]
  const group = groups.find(candidate => candidate.toLowerCase() === family) ?? 'Utility'
  const displayName = role.split('-').map(word => word[0].toUpperCase() + word.slice(1)).join(' ')
  const alias = /\bvar\(/.test(expression) ? expression.trim() : undefined
  tokens.get(group).push({ name, displayName, ...(alias ? { alias } : {}) })
}

const inventory = [...tokens].filter(([, entries]) => entries.length)
  .map(([group, entries]) => ({ group, tokens: entries }))
const count = inventory.reduce((total, entry) => total + entry.tokens.length, 0)
if (!count) throw new Error(`No Pulse semantic color roles found in ${source}`)

writeFileSync(new URL('../src/color-tokens.generated.ts', import.meta.url),
  `// Generated from ${source} by pnpm run tokens:generate.\n` +
  `export const colorTokenGroups = ${JSON.stringify(inventory, null, 2)}\n`)
console.log(`Generated ${count} semantic color tokens from ${source}.`)
