import React from "react";
import { AlignCenterHorizontal24Regular } from "@fluentui/react-icons/svg/align-center-horizontal";
import { AlignLeft24Regular } from "@fluentui/react-icons/svg/align-left";
import { AlignRight24Regular } from "@fluentui/react-icons/svg/align-right";
import { Toolbar, ToolbarRadioButton, ToolbarRadioGroup } from "@fluentui/react-toolbar";
export const Radio = (props) => <Toolbar
  {...props}
  aria-label="with Radio Buttons"
  defaultCheckedValues={{
    textOptions: ["center"]
  }}
>
    <ToolbarRadioGroup>
      <ToolbarRadioButton aria-label="Align left" name="textOptions" value="left" icon={<AlignLeft24Regular />} />
      <ToolbarRadioButton
  aria-label="Align Center"
  name="textOptions"
  value="center"
  icon={<AlignCenterHorizontal24Regular />}
/>
      <ToolbarRadioButton aria-label="Align Right" name="textOptions" value="right" icon={<AlignRight24Regular />} />
    </ToolbarRadioGroup>
  </Toolbar>;

export default Radio;
