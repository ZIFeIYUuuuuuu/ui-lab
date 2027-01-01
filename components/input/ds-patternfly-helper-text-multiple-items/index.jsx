import React from "react";
import { HelperText } from "@patternfly/react-core/dist/esm/components/HelperText/HelperText.js";
import { HelperTextItem } from "@patternfly/react-core/dist/esm/components/HelperText/HelperTextItem.js";
export const HelperTextMultipleItems = () => <HelperText component="ul">
    <HelperTextItem component="li">This is default helper text</HelperTextItem>
    <HelperTextItem component="li">This is another default helper text in the same HelperText block</HelperTextItem>
    <HelperTextItem component="li">And this is more default text in the same HelperText block</HelperTextItem>
  </HelperText>;

export default HelperTextMultipleItems;
