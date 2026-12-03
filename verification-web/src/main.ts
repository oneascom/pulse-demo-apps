import '@pulse/web/button'
import '@pulse/web/checkbox'
import '@pulse/web/dialog'
import '@pulse/web/form-field'
import '@pulse/web/nav-rail'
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

for (const output of document.querySelectorAll('#package-versions, [data-package-versions]')) {
  output.textContent = `@pulse/web ${webPackage.version} · @pulse/tokens ${tokensPackage.version}`
}

const pages = document.querySelectorAll<HTMLElement>('[data-page]')
const railItems = document.querySelectorAll<HTMLElementTagNameMap['m3e-nav-item']>('.rail-navigation m3e-nav-item')
const mobileLinks = document.querySelectorAll<HTMLAnchorElement>('.compact-navigation a')
const introduction = '#/introduction'

function showRoute() {
  let route = location.hash
  let page = Array.from(pages).find(candidate => candidate.dataset.page === route)
  if (!page) {
    route = introduction
    history.replaceState(history.state, '', route)
    page = document.querySelector<HTMLElement>(`[data-page="${introduction}"]`)!
  }

  for (const candidate of pages) candidate.hidden = candidate !== page
  for (const item of railItems) item.selected = item.href === route
  for (const link of mobileLinks) {
    if (link.hash === route) link.setAttribute('aria-current', 'page')
    else link.removeAttribute('aria-current')
  }

  const title = route === introduction ? 'Introduction' : page.querySelector('h1')!.textContent
  document.title = `${title} | Pulse Web Verification`
}

document.querySelector('.skip-link')!.addEventListener('click', event => {
  event.preventDefault()
  document.querySelector<HTMLElement>('#main-content')!.focus()
})

window.addEventListener('hashchange', showRoute)
showRoute()
initColorTokens()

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

const storageKey = `pulse-verification:${webPackage.version}`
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
resetDialog.addEventListener('opening', () => {
  resetDialog.returnValue = ''
})
resetDialog.addEventListener('closed', () => {
  if (resetDialog.returnValue !== 'reset') return
  if (accessStorage(() => {
    localStorage.removeItem(storageKey)
    return true
  })) showStorageMessage('')
  verification = createVerification(webPackage.version, tokensPackage.version)
  syncPanels.forEach(syncPanel => syncPanel())
  updateSummary()
})

updateSummary()
