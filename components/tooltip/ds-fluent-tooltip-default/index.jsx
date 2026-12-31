import React from "react";
import { Button } from "@fluentui/react-button";
import { Tooltip } from "@fluentui/react-tooltip";
import { SlideTextRegular } from "@fluentui/react-icons/svg/slide-text";
export const Default = (props) => <Tooltip content="Example tooltip" relationship="label" {...props}>
    <Button icon={<SlideTextRegular />} size="large" />
  </Tooltip>;

export default Default;
