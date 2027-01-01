import React from "react";
import { Fragment } from "react";
import { MenuToggle } from "@patternfly/react-core/dist/esm/components/MenuToggle/MenuToggle.js";
import { Badge } from "@patternfly/react-core/dist/esm/components/Badge/Badge.js";
export const MenuToggleBadge = () => <Fragment>
    <MenuToggle aria-haspopup={false} badge={<Badge>4 selected</Badge>}>
      Count
    </MenuToggle>
    <MenuToggle
  aria-haspopup={false}
  variant="plainText"
  badge={<Badge screenReaderText="additional items">4</Badge>}
/>
  </Fragment>;

export default MenuToggleBadge;
