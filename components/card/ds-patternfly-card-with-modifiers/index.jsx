import React from "react";
import { Fragment, useState } from "react";
import { Card } from "@patternfly/react-core/dist/esm/components/Card/Card.js";
import { CardTitle } from "@patternfly/react-core/dist/esm/components/Card/CardTitle.js";
import { CardBody } from "@patternfly/react-core/dist/esm/components/Card/CardBody.js";
import { CardFooter } from "@patternfly/react-core/dist/esm/components/Card/CardFooter.js";
import { Checkbox } from "@patternfly/react-core/dist/esm/components/Checkbox/Checkbox.js";
export const CardWithModifiers = () => {
  const mods = ["isCompact", "isLarge", "isFullHeight", "isPlain"];
  const [modifiers, setModifiers] = useState({});
  return <Fragment>
      <div style={{ marginBottom: "12px" }}>
        {mods.map((mod) => <Checkbox
    id={mod}
    key={mod}
    label={mod}
    isChecked={modifiers[mod]}
    onChange={(_event, checked) => {
      modifiers[mod] = checked;
      setModifiers({ ...modifiers });
    }}
  />)}
      </div>
      <div style={{ height: "15rem" }}>
        <Card {...modifiers}>
          <CardTitle>Title</CardTitle>
          <CardBody>Body</CardBody>
          <CardFooter>Footer</CardFooter>
        </Card>
      </div>
    </Fragment>;
};

export default CardWithModifiers;
