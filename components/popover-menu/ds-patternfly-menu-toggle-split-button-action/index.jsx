import React from "react";
import { Fragment } from "react";
import { MenuToggleAction } from "@patternfly/react-core/dist/esm/components/MenuToggle/MenuToggleAction.js";
import { MenuToggle } from "@patternfly/react-core/dist/esm/components/MenuToggle/MenuToggle.js";
export const MenuToggleSplitButtonAction = () => <Fragment>
    <MenuToggle
  splitButtonItems={[
    <MenuToggleAction id="split-button-action-example-with-toggle-button" key="split-action" aria-label="Action">
          Action
        </MenuToggleAction>
  ]}
  aria-label="Menu toggle with action split button"
/>{" "}
    <MenuToggle
  variant="primary"
  splitButtonItems={[
    <MenuToggleAction
      id="split-button-action-primary-example-with-toggle-button"
      key="split-action-primary"
      aria-label="Action"
    >
          Action
        </MenuToggleAction>
  ]}
  aria-label="Menu toggle with action split button"
/>{" "}
    <MenuToggle
  variant="secondary"
  splitButtonItems={[
    <MenuToggleAction
      id="split-button-action-secondary-example-with-toggle-button"
      key="split-action-secondary"
      aria-label="Action"
    >
          Action
        </MenuToggleAction>
  ]}
  aria-label="Menu toggle with action split button"
/>
  </Fragment>;

export default MenuToggleSplitButtonAction;
