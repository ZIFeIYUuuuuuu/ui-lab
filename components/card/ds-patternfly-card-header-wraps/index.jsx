import React from "react";
import { Card } from "@patternfly/react-core/dist/esm/components/Card/Card.js";
import { CardBody } from "@patternfly/react-core/dist/esm/components/Card/CardBody.js";
import { CardHeader } from "@patternfly/react-core/dist/esm/components/Card/CardHeader.js";
import { Button } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
import { CardTitle } from "@patternfly/react-core/dist/esm/components/Card/CardTitle.js";
export const CardBasic = () => <Card ouiaId="BasicCard">
    <CardHeader
  hasWrap
  actions={{
    hasNoOffset: true,
    actions: [
      <Button variant="primary" ouiaId="Primary" key="primary">
            Primary action
          </Button>,
      <Button variant="secondary" ouiaId="Secondary" key="secondary">
            Secondary action
          </Button>,
      <Button variant="tertiary" ouiaId="Tertiary" key="tertiary">
            Tertiary action
          </Button>
    ]
  }}
>
      <CardTitle>This is a longer card title that takes up more space</CardTitle>
    </CardHeader>
    <CardBody>This is the card body</CardBody>
  </Card>;

export default CardBasic;
