import { ButtonGroup, Button, Tooltip } from "@primer/react";
import React from "react";

const Example = () => {
  const handleClick = () => {
  };
  return <ButtonGroup>
      <Button loading={true} onClick={handleClick}>
        Button 1
      </Button>
      <Button onClick={handleClick}>Button 2</Button>
      <Tooltip text="Additional info about the button">
        <Button onClick={handleClick}>Button 3</Button>
      </Tooltip>
    </ButtonGroup>;
};
export default Example;
