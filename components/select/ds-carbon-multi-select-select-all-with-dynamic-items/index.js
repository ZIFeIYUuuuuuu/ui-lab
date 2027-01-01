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
    const updateLabel = (e) => {
      const multiSelect = e.target;
      if (multiSelect.value && multiSelect.value.length > 0) {
        multiSelect.label = "Options Selected";
      } else {
        multiSelect.label = "Choose Options";
      }
      multiSelect.requestUpdate();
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
        type=${ifDefined(type)}
        value="${ifDefined(value)}"
        label="Choose Options"
        select-all
        @cds-multi-select-selected=${updateLabel}>
        <cds-multi-select-item is-select-all> All roles </cds-multi-select-item>
        <cds-multi-select-item value="editor">Editor</cds-multi-select-item>
        <cds-multi-select-item value="owner">Owner</cds-multi-select-item>
        <cds-multi-select-item disabled value="Reader"
          >Reader - a disabled item</cds-multi-select-item
        >
        <cds-multi-select-item value="uploader">Uploader</cds-multi-select-item>
      </cds-multi-select>
      <cds-button
        kind="primary"
        id="all"
        @click=${() => {
      const multiSelect = multiSelectRef.value;
      const now = Date.now();
      [
        `item-added-via-button-1-${now}`,
        `item-added-via-button-2-${now}`
      ].forEach((val) => {
        const item = document.createElement("cds-multi-select-item");
        item.setAttribute("value", val);
        item.textContent = val;
        multiSelect?.appendChild(item);
      });
    }}>
        Add 2 items to the list
      </cds-button>
    `;
  };

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
