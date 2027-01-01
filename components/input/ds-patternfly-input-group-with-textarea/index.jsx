import React from "react";
import { Fragment } from "react";
import { Button } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
import { TextArea } from "@patternfly/react-core/dist/esm/components/TextArea/TextArea.js";
import { InputGroup } from "@patternfly/react-core/dist/esm/components/InputGroup/InputGroup.js";
import { InputGroupItem } from "@patternfly/react-core/dist/esm/components/InputGroup/InputGroupItem.js";
export const InputGroupWithTextarea = () => <Fragment>
    <InputGroup>
      <InputGroupItem isFill>
        <TextArea name="inputGroup-with-textarea" id="inputGroup-with-textarea" aria-label="textarea with button" />
      </InputGroupItem>
      <InputGroupItem>
        <Button id="textAreaButton2" variant="control">
          Button
        </Button>
      </InputGroupItem>
    </InputGroup>
  </Fragment>;

export default InputGroupWithTextarea;
