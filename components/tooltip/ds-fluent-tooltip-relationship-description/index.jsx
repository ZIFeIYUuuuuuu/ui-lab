import React from "react";
import { Button } from "@fluentui/react-button";
import { Tooltip } from "@fluentui/react-tooltip";
export const RelationshipDescription = () => <Tooltip content="This is the description of the button" relationship="description">
    <Button>Button</Button>
  </Tooltip>;

export default RelationshipDescription;
