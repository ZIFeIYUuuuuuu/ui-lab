import React from "react";
import { Split } from "@patternfly/react-core/dist/esm/layouts/Split/Split.js";
import { SplitItem } from "@patternfly/react-core/dist/esm/layouts/Split/SplitItem.js";
export const SplitWithGutter = () => <Split hasGutter>
    <SplitItem>content</SplitItem>
    <SplitItem isFilled>pf-m-fill</SplitItem>
    <SplitItem>content</SplitItem>
  </Split>;

export default SplitWithGutter;
