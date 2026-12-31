import React from "react";
import { Fragment } from "react/jsx-runtime";
import { MenuToggle } from "@patternfly/react-core/dist/esm/components/MenuToggle/MenuToggle.js";
export const MenuToggleSettings = () => <Fragment>
    <MenuToggle aria-haspopup={false} isSettings>
      Settings
    </MenuToggle>{" "}
    <MenuToggle aria-haspopup={false} isSettings variant="plain" aria-label="Settings" />
  </Fragment>;

export default MenuToggleSettings;
