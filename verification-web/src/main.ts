import '@pulse/web/button'
import '@pulse/web/callout'
import '@pulse/web/checkbox'
import '@pulse/web/dialog'
import '@pulse/web/form-field'
import { registerIcon } from '@pulse/web/icon'
import '@pulse/web/nav-rail'
import '@pulse/web/progress-indicator'
import '@pulse/web/radio-group'
import '@pulse/web/select'
import '@pulse/web/tabs'
import './style.css'

import webPackage from '../node_modules/@pulse/web/package.json'
import tokensPackage from '../node_modules/@pulse/tokens/package.json'
import {
  choices, componentIds, components, createVerification, isResult,
  parseVerification, summarize, uncheckedResults,
} from './verification'
import { guidanceFor, notesInstructions, reviewerInstructions } from './verification-guidance'
import { initColorTokens } from './color-tokens'

// Original navigation glyphs created for this application.
const navigationIcons = {
  'verification-home': 'M2 10.5 L12 2 L22 10.5 L20.7 12 L19 10.6 L19 21 L13.5 21 L13.5 15 L10.5 15 L10.5 21 L5 21 L5 10.6 L3.3 12 Z',
  'verification-widgets': 'M3 3 H10 V10 H3 Z M14.5 2 L21 6.5 L16.5 13 L10 8.5 Z M3 13 H10 V20 H3 Z M13 14 H20 V21 H13 Z',
  'verification-palette': 'M12 2 C6.5 2 2 6.5 2 12 C2 17.5 6.5 22 12 22 H13 C14.7 22 16 20.7 16 19 C16 18.3 15.8 17.7 15.4 17.2 C15.1 16.8 15 16.5 15 16.1 C15 15.5 15.5 15 16.1 15 H18 C20.2 15 22 13.2 22 11 C22 6 17.5 2 12 2 Z M7.5 10.5 A1.5 1.5 0 1 1 7.5 7.5 A1.5 1.5 0 1 1 7.5 10.5 Z M12 7.5 A1.5 1.5 0 1 1 12 4.5 A1.5 1.5 0 1 1 12 7.5 Z M16.5 10.5 A1.5 1.5 0 1 1 16.5 7.5 A1.5 1.5 0 1 1 16.5 10.5 Z M7.5 16 A1.5 1.5 0 1 1 7.5 13 A1.5 1.5 0 1 1 7.5 16 Z',
}
for (const [name, path] of Object.entries(navigationIcons)) {
  const icon = { viewBox: '0 0 24 24', path }
  registerIcon(name, 'outlined', { outlined: icon, filled: icon })
}

for (const output of document.querySelectorAll('#package-versions, [data-package-versions]')) {
  output.textContent = `@pulse/web ${webPackage.version} · @pulse/tokens ${tokensPackage.version}`
}

const pages = document.querySelectorAll<HTMLElement>('[data-page]')
const railItems = document.querySelectorAll<HTMLElementTagNameMap['m3e-nav-item']>('.rail-navigation m3e-nav-item')
const mobileLinks = document.querySelectorAll<HTMLAnchorElement>('.compact-navigation a')
const componentsRoute = '#/components'
const verificationRoute = '#/components/verification'

function showRoute(focusHeading = false) {
  let route = location.hash
  let page = Array.from(pages).find(candidate => candidate.dataset.page === route)
  if (!page) {
    route = componentsRoute
    history.replaceState(history.state, '', route)
    page = document.querySelector<HTMLElement>(`[data-page="${componentsRoute}"]`)!
  }

  const navigationRoute = route === verificationRoute ? componentsRoute : route
  for (const candidate of pages) candidate.hidden = candidate !== page
  for (const item of railItems) item.selected = item.href === navigationRoute
  for (const link of mobileLinks) {
    if (link.hash === navigationRoute) link.setAttribute('aria-current', 'page')
    else link.removeAttribute('aria-current')
  }

  const title = route === '#/introduction' ? 'Introduction' : page.querySelector('h1')!.textContent
  document.title = `${title} | Pulse Web Verification`
  if (focusHeading && (route === componentsRoute || route === verificationRoute)) {
    page.querySelector<HTMLElement>('h1')!.focus()
  }
}

document.querySelector('.skip-link')!.addEventListener('click', event => {
  event.preventDefault()
  document.querySelector<HTMLElement>('#main-content')!.focus()
})

window.addEventListener('hashchange', () => showRoute(true))
showRoute()
const refreshColorTokens = initColorTokens()

const showcaseActionStatus = document.querySelector('#showcase-action-status')!
for (const button of document.querySelectorAll<HTMLElement>('[data-showcase-action]')) {
  button.addEventListener('click', () => {
    showcaseActionStatus.textContent = `${button.dataset.showcaseAction} action selected.`
  })
}

const counter = document.querySelector('#counter')!
let count = 0
counter.addEventListener('click', () => {
  counter.textContent = `Count is ${++count}`
})

const checkbox = document.querySelector<HTMLElementTagNameMap['m3e-checkbox']>('#unchecked')!
const checkboxValue = document.querySelector('#checkbox-value')!
checkbox.addEventListener('change', () => {
  checkboxValue.textContent = `First checkbox: ${checkbox.checked ? 'checked' : 'unchecked'}`
})

const textField = document.querySelector<HTMLInputElement>('#empty-text')!
const textFieldValue = document.querySelector('#text-field-value')!
textField.addEventListener('input', () => {
  textFieldValue.textContent = `Current value: ${textField.value || '(empty)'}`
})

const fruitSelect = document.querySelector<HTMLElementTagNameMap['m3e-select']>('#fruit-select')!
const selectValue = document.querySelector('#select-value')!
fruitSelect.addEventListener('change', () => {
  selectValue.textContent = `Current value: ${fruitSelect.value ?? '(none)'}`
})

const dialog = document.querySelector<HTMLElementTagNameMap['m3e-dialog']>('#verification-dialog')!
const dialogStatus = document.querySelector('#dialog-status')!

dialog.addEventListener('opening', () => {
  dialog.returnValue = ''
})

dialog.addEventListener('closed', () => {
  dialogStatus.textContent = `Last action: ${dialog.returnValue || 'dismissed'}`
})

const tabs = document.querySelector<HTMLElementTagNameMap['m3e-tabs']>('#verification-tabs')!
const tabsStatus = document.querySelector('#tabs-status')!

tabs.addEventListener('change', () => {
  tabsStatus.textContent = `Selected tab: ${tabs.selectedTab?.textContent?.trim() ?? '(none)'}`
})

const releaseStorageKey = `pulse-verification:${webPackage.version}`
let storageKey = releaseStorageKey
const storageMessage = document.querySelector<HTMLElement>('#verification-storage-message')!
let verification = createVerification(webPackage.version, tokensPackage.version)

function showStorageMessage(message: string) {
  storageMessage.textContent = message
  storageMessage.hidden = !message
}

function accessStorage<T>(operation: () => T): T | undefined {
  try {
    return operation()
  } catch (error) {
    if (!(error instanceof DOMException) || !['SecurityError', 'QuotaExceededError'].includes(error.name)) {
      throw error
    }
    console.warn('Pulse verification storage is unavailable.', error)
    showStorageMessage('Browser storage is unavailable. Changes may not survive a reload.')
  }
}

const saved = accessStorage(() => localStorage.getItem(storageKey))
if (typeof saved === 'string') {
  const parsed = parseVerification(saved, webPackage.version)
  if (parsed) verification = parsed
  else showStorageMessage('Saved verification data is invalid. It will be replaced only if you make a change.')
}
const verificationByKey = new Map([[storageKey, verification]])

function saveVerification() {
  if (accessStorage(() => {
    localStorage.setItem(storageKey, JSON.stringify(verification))
    return true
  })) showStorageMessage('')
}

const dateOutput = document.querySelector('#verification-date')!
const statusOutput = document.querySelector('#verification-status')!
const countOutputs = {
  pass: document.querySelector('#verification-pass')!,
  fail: document.querySelector('#verification-fail')!,
  unchecked: document.querySelector('#verification-unchecked')!,
}

function updateSummary() {
  const summary = summarize(verification)
  dateOutput.textContent = verification.verificationDate ?? 'Not started'
  statusOutput.textContent = summary.status
  for (const result of ['pass', 'fail', 'unchecked'] as const) {
    countOutputs[result].textContent = String(summary[result])
  }
}

const syncPanels = componentIds.map(component => {
  const { label, checks } = components[component]
  const panel = document.createElement('div')
  panel.className = 'verification-panel'
  panel.innerHTML = `
    <h3>${label} verification</h3>
    <p>Component status: <strong data-component-status></strong></p>
    <details class="verification-guidance" open>
      <summary>How to verify ${label}</summary>
      <p>${reviewerInstructions}</p>
      <ul>
        ${checks.map(check => {
          const { action, pass, fail } = guidanceFor(component, check)
          return `<li id="${component}-${check}-guidance">
            <strong>${check[0].toUpperCase() + check.slice(1)}.</strong> ${action}
            <strong>Pass:</strong> ${pass}${fail ? ` <strong>Fail:</strong> ${fail}` : ''}
          </li>`
        }).join('')}
      </ul>
    </details>
    <div class="verification-checks">
      <div class="verification-columns" aria-hidden="true">
        <span>Check</span>
        ${Object.values(choices).map(choice => `<span>${choice}</span>`).join('')}
      </div>
      ${checks.map(check => `
        <fieldset>
          <legend id="${component}-${check}-legend">${check[0].toUpperCase() + check.slice(1)}</legend>
          <m3e-radio-group aria-labelledby="${component}-${check}-legend"
            aria-describedby="${component}-${check}-guidance">
            ${Object.entries(choices).map(([result, choice]) => `
              <label>
                <m3e-radio value="${result}" aria-label="${label} ${check}: ${choice}"
                  ${verification.results[component][check] === result ? 'checked' : ''}></m3e-radio>
                <span>${choice}</span>
              </label>
            `).join('')}
          </m3e-radio-group>
        </fieldset>
      `).join('')}
    </div>
    <label for="${component}-verification-notes">${label} notes</label>
    <p class="verification-notes-help" id="${component}-notes-help">${notesInstructions}</p>
    <textarea id="${component}-verification-notes" aria-describedby="${component}-notes-help" rows="2"></textarea>
    <m3e-button variant="text">Clear ${label} verification</m3e-button>
  `

  const componentStatus = panel.querySelector('[data-component-status]')!
  const notes = panel.querySelector('textarea')!
  const groups = panel.querySelectorAll('m3e-radio-group')

  function updateComponentStatus() {
    componentStatus.textContent = summarize(verification, component).status
  }

  function syncPanel() {
    notes.value = verification.notes[component]
    checks.forEach((check, index) => {
      for (const radio of groups[index].querySelectorAll('m3e-radio')) {
        radio.checked = radio.value === verification.results[component][check]
      }
    })
    updateComponentStatus()
  }

  checks.forEach((check, index) => {
    const group = groups[index]
    group.addEventListener('change', () => {
      const value = group.value
      if (!isResult(value) || verification.results[component][check] === value) return
      verification.results[component][check] = value
      if (summarize(verification).status === 'Not started') verification.verificationDate = null
      else if (value !== 'unchecked') verification.verificationDate ??= new Date().toISOString().slice(0, 10)
      updateComponentStatus()
      updateSummary()
      saveVerification()
    })
  })

  notes.addEventListener('input', () => {
    verification.notes[component] = notes.value
    saveVerification()
  })

  panel.querySelector('m3e-button')!.addEventListener('click', () => {
    verification.results[component] = uncheckedResults(component)
    verification.notes[component] = ''
    if (summarize(verification).status === 'Not started') verification.verificationDate = null
    syncPanel()
    updateSummary()
    saveVerification()
  })

  document.querySelector(`section[aria-labelledby="${component}-heading"]`)!.append(panel)
  notes.value = verification.notes[component]
  updateComponentStatus()
  return syncPanel
})

document.querySelector('#reset-web-version')!.textContent = `@pulse/web ${webPackage.version}`
const resetDialog = document.querySelector<HTMLElementTagNameMap['m3e-dialog']>('#reset-verification-dialog')!
let resetStorageKey = storageKey
resetDialog.addEventListener('opening', () => {
  resetDialog.returnValue = ''
  resetStorageKey = storageKey
})
resetDialog.addEventListener('closed', () => {
  if (resetDialog.returnValue !== 'reset' || resetStorageKey !== storageKey) return
  if (accessStorage(() => {
    localStorage.removeItem(storageKey)
    return true
  })) showStorageMessage('')
  verification = createVerification(webPackage.version, tokensPackage.version)
  verificationByKey.set(storageKey, verification)
  syncPanels.forEach(syncPanel => syncPanel())
  updateSummary()
})

updateSummary()

if (import.meta.env.DEV && new URLSearchParams(location.search).get('candidate') === '1') {
  const modes = [
    'light', 'light-medium-contrast', 'light-high-contrast',
    'dark', 'dark-medium-contrast', 'dark-high-contrast',
  ] as const
  type Mode = typeof modes[number]
  type Candidate = { css: string, fingerprint: string }

  const panel = document.querySelector<HTMLElement>('#candidate-themes')!
  const select = document.querySelector<HTMLElementTagNameMap['m3e-select']>('#candidate-theme')!
  const status = document.querySelector<HTMLElement>('#candidate-status')!
  const errorOutput = document.querySelector<HTMLElement>('#candidate-error')!
  panel.hidden = false

  function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value)
  }

  function validateCandidate(mode: Mode, css: string, required: Set<string>) {
    const match = /^\s*\[data-pulse-figma-mode="([^"]+)"\]\s*\{([\s\S]*)\}\s*$/.exec(css)
    if (!match || match[1] !== mode) throw new Error(`${mode}: invalid candidate selector or stylesheet`)
    const names = new Set<string>()
    for (const line of match[2].split(/\r?\n/)) {
      if (!line.trim()) continue
      const declaration = /^\s*(--[a-z0-9-]+)\s*:\s*([^;{}]+);\s*$/.exec(line)
      if (!declaration || names.has(declaration[1]) ||
          /\bvar\s*\(/i.test(declaration[2]) || !CSS.supports('color', declaration[2].trim())) {
        throw new Error(`${mode}: invalid or duplicate color declaration: ${line.trim()}`)
      }
      names.add(declaration[1])
    }
    const missing = [...required].filter(name => !names.has(name))
    if (missing.length) throw new Error(`${mode}: missing package color declarations: ${missing.join(', ')}`)
  }

  function switchVerification(key: string, label: string) {
    storageKey = key
    showStorageMessage('')
    let active = verificationByKey.get(key)
    if (!active) {
      active = createVerification(webPackage.version, tokensPackage.version)
      const raw = accessStorage(() => localStorage.getItem(key))
      if (typeof raw === 'string') {
        const parsed = parseVerification(raw, webPackage.version)
        if (parsed && (key === releaseStorageKey || parsed.tokensVersion === tokensPackage.version)) active = parsed
        else showStorageMessage('Saved verification data is invalid. It will be replaced only if you make a change.')
      }
      verificationByKey.set(key, active)
    }
    verification = active
    document.querySelector('#reset-web-version')!.textContent = label
    syncPanels.forEach(syncPanel => syncPanel())
    updateSummary()
  }

  async function loadCandidates() {
    try {
      const response = await fetch('./__pulse-figma-candidates/', { cache: 'no-store' })
      const data: unknown = await response.json()
      if (!response.ok) {
        const errors = isRecord(data) && Array.isArray(data.errors) ? data.errors.join('\n') : response.statusText
        throw new Error(errors || `HTTP ${response.status}`)
      }
      if (!isRecord(data) || typeof data.packageCss !== 'string' || !isRecord(data.candidates)) {
        throw new Error('Invalid candidate response from the development server.')
      }
      const required = new Set([...data.packageCss.matchAll(/^\s*(--[a-z0-9-]+)\s*:/gm)].map(match => match[1]))
      if (!required.size) throw new Error('No package color declarations found for candidate validation.')
      required.delete('--neutral-85')

      const candidates = new Map<Mode, Candidate>()
      const errors: string[] = []
      for (const mode of modes) {
        const candidate = data.candidates[mode]
        if (!isRecord(candidate) || typeof candidate.css !== 'string' ||
            typeof candidate.fingerprint !== 'string' || !/^[0-9a-f]{64}$/.test(candidate.fingerprint)) {
          errors.push(`${mode}: invalid or missing candidate data`)
          continue
        }
        try {
          validateCandidate(mode, candidate.css, required)
          candidates.set(mode, { css: candidate.css, fingerprint: candidate.fingerprint })
        } catch (error) {
          errors.push(error instanceof Error ? error.message : String(error))
        }
      }
      if (errors.length) throw new Error(errors.join('\n'))

      const style = document.createElement('style')
      style.textContent = modes.map(mode => candidates.get(mode)!.css).join('\n')
      document.head.append(style)
      select.removeAttribute('disabled')
      status.textContent = 'Current package is active. Select an experimental candidate.'
      select.addEventListener('change', () => {
        const mode = modes.find(item => item === select.value)
        if (!mode) {
          delete document.documentElement.dataset.pulseFigmaMode
          switchVerification(releaseStorageKey, `@pulse/web ${webPackage.version}`)
          refreshColorTokens()
          status.textContent = 'Current package is active.'
          return
        }
        const candidate = candidates.get(mode)!
        document.documentElement.dataset.pulseFigmaMode = mode
        const key = ['pulse-verification', 'experimental', webPackage.version, tokensPackage.version, mode, candidate.fingerprint]
          .map(encodeURIComponent).join(':')
        switchVerification(key, `Experimental ${mode} · @pulse/web ${webPackage.version} · @pulse/tokens ${tokensPackage.version} · ${candidate.fingerprint.slice(0, 12)}`)
        refreshColorTokens(true)
        status.textContent = `Experimental ${mode} is active (candidate ${candidate.fingerprint.slice(0, 12)}).`
      })
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      console.error('Unable to load experimental candidate themes:', error)
      errorOutput.textContent = `Candidate themes could not be loaded:\n${message}`
      errorOutput.hidden = false
      status.textContent = 'Current package remains active; experimental candidates are unavailable.'
    }
  }

  void loadCandidates()
}
