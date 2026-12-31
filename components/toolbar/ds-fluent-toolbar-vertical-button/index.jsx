import React from "react";
import { FontIncreaseRegular } from "@fluentui/react-icons/svg/font-increase";
import { FontDecreaseRegular } from "@fluentui/react-icons/svg/font-decrease";
import { TextFontRegular } from "@fluentui/react-icons/svg/text-font";
import { Toolbar, ToolbarButton } from "@fluentui/react-toolbar";
export const VerticalButton = (props) => <Toolbar aria-label="Vertical Button" {...props}>
    <ToolbarButton vertical appearance="primary" icon={<FontIncreaseRegular />}>
      Increase
    </ToolbarButton>
    <ToolbarButton vertical icon={<FontDecreaseRegular />}>
      Decrease
    </ToolbarButton>
    <ToolbarButton vertical icon={<TextFontRegular />}>
      Reset
    </ToolbarButton>
  </Toolbar>;

export default VerticalButton;
