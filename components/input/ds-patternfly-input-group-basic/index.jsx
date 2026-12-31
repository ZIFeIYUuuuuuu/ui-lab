import React from "react";
import { Fragment } from "react";
import AtIcon from "@patternfly/react-icons/dist/esm/icons/at-icon";
import { InputGroup } from "@patternfly/react-core/dist/esm/components/InputGroup/InputGroup.js";
import { InputGroupText } from "@patternfly/react-core/dist/esm/components/InputGroup/InputGroupText.js";
import { InputGroupItem } from "@patternfly/react-core/dist/esm/components/InputGroup/InputGroupItem.js";
import { TextInput } from "@patternfly/react-core/dist/esm/components/TextInput/TextInput.js";
import { ValidatedOptions } from "@patternfly/react-core/dist/esm/helpers/constants.js";
export const InputGroupBasic = () => <Fragment>
    <InputGroup>
      <InputGroupItem isFill>
        <TextInput id="textInput-basic-1" type="email" aria-label="email input field" />
      </InputGroupItem>
      <InputGroupText id="email-example">@example.com</InputGroupText>
    </InputGroup>
    <br />
    <InputGroup>
      <InputGroupText id="username">
        <AtIcon />
      </InputGroupText>
      <InputGroupItem isFill>
        <TextInput
  validated={ValidatedOptions.error}
  id="textInput-basic-2"
  type="email"
  aria-label="Error state username example"
/>
      </InputGroupItem>
    </InputGroup>
    <br />
    <InputGroup>
      <InputGroupItem isFill>
        <TextInput name="textInput-basic-3" id="textInput-basic-3" type="text" aria-label="percentage" />
      </InputGroupItem>
      <InputGroupText id="plain-example" isPlain>
        %
      </InputGroupText>
    </InputGroup>
  </Fragment>;

export default InputGroupBasic;
