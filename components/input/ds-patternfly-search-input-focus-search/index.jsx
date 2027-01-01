import React from "react";
import { useRef, useState } from "react";
import { SearchInput } from "@patternfly/react-core/dist/esm/components/SearchInput/SearchInput.js";
import { Button } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
export const SearchInputFocusSearch = () => {
  const [value, setValue] = useState("");
  const ref = useRef(null);
  return <>
      <SearchInput
    ref={ref}
    value={value}
    onChange={(_event, value2) => setValue(value2)}
    onClear={() => setValue("")}
    aria-label="Search focus using ref example"
  />
      <Button onClick={() => ref.current && ref.current.focus()}>Focus on the search input</Button>
    </>;
};

export default SearchInputFocusSearch;
