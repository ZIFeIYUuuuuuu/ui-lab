import React from "react";
import { Fragment } from "react";
import DollarSignIcon from "@patternfly/react-icons/dist/esm/icons/dollar-sign-icon";
import { Button } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
import { TextArea } from "@patternfly/react-core/dist/esm/components/TextArea/TextArea.js";
import { InputGroup } from "@patternfly/react-core/dist/esm/components/InputGroup/InputGroup.js";
import { InputGroupText } from "@patternfly/react-core/dist/esm/components/InputGroup/InputGroupText.js";
import { InputGroupItem } from "@patternfly/react-core/dist/esm/components/InputGroup/InputGroupItem.js";
import { TextInput } from "@patternfly/react-core/dist/esm/components/TextInput/TextInput.js";
export const InputGroupWithSiblings = () => <Fragment>
    <InputGroup>
      <InputGroupItem>
        <Button id="textAreaButton1" variant="control">
          Button
        </Button>
      </InputGroupItem>
      <InputGroupItem isFill>
        <TextArea name="textarea1" id="textarea1" aria-label="textarea with buttons" />
      </InputGroupItem>
      <InputGroupItem>
        <Button variant="control">Button</Button>
      </InputGroupItem>
    </InputGroup>
    <br />
    <InputGroup>
      <InputGroupItem>
        <Button id="textAreaButton3" variant="control">
          Button
        </Button>
      </InputGroupItem>
      <InputGroupItem>
        <Button variant="control">Button</Button>
      </InputGroupItem>
      <InputGroupItem isFill>
        <TextArea name="textarea2" id="textarea2" aria-label="textarea with 3 buttons" />
      </InputGroupItem>
      <InputGroupItem>
        <Button variant="control">Button</Button>
      </InputGroupItem>
    </InputGroup>
    <br />
    <InputGroup>
      <InputGroupText>
        <DollarSignIcon />
      </InputGroupText>
      <InputGroupItem isFill>
        <TextInput
  id="textInput-with-siblings"
  name="textInput-with-siblings"
  type="number"
  aria-label="Dollar amount input example"
/>
      </InputGroupItem>
      <InputGroupText>.00</InputGroupText>
    </InputGroup>
  </Fragment>;

export default InputGroupWithSiblings;
