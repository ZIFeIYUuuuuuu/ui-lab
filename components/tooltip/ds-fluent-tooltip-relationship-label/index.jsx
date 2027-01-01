import React from "react";
import { TextBoldRegular } from "@fluentui/react-icons/svg/text-bold";
import { TextItalicRegular } from "@fluentui/react-icons/svg/text-italic";
import { TextUnderlineRegular } from "@fluentui/react-icons/svg/text-underline";
import { Button } from "@fluentui/react-button";
import { Tooltip } from "@fluentui/react-tooltip";
export const RelationshipLabel = () => <>
    <Tooltip content="Bold" relationship="label">
      <Button icon={<TextBoldRegular />} />
    </Tooltip>
    <Tooltip content="Italic" relationship="label">
      <Button icon={<TextItalicRegular />} />
    </Tooltip>
    <Tooltip content="Underline" relationship="label">
      <Button icon={<TextUnderlineRegular />} />
    </Tooltip>
  </>;

export default RelationshipLabel;
