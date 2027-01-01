import React from "react";
import { Field } from "@fluentui/react-field";
import { SearchBox } from "@fluentui/react-search";
export const Default = (props) => {
  return <Field label="Sample SearchBox">
      <SearchBox {...props} />
    </Field>;
};
const argTypes = {
  // Add these native props to the props table and controls pane
  placeholder: {
    description: "Placeholder text for the SearchBox. If using this instead of a label (which is not recommended), be sure to provide an `aria-label` for screen reader users.",
    type: { name: "string", required: false },
    // for inferring control type
    table: { type: { summary: "string" } }
    // for showing type in prop table
  },
  disabled: {
    description: "Whether the SearchBox is disabled",
    type: { name: "boolean", required: false },
    table: { type: { summary: "boolean" } }
  },
  // Hide these from the props table and controls pane
  children: { table: { disable: true } },
  as: { table: { disable: true } }
};

export default Default;
