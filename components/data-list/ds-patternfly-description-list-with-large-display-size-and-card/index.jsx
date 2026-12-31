import React from "react";
import { useState } from "react";
import { Button } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
import { DescriptionList } from "@patternfly/react-core/dist/esm/components/DescriptionList/DescriptionList.js";
import { DescriptionListTerm } from "@patternfly/react-core/dist/esm/components/DescriptionList/DescriptionListTerm.js";
import { DescriptionListDescription } from "@patternfly/react-core/dist/esm/components/DescriptionList/DescriptionListDescription.js";
import { Card } from "@patternfly/react-core/dist/esm/components/Card/Card.js";
import { Checkbox } from "@patternfly/react-core/dist/esm/components/Checkbox/Checkbox.js";
import RhUiAddCircleFillIcon from "@patternfly/react-icons/dist/esm/icons/rh-ui-add-circle-fill-icon";
export const DescriptionListWithLargeDisplaySizeAndCard = () => {
  const [isChecked, setIsChecked] = useState(false);
  const [displaySize, setDisplaySize] = useState("lg");
  const toggleDisplaySize = (checked) => {
    setDisplaySize(checked ? "2xl" : "lg");
    setIsChecked(checked);
  };
  return <>
      <div style={{ marginBottom: "12px" }}>
        <Checkbox
    label="displaySize 2xl"
    isChecked={isChecked}
    onChange={(_event, checked) => toggleDisplaySize(checked)}
    aria-label="set display size 2xl"
    id="toggle-display-size-with-card"
    name="toggle-display-size-with-card"
  />
      </div>
      <DescriptionList
    displaySize={displaySize}
    columnModifier={{ lg: "2Col" }}
    aria-label="With large display size and card"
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
      </DescriptionList>
    </>;
};

export default DescriptionListWithLargeDisplaySizeAndCard;
