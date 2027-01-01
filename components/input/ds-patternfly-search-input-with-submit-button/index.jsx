import React from "react";
import { useState } from "react";
import { SearchInput } from "@patternfly/react-core/dist/esm/components/SearchInput/SearchInput.js";
export const SearchInputWithSubmitButton = () => {
  const [value, setValue] = useState("");
  return <SearchInput
    aria-label="Search with submit button example"
    placeholder="Find by name"
    value={value}
    onChange={(_event, value2) => setValue(value2)}
    onSearch={(_event, value2) => setValue(value2)}
    onClear={() => setValue("")}
  />;
};

export default SearchInputWithSubmitButton;
