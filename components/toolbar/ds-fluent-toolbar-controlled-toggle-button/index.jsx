import * as React from "react";
import { TextBold24Regular } from "@fluentui/react-icons/svg/text-bold";
import { TextItalic24Regular } from "@fluentui/react-icons/svg/text-italic";
import { TextUnderline24Regular } from "@fluentui/react-icons/svg/text-underline";
import { Toolbar, ToolbarToggleButton } from "@fluentui/react-toolbar";
export const ControlledToggleButton = () => {
  const [checkedValues, setCheckedValues] = React.useState({
    textOptions: ["bold", "italic"]
  });
  const onChange = (e, { name, checkedItems }) => {
    setCheckedValues((s) => {
      return s ? { ...s, [name]: checkedItems } : { [name]: checkedItems };
    });
  };
  return <Toolbar aria-label="with controlled Toggle Button" checkedValues={checkedValues} onCheckedValueChange={onChange}>
      <ToolbarToggleButton aria-label="Bold" icon={<TextBold24Regular />} name="textOptions" value="bold" />
      <ToolbarToggleButton aria-label="Italic" icon={<TextItalic24Regular />} name="textOptions" value="italic" />
      <ToolbarToggleButton
    aria-label="Underline"
    icon={<TextUnderline24Regular />}
    name="textOptions"
    value="underline"
  />
    </Toolbar>;
};

export default ControlledToggleButton;
