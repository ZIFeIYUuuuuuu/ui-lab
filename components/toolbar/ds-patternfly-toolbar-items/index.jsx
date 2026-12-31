import React from "react";
import { Fragment, useState } from "react";
import { Toolbar } from "@patternfly/react-core/dist/esm/components/Toolbar/Toolbar.js";
import { ToolbarItem } from "@patternfly/react-core/dist/esm/components/Toolbar/ToolbarItem.js";
import { ToolbarContent } from "@patternfly/react-core/dist/esm/components/Toolbar/ToolbarContent.js";
import { Button } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
import { SearchInput } from "@patternfly/react-core/dist/esm/components/SearchInput/SearchInput.js";
export const ToolbarItems = () => {
  const [searchValue, setSearchValue] = useState("");
  const items = <Fragment>
      <ToolbarItem>
        <SearchInput
    aria-label="Items example search input"
    value={searchValue}
    onChange={(_event, value) => setSearchValue(value)}
    onClear={() => setSearchValue("")}
  />
      </ToolbarItem>
      <ToolbarItem>
        <Button variant="secondary">Action</Button>
      </ToolbarItem>
      <ToolbarItem variant="separator" />
      <ToolbarItem>
        <Button variant="primary">Action2</Button>
      </ToolbarItem>
    </Fragment>;
  return <Toolbar id="toolbar-items-example">
      <ToolbarContent>{items}</ToolbarContent>
    </Toolbar>;
};

export default ToolbarItems;
