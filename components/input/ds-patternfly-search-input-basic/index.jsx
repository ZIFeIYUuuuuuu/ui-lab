import React from "react";
import { useState } from "react";
import { SearchInput } from "@patternfly/react-core/dist/esm/components/SearchInput/SearchInput.js";
export const SearchInputBasic = () => {
  const [value, setValue] = useState("");
  const onChange = (value2) => {
    setValue(value2);
  };
  return <SearchInput
    aria-label="Search basic example"
    placeholder="Find by name"
    value={value}
    onChange={(_event, value2) => onChange(value2)}
    onClear={() => onChange("")}
  />;
};

export default SearchInputBasic;
