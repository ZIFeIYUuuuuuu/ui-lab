import React from "react";
import { Progress } from "@patternfly/react-core/dist/esm/components/Progress/Progress.js";
export const ProgressTruncateTitle = () => <Progress
  value={33}
  title="Very very very very very very very very very very very long title which should be truncated if it does not fit onto one line above the progress bar"
  isTitleTruncated
/>;

export default ProgressTruncateTitle;
