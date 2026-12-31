import React from "react";
import { ClipboardCopy } from "@patternfly/react-core/dist/esm/components/ClipboardCopy/ClipboardCopy.js";
export const ClipboardCopyInlineCompactCode = () => <ClipboardCopy
  copyAriaLabel="Copy inline compact code example"
  hoverTip="Copy"
  clickTip="Copied"
  variant="inline-compact"
  isCode
>
    2.3.4-2-redhat
  </ClipboardCopy>;

export default ClipboardCopyInlineCompactCode;
