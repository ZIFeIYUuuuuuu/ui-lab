import React from "react";
import { Button } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
import { DescriptionList } from "@patternfly/react-core/dist/esm/components/DescriptionList/DescriptionList.js";
import { DescriptionListTerm } from "@patternfly/react-core/dist/esm/components/DescriptionList/DescriptionListTerm.js";
import { DescriptionListDescription } from "@patternfly/react-core/dist/esm/components/DescriptionList/DescriptionListDescription.js";
import { Card } from "@patternfly/react-core/dist/esm/components/Card/Card.js";
import RhUiAddCircleFillIcon from "@patternfly/react-icons/dist/esm/icons/rh-ui-add-circle-fill-icon";
export const DescriptionListDisplaySizeAndCardHorizontalTermWidth = () => <DescriptionList
  displaySize="lg"
  isHorizontal
  columnModifier={{ lg: "2Col" }}
  termWidth="10ch"
  aria-label="Display size with card, horizontal and modified term width"
>
    <Card component="div">
      <DescriptionListTerm>Name</DescriptionListTerm>
      <DescriptionListDescription>Example</DescriptionListDescription>
    </Card>
    <Card component="div">
      <DescriptionListTerm>Namespace</DescriptionListTerm>
      <DescriptionListDescription>
        <a href="#">mary-test</a>
      </DescriptionListDescription>
    </Card>
    <Card component="div">
      <DescriptionListTerm>Labels</DescriptionListTerm>
      <DescriptionListDescription>example</DescriptionListDescription>
    </Card>
    <Card component="div">
      <DescriptionListTerm>Pod selector</DescriptionListTerm>
      <DescriptionListDescription>
        <Button variant="link" isInline icon={<RhUiAddCircleFillIcon />}>
          app=MyApp
        </Button>
      </DescriptionListDescription>
    </Card>
    <Card component="div">
      <DescriptionListTerm>Annotation</DescriptionListTerm>
      <DescriptionListDescription>2 Annotations</DescriptionListDescription>
    </Card>
  </DescriptionList>;

export default DescriptionListDisplaySizeAndCardHorizontalTermWidth;
