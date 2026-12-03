import '@pulse/web/button'
import '@pulse/web/checkbox'
import '@pulse/web/dialog'
import '@pulse/web/form-field'
import '@pulse/web/select'
import '@pulse/web/tabs'
import './style.css'

import webPackage from '../node_modules/@pulse/web/package.json'
import tokensPackage from '../node_modules/@pulse/tokens/package.json'

document.querySelector('#package-versions')!.textContent =
  `@pulse/web ${webPackage.version} · @pulse/tokens ${tokensPackage.version}`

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
