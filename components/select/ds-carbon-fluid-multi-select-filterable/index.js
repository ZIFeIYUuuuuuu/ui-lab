import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/fluid-multi-select/index.js";
import "@carbon/web-components/es/components/form/form-item.js";
import "@carbon/web-components/es/components/ai-label/index.js";
import "@carbon/web-components/es/components/icon-button/index.js";
import "@carbon/web-components/es/components/select/select-item.js";
import "@carbon/web-components/es/components/toggle-tip/toggletip.js";
import "@carbon/web-components/es/components/multi-select/index.js";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import {
  DROPDOWN_DIRECTION,
  SELECTION_FEEDBACK_OPTION
} from "@carbon/web-components/es/components/multi-select/multi-select.js";
const args = {
  clearSelectionLabel: "Clear all selected items",
  clearSelectionDescription: "Total items selected: ",
  clearSelectionText: "To clear selection, press Delete or Backspace.",
  disabled: false,
  direction: DROPDOWN_DIRECTION.BOTTOM,
  locale: "en",
  invalid: false,
  invalidText: "Error message that is really long can wrap to more lines but should not be excessively long.",
  titleText: "Label",
  label: "Choose an option",
  selectionFeedback: SELECTION_FEEDBACK_OPTION.TOP_AFTER_REOPEN,
  readOnly: false,
  isCondensed: false,
  warn: false,
  warnText: "Warning message that is really long can wrap to more lines but should not be excessively long.",
  value: ""
};
const filterableArgs = {
  ...args,
  label: ""
};
const renderFluidMultiSelectStory = (story) => html`<div style="width: 400px">${story}</div>`;
const initialArguments = filterableArgs;
const exampleTemplate = (args2) => {
    const {
      autoalign,
      clearSelectionLabel,
      clearSelectionDescription,
      clearSelectionText,
      direction,
      disabled,
      locale,
      invalid,
      invalidText,
      readOnly,
      isCondensed,
      titleText,
      selectionFeedback,
      label,
      value,
      warn,
      warnText
    } = args2 ?? {};
    return renderFluidMultiSelectStory(html`
      <cds-fluid-multi-select
        ?autoalign=${autoalign}
        direction=${ifDefined(direction)}
        filterable="true"
        ?is-condensed="${isCondensed}"
        ?disabled=${disabled}
        ?invalid=${invalid}
        invalid-text=${ifDefined(invalidText)}
        clear-selection-label=${ifDefined(clearSelectionLabel)}
        clear-selection-description=${ifDefined(clearSelectionDescription)}
        clear-selection-text=${ifDefined(clearSelectionText)}
        locale=${ifDefined(locale)}
        ?read-only=${readOnly}
        title-text=${ifDefined(titleText)}
        selection-feedback=${ifDefined(selectionFeedback)}
        ?warn=${warn}
        warn-text=${ifDefined(warnText)}
        label=${ifDefined(label)}
        value="${ifDefined(value)}">
        <cds-multi-select-item value="example"
          >An example option that is really long to show what should be done to
          handle long text</cds-multi-select-item
        >
        <cds-multi-select-item value="all">Option 1</cds-multi-select-item>
        <cds-multi-select-item value="cloudFoundry"
          >Option 2</cds-multi-select-item
        >
        <cds-multi-select-item disabled value="staging"
          >Option 3 - a disabled item</cds-multi-select-item
        >
        <cds-multi-select-item value="dea">Option 4</cds-multi-select-item>
        <cds-multi-select-item value="router">Option 5</cds-multi-select-item>
      </cds-fluid-multi-select>
    `);
  };

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
