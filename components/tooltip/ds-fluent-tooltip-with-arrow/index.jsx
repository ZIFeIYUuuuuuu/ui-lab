import React from "react";
import { Button } from "@fluentui/react-button";
import { Tooltip } from "@fluentui/react-tooltip";
import { ArrowStepInRegular } from "@fluentui/react-icons/svg/arrow-step-in";
export const WithArrow = () => <Tooltip withArrow content="Example tooltip with an arrow" relationship="label">
    <Button icon={<ArrowStepInRegular />} size="large" />
  </Tooltip>;

export default WithArrow;
