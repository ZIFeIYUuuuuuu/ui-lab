import React from "react";
import { Field } from "@fluentui/react-field";
import { SearchBox } from "@fluentui/react-search";
export const Placeholder = () => {
  return <Field label="SearchBox with a placeholder">
      <SearchBox placeholder="This is a placeholder" />
    </Field>;
};

export default Placeholder;
