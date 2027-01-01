import React from "react";
import { useState } from "react";
import { Button } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
import { DescriptionList } from "@patternfly/react-core/dist/esm/components/DescriptionList/DescriptionList.js";
import { DescriptionListTerm } from "@patternfly/react-core/dist/esm/components/DescriptionList/DescriptionListTerm.js";
import { DescriptionListDescription } from "@patternfly/react-core/dist/esm/components/DescriptionList/DescriptionListDescription.js";
import { Card } from "@patternfly/react-core/dist/esm/components/Card/Card.js";
import { Checkbox } from "@patternfly/react-core/dist/esm/components/Checkbox/Checkbox.js";
import RhUiAddCircleFillIcon from "@patternfly/react-icons/dist/esm/icons/rh-ui-add-circle-fill-icon";
export const DescriptionListWithCard = () => {
  const [isChecked, setIsChecked] = useState(false);
  const [isSelectable, setSelectable] = useState(false);
  const toggleSelectable = (checked) => {
    setSelectable(checked ? true : false);
    setIsChecked(checked);
  };
  return <>
      <div style={{ marginBottom: "12px" }}>
        <Checkbox
    label="isSelectable"
    isChecked={isChecked}
    onChange={(_event, checked) => toggleSelectable(checked)}
    aria-label="set isSelectable"
    id="toggle-isSelectable"
    name="toggle-isSelectable"
  />
      </div>
      <DescriptionList columnModifier={{ lg: "2Col" }} aria-label="With card example">
        <Card component="div" isSelectable={isSelectable}>
          <DescriptionListTerm>Name</DescriptionListTerm>
          <DescriptionListDescription>Example</DescriptionListDescription>
        </Card>
        <Card component="div" isSelectable={isSelectable}>
          <DescriptionListTerm>Namespace</DescriptionListTerm>
          <DescriptionListDescription>
            <a href="#">mary-test</a>
          </DescriptionListDescription>
        </Card>
        <Card component="div" isSelectable={isSelectable}>
          <DescriptionListTerm>Labels</DescriptionListTerm>
          <DescriptionListDescription>example</DescriptionListDescription>
        </Card>
        <Card component="div" isSelectable={isSelectable}>
          <DescriptionListTerm>Pod selector</DescriptionListTerm>
          <DescriptionListDescription>
            <Button variant="link" isInline icon={<RhUiAddCircleFillIcon />}>
              app=MyApp
            </Button>
          </DescriptionListDescription>
        </Card>
        <Card component="div" isSelectable={isSelectable}>
          <DescriptionListTerm>Annotation</DescriptionListTerm>
          <DescriptionListDescription>2 Annotations</DescriptionListDescription>
        </Card>
      </DescriptionList>
    </>;
};

export default DescriptionListWithCard;
