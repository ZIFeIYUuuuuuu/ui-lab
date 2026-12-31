import React from "react";
import { Fragment } from "react";
import { HelperText } from "@patternfly/react-core/dist/esm/components/HelperText/HelperText.js";
import { HelperTextItem } from "@patternfly/react-core/dist/esm/components/HelperText/HelperTextItem.js";
export const HelperTextBasic = () => <Fragment>
    <HelperText>
      <HelperTextItem>This is default helper text</HelperTextItem>
    </HelperText>
    <HelperText>
      <HelperTextItem variant="indeterminate">This is indeterminate helper text</HelperTextItem>
    </HelperText>
    <HelperText>
      <HelperTextItem variant="warning">This is warning helper text</HelperTextItem>
    </HelperText>
    <HelperText>
      <HelperTextItem variant="success">This is success helper text</HelperTextItem>
    </HelperText>
    <HelperText>
      <HelperTextItem variant="error">This is error helper text</HelperTextItem>
    </HelperText>
  </Fragment>;

export default HelperTextBasic;
