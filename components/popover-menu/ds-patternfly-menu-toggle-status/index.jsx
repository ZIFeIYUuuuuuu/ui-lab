import React from "react";
import { Fragment } from "react";
import { MenuToggle } from "@patternfly/react-core/dist/esm/components/MenuToggle/MenuToggle.js";
import { HelperText } from "@patternfly/react-core/dist/esm/components/HelperText/HelperText.js";
import { HelperTextItem } from "@patternfly/react-core/dist/esm/components/HelperText/HelperTextItem.js";
export const MenuToggleStatus = () => <Fragment>
    <MenuToggle aria-haspopup={false} status="success">
      Success
    </MenuToggle>
    <br />
    <br />
    <MenuToggle aria-haspopup={false} status="warning">
      Warning
    </MenuToggle>
    <HelperText>
      <HelperTextItem variant="warning">Warning text that explains the issue.</HelperTextItem>
    </HelperText>
    <br />
    <br />
    <MenuToggle aria-haspopup={false} status="danger">
      Danger
    </MenuToggle>
    <HelperText>
      <HelperTextItem variant="error">Danger text that explains the issue.</HelperTextItem>
    </HelperText>
  </Fragment>;

export default MenuToggleStatus;
