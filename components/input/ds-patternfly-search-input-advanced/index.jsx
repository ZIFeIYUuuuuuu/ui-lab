import React from "react";
import { useState } from "react";
import { Button } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
import { Checkbox } from "@patternfly/react-core/dist/esm/components/Checkbox/Checkbox.js";
import { FormGroup } from "@patternfly/react-core/dist/esm/components/Form/FormGroup.js";
import { SearchInput } from "@patternfly/react-core/dist/esm/components/SearchInput/SearchInput.js";
import RhUiExternalLinkFillIcon from "@patternfly/react-icons/dist/esm/icons/rh-ui-external-link-fill-icon";
export const SearchInputAdvanced = () => {
  const [value, setValue] = useState("username:player firstname:john");
  const [useEqualsAsDelimiter, setUseEqualsAsDelimiter] = useState(false);
  const [useCustomFooter, setUseCustomFooter] = useState(false);
  const toggleDelimiter = (checked) => {
    setValue(value.replace(/:|=/g, checked ? "=" : ":"));
    setUseEqualsAsDelimiter(checked);
  };
  return <>
      <Checkbox
    label="Use equal sign as search attribute delimiter"
    isChecked={useEqualsAsDelimiter}
    onChange={(_event, checked) => toggleDelimiter(checked)}
    aria-label="change delimiter checkbox"
    id="toggle-delimiter"
    name="toggle-delimiter"
  />
      <Checkbox
    label="Add custom footer element after the attributes in the menu"
    isChecked={useCustomFooter}
    onChange={(_event, checked) => setUseCustomFooter(checked)}
    aria-label="change use custom footer checkbox"
    id="toggle-custom-footer"
    name="toggle-custom-footer"
  />
      <br />
      <SearchInput
    aria-label="Advanced search"
    attributes={[
      { attr: "username", display: "Username" },
      { attr: "firstname", display: "First name" }
    ]}
    advancedSearchDelimiter={useEqualsAsDelimiter ? "=" : ":"}
    value={value}
    onChange={(_event, value2) => setValue(value2)}
    onSearch={(_event, value2) => setValue(value2)}
    onClear={() => setValue("")}
    formAdditionalItems={useCustomFooter ? <FormGroup>
              <Button variant="link" isInline icon={<RhUiExternalLinkFillIcon />} iconPosition="end">
                Link
              </Button>
            </FormGroup> : null}
  />
    </>;
};

export default SearchInputAdvanced;
