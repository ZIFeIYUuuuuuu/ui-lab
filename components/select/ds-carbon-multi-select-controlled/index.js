import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2019, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/multi-select/index.js";
import "@carbon/web-components/es/components/multi-select/multi-select-item.js";
import "@carbon/web-components/es/components/layer/index.js";
import "@carbon/web-components/es/components/ai-label/index.js";
import "@carbon/web-components/es/components/button/index.js";
import "@carbon/web-components/es/components/toggle-tip/index.js";
import "@carbon/web-components/es/components/icon-button/index.js";
import "@carbon/web-components/es/components/link/index.js";
import { createRef, ref } from "lit/directives/ref.js";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import {
  DROPDOWN_SIZE,
  DROPDOWN_TYPE,
  DROPDOWN_DIRECTION,
  SELECTION_FEEDBACK_OPTION
} from "@carbon/web-components/es/components/multi-select/multi-select.js";
const args = {
  clearSelectionDescription: "Total items selected: ",
  clearSelectionText: "To clear selection, press Delete or Backspace.",
  disabled: false,
  direction: DROPDOWN_DIRECTION.BOTTOM,
  helperText: "This is helper text",
  hideLabel: false,
  locale: "en",
  invalid: false,
  invalidText: "Error message goes here",
  warnText: "Warning message goes here",
  titleText: "Label",
  label: "This is a label",
  size: DROPDOWN_SIZE.MEDIUM,
  selectionFeedback: SELECTION_FEEDBACK_OPTION.TOP_AFTER_REOPEN,
  readOnly: false,
  type: null,
  warn: false
};
const initialArguments = args;
const exampleTemplate = (args2) => {
    const multiSelectRef = createRef();
    const toggleSelectAll = (selectAll) => {
      const multiSelect = multiSelectRef.value;
      const items = multiSelect?.querySelectorAll("cds-multi-select-item") ?? [];
      if (selectAll) {
        items.forEach(
          (item) => !item.hasAttribute("disabled") && item.setAttribute("selected", "")
        );
      } else {
        items.forEach(
          (item) => !item.hasAttribute("disabled") && item.removeAttribute("selected")
        );
      }
      const selectedValues = Array.from(items).filter((item) => item.hasAttribute("selected")).map((item) => item.getAttribute("value")).join(",");
      if (multiSelect) {
        multiSelect.value = selectedValues;
      }
    };
    const {
      autoalign,
      clearSelectionLabel,
      direction,
      disabled,
      helperText,
      hideLabel,
      locale,
      invalid,
      invalidText,
      readOnly,
      titleText,
      selectionFeedback,
      size,
      label,
      type,
      value,
      warn,
      warnText
    } = args2 ?? {};
    return html`
      <cds-multi-select
        ${ref(multiSelectRef)}
        direction=${ifDefined(direction)}
        ?disabled=${disabled}
        ?autoalign=${autoalign}
        ?invalid=${invalid}
        invalid-text=${ifDefined(invalidText)}
        clear-selection-label=${ifDefined(clearSelectionLabel)}
        helper-text=${ifDefined(helperText)}
        ?hide-label=${hideLabel}
        locale=${ifDefined(locale)}
        ?read-only=${readOnly}
        title-text=${ifDefined(titleText)}
        selection-feedback=${ifDefined(selectionFeedback)}
        size=${ifDefined(size)}
        ?warn=${warn}
        warn-text=${ifDefined(warnText)}
        label=${ifDefined(label)}
        type=${ifDefined(type)}
        value="${ifDefined(value)}">
        <cds-multi-select-item value="example"
          >An example option that is really long to show what should be done to
          handle long text</cds-multi-select-item
        >
        <cds-multi-select-item value="all" selected
          >Option 1</cds-multi-select-item
        >
        <cds-multi-select-item value="cloudFoundry"
          >Option 2</cds-multi-select-item
        >
        <cds-multi-select-item disabled value="staging"
          >Option 3 - a disabled item</cds-multi-select-item
        >
        <cds-multi-select-item value="dea">Option 4</cds-multi-select-item>
        <cds-multi-select-item value="router">Option 5</cds-multi-select-item>
      </cds-multi-select>

      <br />
      <cds-button-set>
        <cds-button
          kind="primary"
          id="all"
          @click="${() => {
      toggleSelectAll(true);
    }}">
          Select All
        </cds-button>
        <cds-button
          kind="secondary"
          id="clear"
          @click="${() => {
      toggleSelectAll(false);
    }}">
          Clear
        </cds-button>
      </cds-button-set>
    `;
  };

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
