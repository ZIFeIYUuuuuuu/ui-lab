import React from "react";
import { Fragment } from "react";
import { Toolbar } from "@patternfly/react-core/dist/esm/components/Toolbar/Toolbar.js";
import { ToolbarItem } from "@patternfly/react-core/dist/esm/components/Toolbar/ToolbarItem.js";
import { ToolbarGroup } from "@patternfly/react-core/dist/esm/components/Toolbar/ToolbarGroup.js";
import { ToolbarContent } from "@patternfly/react-core/dist/esm/components/Toolbar/ToolbarContent.js";
import { Button } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
export const ToolbarGroupSpacers = () => {
  const groupGapItems = <Fragment>
      <ToolbarGroup>
        <ToolbarItem>
          <Button variant="secondary">Default Gap</Button>
        </ToolbarItem>
        <ToolbarItem>
          <Button variant="secondary">Default Gap</Button>
        </ToolbarItem>
      </ToolbarGroup>
      <ToolbarItem variant="separator" />
      <ToolbarGroup gap={{ default: "gapNone" }}>
        <ToolbarItem>
          <Button variant="secondary">No Gap</Button>
        </ToolbarItem>
        <ToolbarItem>
          <Button variant="secondary">No Gap</Button>
        </ToolbarItem>
      </ToolbarGroup>
      <ToolbarItem variant="separator" />
      <ToolbarGroup gap={{ default: "gapSm" }}>
        <ToolbarItem>
          <Button variant="secondary">Small Gap</Button>
        </ToolbarItem>
        <ToolbarItem>
          <Button variant="secondary">Small Gap</Button>
        </ToolbarItem>
      </ToolbarGroup>
      <ToolbarItem variant="separator" />
      <ToolbarGroup gap={{ default: "gapXl" }}>
        <ToolbarItem>
          <Button variant="secondary">Extra Large Gap</Button>
        </ToolbarItem>
        <ToolbarItem>
          <Button variant="secondary">Extra Large Gap</Button>
        </ToolbarItem>
      </ToolbarGroup>
    </Fragment>;
  const groupColumnGapItems = <Fragment>
      <ToolbarGroup columnGap={{ default: "columnGapNone" }}>
        <ToolbarItem>
          <Button variant="secondary">No Column Gap</Button>
        </ToolbarItem>
        <ToolbarItem>
          <Button variant="secondary">No Column Gap</Button>
        </ToolbarItem>
      </ToolbarGroup>
      <ToolbarItem variant="separator" />
      <ToolbarGroup columnGap={{ default: "columnGapSm" }}>
        <ToolbarItem>
          <Button variant="secondary">Small Column Gap</Button>
        </ToolbarItem>
        <ToolbarItem>
          <Button variant="secondary">Small Column Gap</Button>
        </ToolbarItem>
      </ToolbarGroup>
      <ToolbarItem variant="separator" />
      <ToolbarGroup columnGap={{ default: "columnGapXl" }}>
        <ToolbarItem>
          <Button variant="secondary">Extra Large Column Gap</Button>
        </ToolbarItem>
        <ToolbarItem>
          <Button variant="secondary">Extra Large Column Gap</Button>
        </ToolbarItem>
      </ToolbarGroup>
    </Fragment>;
  const groupRowGapItems = <Fragment>
      <ToolbarGroup rowGap={{ default: "rowGapNone" }} rowWrap={{ default: "wrap" }}>
        <ToolbarItem>
          <Button variant="secondary">No Row Gap</Button>
        </ToolbarItem>
        <ToolbarItem>
          <Button variant="secondary">No Row Gap</Button>
        </ToolbarItem>
        <ToolbarItem>
          <Button variant="secondary">No Row Gap</Button>
        </ToolbarItem>
        <ToolbarItem>
          <Button variant="secondary">No Row Gap</Button>
        </ToolbarItem>
        <ToolbarItem>
          <Button variant="secondary">No Row Gap</Button>
        </ToolbarItem>
        <ToolbarItem>
          <Button variant="secondary">No Row Gap</Button>
        </ToolbarItem>
        <ToolbarItem>
          <Button variant="secondary">No Row Gap</Button>
        </ToolbarItem>
        <ToolbarItem>
          <Button variant="secondary">No Row Gap</Button>
        </ToolbarItem>
        <ToolbarItem variant="separator" />
      </ToolbarGroup>
      <ToolbarGroup rowGap={{ default: "rowGapSm" }} rowWrap={{ default: "wrap" }}>
        <ToolbarItem>
          <Button variant="secondary">Small Row Gap</Button>
        </ToolbarItem>
        <ToolbarItem>
          <Button variant="secondary">Small Row Gap</Button>
        </ToolbarItem>
        <ToolbarItem>
          <Button variant="secondary">Small Row Gap</Button>
        </ToolbarItem>
        <ToolbarItem>
          <Button variant="secondary">Small Row Gap</Button>
        </ToolbarItem>
        <ToolbarItem>
          <Button variant="secondary">Small Row Gap</Button>
        </ToolbarItem>
        <ToolbarItem>
          <Button variant="secondary">Small Row Gap</Button>
        </ToolbarItem>
        <ToolbarItem>
          <Button variant="secondary">Small Row Gap</Button>
        </ToolbarItem>
        <ToolbarItem>
          <Button variant="secondary">Small Row Gap</Button>
        </ToolbarItem>
        <ToolbarItem variant="separator" />
      </ToolbarGroup>
      <ToolbarGroup rowGap={{ default: "rowGapXl" }} rowWrap={{ default: "wrap" }}>
        <ToolbarItem>
          <Button variant="secondary">Extra Large Row Gap</Button>
        </ToolbarItem>
        <ToolbarItem>
          <Button variant="secondary">Extra Large Row Gap</Button>
        </ToolbarItem>
        <ToolbarItem>
          <Button variant="secondary">Extra Large Row Gap</Button>
        </ToolbarItem>
        <ToolbarItem>
          <Button variant="secondary">Extra Large Row Gap</Button>
        </ToolbarItem>
        <ToolbarItem>
          <Button variant="secondary">Extra Large Row Gap</Button>
        </ToolbarItem>
        <ToolbarItem>
          <Button variant="secondary">Extra Large Row Gap</Button>
        </ToolbarItem>
        <ToolbarItem>
          <Button variant="secondary">Extra Large Row Gap</Button>
        </ToolbarItem>
        <ToolbarItem>
          <Button variant="secondary">Extra Large Row Gap</Button>
        </ToolbarItem>
      </ToolbarGroup>
    </Fragment>;
  return <>
      Using gap
      <br />
      <br />
      <Toolbar id="toolbar-spacers">
        <ToolbarContent>{groupGapItems}</ToolbarContent>
      </Toolbar>
      Using column gap
      <br />
      <br />
      <Toolbar id="toolbar-spacers">
        <ToolbarContent>{groupColumnGapItems}</ToolbarContent>
      </Toolbar>
      Using row gap
      <br />
      <br />
      <Toolbar id="toolbar-spacers">
        <ToolbarContent>{groupRowGapItems}</ToolbarContent>
      </Toolbar>
      <br />
    </>;
};

export default ToolbarGroupSpacers;
