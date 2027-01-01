import React from "react";
import { useState } from "react";
import { LabelGroup } from "@patternfly/react-core/dist/esm/components/Label/LabelGroup.js";
import { Label, LabelColor } from "@patternfly/react-core/dist/esm/components/Label/Label.js";
export const LabelGroupEditableAdd = () => {
  const [idIndex, setIdIndex] = useState(3);
  const [labels, setLabels] = useState([
    { name: "Label 1", id: 0 },
    { name: "Label 2", id: 1 },
    {
      name: "Label 3",
      props: {
        isEditable: true,
        editableProps: {
          "aria-label": "Editable label with text Label 3"
        }
      },
      id: 2
    }
  ]);
  const onClose = (labelId) => {
    setLabels(labels.filter((l) => l.id !== labelId));
  };
  const onEdit = (nextText, index) => {
    const copy = [...labels];
    const updatedProps = {
      ...labels[index].props,
      editableProps: { "aria-label": `Editable label with text ${nextText}` }
    };
    copy[index] = { name: nextText, props: updatedProps, id: labels[index].id };
    setLabels(copy);
  };
  const onAdd = () => {
    setLabels([
      {
        name: "New Label",
        props: {
          isEditable: true,
          editableProps: {
            "aria-label": `Editable label with text New Label`
          }
        },
        id: idIndex
      },
      ...labels
    ]);
    setIdIndex(idIndex + 1);
  };
  return <LabelGroup
    categoryName="Label group 1"
    numLabels={5}
    isEditable
    addLabelControl={<Label variant="add" onClick={onAdd}>
          Add label
        </Label>}
  >
      {labels.map((label, index) => <Label
    key={label.id}
    id={label.id}
    color={LabelColor.blue}
    onClose={() => onClose(label.id)}
    onEditCancel={(_event, prevText) => onEdit(prevText, index)}
    onEditComplete={(_event, newText) => onEdit(newText, index)}
    {...label.props}
  >
          {label.name}
        </Label>)}
    </LabelGroup>;
};

export default LabelGroupEditableAdd;
