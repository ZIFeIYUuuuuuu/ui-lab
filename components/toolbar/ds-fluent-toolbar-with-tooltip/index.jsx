import React from "react";
import { Toolbar, ToolbarToggleButton, ToolbarDivider, ToolbarButton } from "@fluentui/react-toolbar";
import { Tooltip } from "@fluentui/react-tooltip";
import { TextUnderlineRegular } from "@fluentui/react-icons/svg/text-underline";
import { TextBoldRegular } from "@fluentui/react-icons/svg/text-bold";
import { TextItalicRegular } from "@fluentui/react-icons/svg/text-italic";
import { HighlightFilled } from "@fluentui/react-icons/svg/highlight";
export const WithTooltip = (props) => <Toolbar aria-label="with Tooltip" {...props} size="small">
    <Tooltip content="Makes selected text Bold" relationship="description" withArrow>
      <ToolbarToggleButton aria-label="Bold" icon={<TextBoldRegular />} name="textOptions" value="bold" />
    </Tooltip>
    <Tooltip content="Makes selected text Italic" relationship="description" withArrow>
      <ToolbarToggleButton aria-label="Italic" icon={<TextItalicRegular />} name="textOptions" value="italic" />
    </Tooltip>
    <Tooltip content="Makes selected text Underline" relationship="description" withArrow>
      <ToolbarToggleButton
  aria-label="Underline"
  icon={<TextUnderlineRegular />}
  name="textOptions"
  value="underline"
/>
    </Tooltip>
    <ToolbarDivider />
    <Tooltip content="Highlights the selected text" relationship="description" withArrow>
      <ToolbarButton aria-label="Highlight" icon={<HighlightFilled />} />
    </Tooltip>
  </Toolbar>;

export default WithTooltip;
