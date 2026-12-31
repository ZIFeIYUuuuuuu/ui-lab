import React from "react";
import { useState } from "react";
import { SearchInput } from "@patternfly/react-core/dist/esm/components/SearchInput/SearchInput.js";
export const SearchInputWithExpandable = () => {
  const [value, setValue] = useState("");
  const [isExpanded, setIsExpanded] = useState(false);
  const onChange = (value2) => {
    setValue(value2);
  };
  const onToggleExpand = (_event, isExpanded2) => {
    setIsExpanded(!isExpanded2);
  };
  return <SearchInput
    aria-label="Search with expandable button example"
    placeholder="Find by name"
    value={value}
    onChange={(_event, value2) => onChange(value2)}
    onClear={() => onChange("")}
    expandableInput={{
      isExpanded,
      onToggleExpand,
      toggleAriaLabel: "Expandable search input toggle",
      hasAnimations: true
    }}
  />;
};

export default SearchInputWithExpandable;
