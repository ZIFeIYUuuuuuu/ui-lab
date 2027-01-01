import React from "react";
import { makeStyles } from "@griffel/react";
import { FontIncreaseRegular } from "@fluentui/react-icons/svg/font-increase";
import { FontDecreaseRegular } from "@fluentui/react-icons/svg/font-decrease";
import { TextFontRegular } from "@fluentui/react-icons/svg/text-font";
import { Toolbar, ToolbarButton, ToolbarDivider, ToolbarGroup } from "@fluentui/react-toolbar";
const useStyles = makeStyles({
  toolbar: {
    justifyContent: "space-between"
  }
});
export const FarGroup = (props) => {
  const farGroupStyles = useStyles();
  return <Toolbar aria-label="with Separeted Groups" {...props} className={farGroupStyles.toolbar}>
      <ToolbarGroup role="presentation">
        <ToolbarButton aria-label="Increase Font Size" appearance="primary" icon={<FontIncreaseRegular />} />
        <ToolbarButton aria-label="Decrease Font Size" icon={<FontDecreaseRegular />} />
        <ToolbarButton aria-label="Reset Font Size" icon={<TextFontRegular />} />
        <ToolbarDivider />
        <ToolbarButton aria-label="Increase Font Size" appearance="primary" icon={<FontIncreaseRegular />} />
        <ToolbarButton aria-label="Decrease Font Size" icon={<FontDecreaseRegular />} />
        <ToolbarButton aria-label="Reset Font Size" icon={<TextFontRegular />} />
      </ToolbarGroup>
      <ToolbarGroup role="presentation">
        <ToolbarButton aria-label="Increase Font Size" appearance="primary" icon={<FontIncreaseRegular />} />
        <ToolbarButton aria-label="Decrease Font Size" icon={<FontDecreaseRegular />} />
        <ToolbarButton aria-label="Reset Font Size" icon={<TextFontRegular />} />
      </ToolbarGroup>
    </Toolbar>;
};

export default FarGroup;
