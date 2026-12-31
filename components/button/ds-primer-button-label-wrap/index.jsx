import { Stack, Button } from "@primer/react";
import { HeartIcon, EyeIcon } from "@primer/octicons-react";
import React from "react";

const Example = () => {
  return <Stack style={{ width: "200px" }}>
      <Button labelWrap>This button label will wrap if the label is too long</Button>
      <Button size="small" labelWrap>
        This small button label will wrap if the label is too long
      </Button>
      <Button size="large" labelWrap>
        This large button label will wrap if the label is too long
      </Button>
      <Button labelWrap leadingVisual={HeartIcon} trailingVisual={EyeIcon}>
        This button label will wrap if the label is too long
      </Button>
    </Stack>;
};
export default Example;
