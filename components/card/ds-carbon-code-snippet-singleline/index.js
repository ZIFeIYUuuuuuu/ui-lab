import "../../_shared/system-stage.js";
/**
 * Copyright IBM Corp. 2019, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {render as renderTemplate} from "lit";
import "@carbon/web-components/es/components/code-snippet/index.js";
import "@carbon/web-components/es/components/layer/index.js";
import { html } from "lit";
const args = {
  copyButtonDescription: "Copy to clipboard",
  copyText: "",
  disabled: false,
  feedback: "Copied to clipboard",
  feedbackTimeout: 2e3,
  hideCopyButton: false,
  maxCollapsedNumberOfRows: 15,
  maxExpandedNumberOfRows: 0,
  minCollapsedNumberOfRows: 3,
  minExpandedNumberOfRows: 16,
  showLessText: "Show less",
  showMoreText: "Show more",
  type: "single",
  text: "node -v",
  wrapText: false
};
const initialArguments = {
    ...args,
    type: "single",
    text: "yarn add carbon-components@latest carbon-components-react@latest @carbon/icons-react@latest carbon-icons@latest"
  };
const exampleTemplate = (args2) => {
    const {
      copyButtonDescription,
      copyText,
      disabled,
      feedback,
      feedbackTimeout,
      hideCopyButton,
      maxCollapsedNumberOfRows,
      maxExpandedNumberOfRows,
      minCollapsedNumberOfRows,
      minExpandedNumberOfRows,
      showLessText,
      showMoreText,
      text,
      type,
      wrapText
    } = args2 ?? {};
    return html`
      <cds-code-snippet
        type="${type}"
        copy-text="${copyText}"
        ?disabled="${disabled}"
        maxCollapsedNumberOfRows="${maxCollapsedNumberOfRows}"
        maxExpandedNumberOfRows="${maxExpandedNumberOfRows}"
        minCollapsedNumberOfRows="${minCollapsedNumberOfRows}"
        minExpandedNumberOfRows="${minExpandedNumberOfRows}"
        ?hide-copy-button="${hideCopyButton}"
        show-less-text="${showLessText}"
        show-more-text="${showMoreText}"
        ?wrap-text="${wrapText}"
        feedback=${feedback}
        feedback-timeout=${feedbackTimeout}
        tooltip-content="${copyButtonDescription}"
        >${text}
      </cds-code-snippet>
    `;
  };

renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));
