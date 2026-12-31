import React from "react";
import { Card } from "@patternfly/react-core/dist/esm/components/Card/Card.js";
import { CardTitle } from "@patternfly/react-core/dist/esm/components/Card/CardTitle.js";
import { CardBody } from "@patternfly/react-core/dist/esm/components/Card/CardBody.js";
import { CardFooter } from "@patternfly/react-core/dist/esm/components/Card/CardFooter.js";
export const CardWithBodySectionFills = () => <Card style={{ minHeight: "30em" }}>
    <CardTitle>Title</CardTitle>
    <CardBody isFilled={false}>Body pf-m-no-fill</CardBody>
    <CardBody isFilled={false}>Body pf-m-no-fill</CardBody>
    <CardBody>Body</CardBody>
    <CardFooter>Footer</CardFooter>
  </Card>;

export default CardWithBodySectionFills;
