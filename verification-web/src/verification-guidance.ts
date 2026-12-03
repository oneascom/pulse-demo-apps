import type { components } from './verification'

export const reviewerInstructions = 'Test the examples above using both pointer and keyboard where applicable. Mark Pass only when the observed result matches all listed criteria. Mark Fail when any listed criterion is not met, and describe the failure in Notes. Leave Not checked when the check has not been completed.'

export const notesInstructions = 'Record the observed behavior, reproduction steps, browser, operating system, and any relevant assistive technology. For failures, include what was expected and what occurred.'

type Guidance = { action: string; pass: string; fail?: string }
type Components = typeof components

const guidance: { [C in keyof Components]: Record<Components[C]['checks'][number], Guidance> } = {
  button: {
    rendering: {
      action: 'Inspect the filled, outlined, and disabled Buttons.',
      pass: 'All three look like styled Pulse Buttons; the labels are readable, filled and outlined styles differ, and disabled is visibly distinct. Nothing is missing, clipped, or overlapping.',
      fail: 'Any Button is missing, unstyled, clipped, overlapping, or shows the wrong state.',
    },
    keyboard: {
      action: 'Tab through the Buttons. Try Enter and Space on each enabled Button and try to reach and activate the disabled Button.',
      pass: 'Enabled Buttons receive focus in visual order and activate once per key press; the disabled Button cannot activate. There is no unexpected scrolling.',
      fail: 'An enabled Button is unreachable or cannot activate, an activation repeats, the disabled Button activates, or keyboard behavior is inconsistent.',
    },
    focus: {
      action: 'Use Tab and Shift+Tab to reach each enabled Button.',
      pass: 'Focus follows visual order and the indicator is clear against the surface, unobscured, and not clipped.',
      fail: 'Focus is invisible, difficult to distinguish, clipped, or out of order.',
    },
    events: {
      action: 'Activate the filled counter Button with pointer, Enter, and Space.',
      pass: 'Each activation increases the displayed count by exactly one and leaves unrelated components unchanged.',
      fail: 'An activation is missed, counted twice, or displays the wrong count.',
    },
    disabled: {
      action: 'Try to activate the disabled Button with pointer and keyboard.',
      pass: 'It does not activate or change the counter, looks disabled, and is not exposed as enabled.',
      fail: 'It activates, changes data, or appears indistinguishable from an enabled Button.',
    },
  },
  checkbox: {
    rendering: {
      action: 'Inspect the enabled Checkbox before and after toggling it, and inspect the disabled Checkbox.',
      pass: 'Checked and unchecked states are distinct, the check mark is visible when checked, each label is associated, and the disabled state is clear. Neither control is clipped or misaligned.',
    },
    keyboard: {
      action: 'Tab to the enabled Checkbox and press Space; try to toggle the disabled Checkbox.',
      pass: 'Space toggles the enabled Checkbox once without needing Enter. The disabled Checkbox cannot toggle; there is no unexpected scrolling or movement.',
    },
    focus: {
      action: 'Tab and Shift+Tab through the enabled Checkbox.',
      pass: 'The intended Checkbox receives a clear focus indicator that is not clipped or hidden by the label.',
    },
    events: {
      action: 'Toggle the enabled Checkbox with pointer and keyboard.',
      pass: 'Each toggle changes state once, and the visible status accurately shows checked or unchecked for both input methods.',
    },
    disabled: {
      action: 'Try to toggle the disabled Checkbox through both the control and its label, using pointer and keyboard.',
      pass: 'Neither input method changes the state, the label cannot bypass disabled behavior, and disabled styling stays visible.',
    },
  },
  'text-field': {
    rendering: {
      action: 'Inspect the empty, populated, required, error, disabled, and read-only fields.',
      pass: 'Labels, values, hint, and error text are readable without clipping or overlap. Required, error, disabled, and read-only states are distinct, and the fields have Pulse styling.',
    },
    keyboard: {
      action: 'Tab through the fields. Type and try Backspace, Delete, Home, End, and arrow keys.',
      pass: 'Editable fields are reachable and support normal editing. Tab advances without inserting a character. The disabled field cannot be edited; the read-only field can be focused and inspected but not changed.',
    },
    focus: {
      action: 'Tab and Shift+Tab through each focusable field.',
      pass: 'Focus follows visual order; the indicator and label stay visible. The disabled field is skipped in ordinary keyboard navigation.',
    },
    events: {
      action: 'Type into the first field, edit the text, and then clear it.',
      pass: 'The status matches the field value on each edit and shows the empty state when cleared, without duplicate characters or status updates.',
    },
    disabled: {
      action: 'Try to focus and edit the disabled field using pointer and keyboard, including clicking its label.',
      pass: 'Disabled styling is clear, and neither the control nor the label lets you change its value.',
    },
    error: {
      action: 'Inspect the error field and its message.',
      pass: 'The visible message is associated with the field, the state is not color-only, and the label and current value remain readable.',
      fail: 'Required error information is missing, ambiguous, clipped, or only color-coded.',
    },
  },
  select: {
    rendering: {
      action: 'Inspect the interactive, preselected, required, disabled, and error Selects.',
      pass: 'Labels and values are readable; the preselected example shows Banana. Required, disabled, and error states are distinct. Popup indicators, hint, and error text render with Pulse styling.',
    },
    keyboard: {
      action: 'Tab to the first Select. Open with Enter or Space, navigate with arrows and Home/End, select with Enter, then reopen and dismiss with Escape.',
      pass: 'Opening, navigation, selection, and dismissal work with predictable focus. Escape does not commit an unconfirmed option, and the disabled Select cannot open.',
    },
    focus: {
      action: 'Tab and Shift+Tab through the Selects; open and close a popup.',
      pass: 'Focus is visible and follows the examples. Opening and closing does not lose focus or trap it in a closed popup.',
    },
    events: {
      action: 'Choose a different option in the first Select by pointer and by keyboard.',
      pass: 'Each selection produces one final change. The visible status matches the selected option value for both input methods.',
    },
    disabled: {
      action: 'Try to open or change the disabled Select.',
      pass: 'Its disabled appearance is clear, the popup does not open, and the value remains unchanged.',
    },
    error: {
      action: 'Inspect the error Select and its message.',
      pass: 'The visible message is associated with the Select and does not rely on color alone. The label, value, and message remain readable.',
    },
  },
  dialog: {
    rendering: {
      action: 'Open the Dialog and inspect its heading, body, Cancel, and Confirm.',
      pass: 'The modal appears above and visually separate from the page. Heading, body, and actions are complete, readable, and not clipped. Its accessible name matches the visible heading.',
    },
    keyboard: {
      action: 'Open with Enter. Cycle Tab and Shift+Tab; activate Cancel and Confirm by keyboard in separate openings. Reopen and press Escape.',
      pass: 'Keyboard opening and both actions work, and Escape dismisses. Focus stays inside while open and background controls cannot be operated.',
    },
    focus: {
      action: 'Observe focus immediately after opening and after Cancel, Confirm, Escape, and supported backdrop dismissal.',
      pass: 'Initial focus moves to Cancel and is visible, stays inside while the modal is open, and returns to Open dialog after each close method.',
    },
    events: {
      action: 'Close via Cancel, Confirm, Escape, and supported backdrop dismissal. Try dismissal after a previous confirmation.',
      pass: 'Each close updates status once: cancelled for Cancel, confirmed for Confirm, and dismissed for Escape or backdrop. Dismissal never reuses an old return value.',
    },
  },
  tabs: {
    rendering: {
      action: 'Inspect Overview, Details, and disabled History and their panels.',
      pass: 'Overview is initially selected and its panel is visible. Selected and disabled tabs are distinct, and labels and panel content are not clipped.',
    },
    keyboard: {
      action: 'Focus the tab list. Try Left/Right, Home/End, and activate a focused tab with Enter or Space.',
      pass: 'Arrows move focus and wrap, skipping History. Home and End focus the first and last enabled tabs. Focus movement does not select; Enter or Space activates the matching panel.',
    },
    focus: {
      action: 'Navigate into, within, and away from the tab list.',
      pass: 'The focused tab has a clear indicator distinct from selection. Only the intended tab is in the normal tab sequence, and focus never moves into a hidden or inactive panel.',
    },
    events: {
      action: 'Select Overview and Details by pointer and keyboard.',
      pass: 'Each action produces one selection change, the correct status, and the matching panel for both input methods.',
    },
    disabled: {
      action: 'Try to select History with pointer, arrows, Enter, and Space.',
      pass: 'History looks disabled, is skipped during keyboard navigation, cannot be selected, and its panel never becomes active.',
    },
  },
}

export function guidanceFor<C extends keyof Components>(
  component: C, check: Components[C]['checks'][number],
): Guidance {
  return guidance[component][check]
}
