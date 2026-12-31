import React from "react";
import { Fragment, useState } from "react";
import { Label, LabelColor } from "@patternfly/react-core/dist/esm/components/Label/Label.js";
export const LabelEditable = () => {
  const [labelText, setLabelText] = useState("Editable label");
  const [compactLabelText, setCompactLabelText] = useState("Compact editable label");
  const onEditCancel = (_event, prevText) => {
    setLabelText(prevText);
  };
  const onEditComplete = (_event, text) => {
    setLabelText(text);
  };
  const onCompactEditCancel = (_event, prevText) => {
    setCompactLabelText(prevText);
  };
  const onCompactEditComplete = (_event, text) => {
    setCompactLabelText(text);
  };
  return <Fragment>
      <Label
    color={LabelColor.blue}
    onClose={() => {
    }}
    closeBtnAriaLabel="Custom close button for editable label"
    onEditCancel={onEditCancel}
    onEditComplete={onEditComplete}
    isEditable
    editableProps={{
      "aria-label": `Editable label with text ${labelText}`,
      id: "editable-label"
    }}
  >
        {labelText}
      </Label>
      <Label
    color={LabelColor.grey}
    isCompact
    onClose={() => {
    }}
    closeBtnAriaLabel="Custom close button for compact editable label"
    onEditCancel={onCompactEditCancel}
    onEditComplete={onCompactEditComplete}
    isEditable
    editableProps={{
      "aria-label": `Editable compact label with text ${compactLabelText}`,
      id: "compact-editable-label"
    }}
  >
        {compactLabelText}
      </Label>
    </Fragment>;
};

export default LabelEditable;
