import * as React from "react";
import { Rating } from "@fluentui/react-rating";
import { Button } from "@fluentui/react-button";
export const ControlledValue = () => {
  const [value, setValue] = React.useState(4);
  return <>
      <Rating value={value} onChange={(_, data) => setValue(data.value)} />
      <Button onClick={() => setValue(0)}>Clear Rating</Button>
    </>;
};

export default ControlledValue;
