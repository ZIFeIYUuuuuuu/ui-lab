import React from "react";
import { Fragment } from "react";
import { MenuToggleCheckbox } from "@patternfly/react-core/dist/esm/components/MenuToggle/MenuToggleCheckbox.js";
import { MenuToggle } from "@patternfly/react-core/dist/esm/components/MenuToggle/MenuToggle.js";
export const MenuToggleSplitButtonCheckbox = () => <Fragment>
    <MenuToggle
  splitButtonItems={[
    <MenuToggleCheckbox id="split-button-checkbox-example" key="split-checkbox" aria-label="Select all" />
  ]}
  aria-label="Menu toggle with checkbox split button"
/>{" "}
    <MenuToggle
  variant="primary"
  splitButtonItems={[
    <MenuToggleCheckbox id="split-button-checkbox-example" key="split-checkbox" aria-label="Select all" />
  ]}
  aria-label="Menu toggle with checkbox split button"
/>{" "}
    <MenuToggle
  variant="secondary"
  splitButtonItems={[
    <MenuToggleCheckbox id="split-button-checkbox-example" key="split-checkbox" aria-label="Select all" />
  ]}
  aria-label="Menu toggle with checkbox split button"
/>
  </Fragment>;

export default MenuToggleSplitButtonCheckbox;
