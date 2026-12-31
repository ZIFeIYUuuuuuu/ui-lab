import React from "react";
import { useState } from "react";
import { LabelGroup } from "@patternfly/react-core/dist/esm/components/Label/LabelGroup.js";
import { Label, LabelColor } from "@patternfly/react-core/dist/esm/components/Label/Label.js";
export const LabelGroupEditableLabels = () => {
  const [label1, setLabel1] = useState("Editable label");
  const [label2, setLabel2] = useState("Editable label 2");
  const [label3, setLabel3] = useState("Editable label 3");
  return <LabelGroup numLabels={5} isEditable>
      <Label
    color={LabelColor.blue}
    onClose={() => Function.prototype}
    onEditCancel={(_event, prevText) => setLabel1(prevText)}
    onEditComplete={(_event, newText) => setLabel1(newText)}
    isEditable
    editableProps={{
      "aria-label": `Editable label with text ${label1}`,
      id: "editable-label-1"
    }}
  >
        {label1}
      </Label>
      <Label color={LabelColor.green}>Static label</Label>
      <Label
    color={LabelColor.blue}
    onClose={() => Function.prototype}
    onEditCancel={(_event, prevText) => setLabel2(prevText)}
    onEditComplete={(_event, newText) => setLabel2(newText)}
    isEditable
    editableProps={{
      "aria-label": `Editable label with text ${label2}`,
      id: "editable-label-2"
    }}
  >
        {label2}
      </Label>
      <Label
    color={LabelColor.blue}
    onClose={() => Function.prototype}
    onEditCancel={(_event, prevText) => setLabel3(prevText)}
    onEditComplete={(_event, newText) => setLabel3(newText)}
    isEditable
    editableProps={{
      "aria-label": `Editable label with text ${label3}`,
      id: "editable-label-3"
    }}
  >
        {label3}
      </Label>
    </LabelGroup>;
};

export default LabelGroupEditableLabels;
