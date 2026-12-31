import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2019, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/text-input/index.js";
import "@carbon/web-components/es/components/form/form-item.js";
import "@carbon/web-components/es/components/ai-label/index.js";
import "@carbon/web-components/es/components/icon-button/index.js";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { INPUT_SIZE } from "@carbon/web-components/es/components/text-input/text-input.js";
const sharedArgs = {
  disabled: false,
  enableCounter: false,
  helperText: "Helper text",
  hideLabel: false,
  inline: false,
  invalid: false,
  invalidText: "Error message goes here",
  labelText: "Label text",
  maxCount: 100,
  placeholder: "Placeholder text",
  defaultWidth: 300,
  showPasswordVisibilityToggle: false,
  size: INPUT_SIZE.MEDIUM,
  readonly: false,
  type: "text",
  warn: false,
  warnText: "Warning message that is really long can wrap to more lines but should not be excessively long.",
  value: "",
  onInput: () => {
  }
};
const renderTextInput = (args, children) => html`
  <cds-text-input
    ?disabled=${args.disabled}
    ?enable-counter=${args.enableCounter}
    helper-text=${ifDefined(args.helperText)}
    ?hide-label=${args.hideLabel}
    ?inline=${args.inline}
    ?invalid=${args.invalid}
    invalid-text=${ifDefined(args.invalidText)}
    label=${ifDefined(args.labelText)}
    max-count=${ifDefined(args.maxCount)}
    placeholder=${ifDefined(args.placeholder)}
    ?readonly=${args.readonly}
    ?show-password-visibility-toggle=${args.showPasswordVisibilityToggle}
    size=${ifDefined(args.size)}
    type=${ifDefined(args.type)}
    .value=${args.value}
    ?warn=${args.warn}
    warn-text=${ifDefined(args.warnText)}
    @input=${args.onInput}>
    ${children ?? ""}
  </cds-text-input>
`;
const initialArguments = {
    ...sharedArgs,
    defaultWidth: 450,
    inline: true
  };
const exampleTemplate = (args) => html`
    <div style="width: ${args.defaultWidth}px;">${renderTextInput(args)}</div>
  `;

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
