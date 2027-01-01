import React from "react";
import { Card } from "@patternfly/react-core/dist/esm/components/Card/Card.js";
import { CardTitle } from "@patternfly/react-core/dist/esm/components/Card/CardTitle.js";
import { CardBody } from "@patternfly/react-core/dist/esm/components/Card/CardBody.js";
import { CardFooter } from "@patternfly/react-core/dist/esm/components/Card/CardFooter.js";
export const CardWithMultipleBodySections = () => <Card>
    <CardTitle>Title</CardTitle>
    <CardBody>Body</CardBody>
    <CardBody>Body</CardBody>
    <CardBody>Body</CardBody>
    <CardFooter>Footer</CardFooter>
  </Card>;

export default CardWithMultipleBodySections;
