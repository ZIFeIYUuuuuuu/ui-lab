import React from "react";
import { Fragment } from "react";
import { MenuToggle } from "@patternfly/react-core/dist/esm/components/MenuToggle/MenuToggle.js";
import { Avatar } from "@patternfly/react-core/dist/esm/components/Avatar/Avatar.js";
import imgAvatar from "@patternfly/react-core/src/components/assets/avatarImg.svg";
export const MenuToggleAvatarText = () => <Fragment>
    <MenuToggle aria-haspopup={false} icon={<Avatar src={imgAvatar} alt="avatar" size="sm" />}>
      Ned Username
    </MenuToggle>{" "}
    <MenuToggle aria-haspopup={false} icon={<Avatar src={imgAvatar} alt="avatar" size="sm" />} isExpanded>
      Ned Username
    </MenuToggle>{" "}
    <MenuToggle aria-haspopup={false} icon={<Avatar src={imgAvatar} alt="avatar" size="sm" />} isDisabled>
      Ned Username
    </MenuToggle>
  </Fragment>;

export default MenuToggleAvatarText;
