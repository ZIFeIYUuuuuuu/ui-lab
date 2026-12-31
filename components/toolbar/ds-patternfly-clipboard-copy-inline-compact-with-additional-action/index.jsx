import React from "react";
import { useState } from "react";
import { ClipboardCopy } from "@patternfly/react-core/dist/esm/components/ClipboardCopy/ClipboardCopy.js";
import { ClipboardCopyAction } from "@patternfly/react-core/dist/esm/components/ClipboardCopy/ClipboardCopyAction.js";
import { Button } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
import { Tooltip } from "@patternfly/react-core/dist/esm/components/Tooltip/Tooltip.js";
import RhUiPlayFillIcon from "@patternfly/react-icons/dist/esm/icons/rh-ui-play-fill-icon";
export const ClipboardCopyInlineCompactWithAdditionalAction = () => {
  const [isRunning, setisRunning] = useState(false);
  const runText = "Run in web terminal";
  const doneRunText = "Running in web terminal";
  return <ClipboardCopy
    copyAriaLabel="Copy inline compact with additional action example"
    hoverTip="Copy"
    clickTip="Copied"
    variant="inline-compact"
    additionalActions={<ClipboardCopyAction>
          <Tooltip
      aria="none"
      aria-live="polite"
      content={isRunning ? doneRunText : runText}
      onTooltipHidden={() => setisRunning(false)}
    >
            <Button
      variant="plain"
      hasNoPadding
      aria-label="Run in web terminal"
      icon={<RhUiPlayFillIcon />}
      onClick={() => setisRunning(!isRunning)}
    />
          </Tooltip>
        </ClipboardCopyAction>}
  >
      2.3.4-2-redhat
    </ClipboardCopy>;
};

export default ClipboardCopyInlineCompactWithAdditionalAction;
