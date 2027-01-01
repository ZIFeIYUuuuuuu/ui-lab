import React from "react";
import { MenuToggle } from "@patternfly/react-core/dist/esm/components/MenuToggle/MenuToggle.js";
export const MenuToggleFullHeight = () => <div style={{ height: "80px" }}>
    <MenuToggle aria-haspopup={false} isFullHeight aria-label="Full height menu toggle">
      Full height
    </MenuToggle>
  </div>;

export default MenuToggleFullHeight;
