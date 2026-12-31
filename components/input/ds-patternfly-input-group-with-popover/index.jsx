import React from "react";
import { Fragment, useRef } from "react";
import RhUiQuestionMarkCircleFillIcon from "@patternfly/react-icons/dist/esm/icons/rh-ui-question-mark-circle-fill-icon";
import { Button } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
import { InputGroup } from "@patternfly/react-core/dist/esm/components/InputGroup/InputGroup.js";
import { InputGroupItem } from "@patternfly/react-core/dist/esm/components/InputGroup/InputGroupItem.js";
import { TextInput } from "@patternfly/react-core/dist/esm/components/TextInput/TextInput.js";
import { Popover, PopoverPosition } from "@patternfly/react-core/dist/esm/components/Popover/Popover.js";
export const InputGroupWithPopover = () => {
  const inputGroupRef1 = useRef(null);
  const inputGroupRef2 = useRef(null);
  return <Fragment>
      <InputGroup ref={inputGroupRef1}>
        <InputGroupItem isFill>
          <TextInput
    name="textInput-with-popover-1"
    id="textInput-with-popover-1"
    type="text"
    aria-label="first input example with popover"
  />
        </InputGroupItem>
        <InputGroupItem>
          <Popover
    aria-label="popover example"
    position={PopoverPosition.top}
    bodyContent="This field is an example of an input group with a popover."
    appendTo={() => inputGroupRef1.current}
  >
            <Button variant="control" aria-label="popover for input" icon={<RhUiQuestionMarkCircleFillIcon />} />
          </Popover>
        </InputGroupItem>
      </InputGroup>
      <br />
      <InputGroup ref={inputGroupRef2}>
        <InputGroupItem isFill>
          <TextInput
    name="textInput-with-popover-2"
    id="textInput-with-popover-2"
    type="text"
    aria-label="second input example with popover"
  />
        </InputGroupItem>
        <InputGroupItem>
          <Popover
    aria-label="popover example"
    position={PopoverPosition.top}
    bodyContent="This field is an example of an input group with a popover."
    appendTo={() => inputGroupRef2.current}
  >
            <Button variant="plain" aria-label="Popover for input" icon={<RhUiQuestionMarkCircleFillIcon />} />
          </Popover>
        </InputGroupItem>
      </InputGroup>
    </Fragment>;
};

export default InputGroupWithPopover;
