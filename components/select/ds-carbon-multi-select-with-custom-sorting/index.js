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
const initialArguments = {
    ...args,
    titleText: "With Custom Sorting",
    helperText: "Selected items appear at the bottom"
  };
const exampleTemplate = (args2) => {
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
    const getItemValue = (item) => item instanceof Element ? item.getAttribute("value") ?? "" : "";
    const customSortItems = (menuItems, {
      values,
      compareItems,
      locale: locale2
    }) => {
      const menuItemsArray = Array.from(menuItems);
      return menuItemsArray.sort((itemA, itemB) => {
        const hasItemA = values.includes(getItemValue(itemA));
        const hasItemB = values.includes(getItemValue(itemB));
        if (hasItemA && !hasItemB) {
          return 1;
        }
        if (hasItemB && !hasItemA) {
          return -1;
        }
        return compareItems(
          itemA.textContent?.trim() ?? "",
          itemB.textContent?.trim() ?? "",
          { locale: locale2 }
        );
      });
    };
    return html`
      <cds-multi-select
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
        value="${ifDefined(value)}"
        .sortItems=${customSortItems}>
        <cds-multi-select-item value="5">Option 5</cds-multi-select-item>
        <cds-multi-select-item value="2">Option 2</cds-multi-select-item>
        <cds-multi-select-item value="1">Option 1</cds-multi-select-item>
        <cds-multi-select-item value="4">Option 4</cds-multi-select-item>
        <cds-multi-select-item value="3">Option 3</cds-multi-select-item>
      </cds-multi-select>
    `;
  };

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
