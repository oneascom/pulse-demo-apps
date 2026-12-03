const standardChecks = ['rendering', 'keyboard', 'focus', 'events'] as const
const disabledChecks = [...standardChecks, 'disabled'] as const
const errorChecks = [...disabledChecks, 'error'] as const

export const components = {
  button: { label: 'Button', checks: disabledChecks },
  checkbox: { label: 'Checkbox', checks: disabledChecks },
  'text-field': { label: 'Text Field', checks: errorChecks },
  select: { label: 'Select', checks: errorChecks },
  dialog: { label: 'Dialog', checks: standardChecks },
  tabs: { label: 'Tabs', checks: disabledChecks },
} as const

export const choices = {
  unchecked: 'Not checked',
  pass: 'Pass',
  fail: 'Fail',
} as const

export type Component = keyof typeof components
type Check = (typeof errorChecks)[number]
type Result = keyof typeof choices
type Results = Partial<Record<Check, Result>>

export interface Verification {
  schemaVersion: 1
  webVersion: string
  tokensVersion: string
  verificationDate: string | null
  results: Record<Component, Results>
  notes: Record<Component, string>
}

export const componentIds: readonly Component[] = [
  'button', 'checkbox', 'text-field', 'select', 'dialog', 'tabs',
]

function byComponent<T>(create: (component: Component) => T): Record<Component, T> {
  return {
    button: create('button'),
    checkbox: create('checkbox'),
    'text-field': create('text-field'),
    select: create('select'),
    dialog: create('dialog'),
    tabs: create('tabs'),
  }
}

export function isResult(value: unknown): value is Result {
  return value === 'unchecked' || value === 'pass' || value === 'fail'
}

export function uncheckedResults(component: Component): Results {
  const results: Results = {}
  for (const check of components[component].checks) results[check] = 'unchecked'
  return results
}

export function createVerification(webVersion: string, tokensVersion: string): Verification {
  return {
    schemaVersion: 1,
    webVersion,
    tokensVersion,
    verificationDate: null,
    results: byComponent(uncheckedResults),
    notes: byComponent(() => ''),
  }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isIsoDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const time = Date.parse(value)
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value
}

export function parseVerification(raw: string, webVersion: string): Verification | null {
  let data: unknown
  try {
    data = JSON.parse(raw)
  } catch (error) {
    if (error instanceof SyntaxError) return null
    throw error
  }

  if (!isObject(data) || data.schemaVersion !== 1 || data.webVersion !== webVersion ||
      typeof data.tokensVersion !== 'string' || !data.tokensVersion ||
      !isObject(data.results) || !isObject(data.notes)) return null

  const verification = createVerification(webVersion, data.tokensVersion)
  for (const component of componentIds) {
    const results = data.results[component]
    const notes = data.notes[component]
    if (!isObject(results) || typeof notes !== 'string') return null
    for (const check of components[component].checks) {
      const result = results[check]
      if (!isResult(result)) return null
      verification.results[component][check] = result
    }
    verification.notes[component] = notes
  }

  if (summarize(verification).status === 'Not started') {
    if (data.verificationDate !== null) return null
  } else {
    if (!isIsoDate(data.verificationDate)) return null
    verification.verificationDate = data.verificationDate
  }
  return verification
}

export function summarize(verification: Verification, component?: Component) {
  const counts = { unchecked: 0, pass: 0, fail: 0 }
  for (const id of component ? [component] : componentIds) {
    for (const check of components[id].checks) {
      counts[verification.results[id][check] ?? 'unchecked']++
    }
  }
  const status = counts.fail > 0 ? 'Failed' :
    counts.pass === 0 ? 'Not started' :
    counts.unchecked === 0 ? 'Passed' : 'In progress'
  return { ...counts, status }
}
