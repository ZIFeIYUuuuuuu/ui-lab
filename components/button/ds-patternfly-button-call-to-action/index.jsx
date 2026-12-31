import React from "react";
import { Button } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
import { Flex } from "@patternfly/react-core/dist/esm/layouts/Flex/Flex.js";
import RhMicronsCaretRightIcon from "@patternfly/react-icons/dist/esm/icons/rh-microns-caret-right-icon";
export const ButtonCallToAction = () => <Flex columnGap={{ default: "columnGapSm" }}>
    <Button variant="primary" size="lg">
      Call to action
    </Button>
    <Button variant="secondary" size="lg">
      Call to action
    </Button>
    <Button variant="tertiary" size="lg">
      Call to action
    </Button>
    <Button variant="link" size="lg" icon={<RhMicronsCaretRightIcon />} iconPosition="end">
      Call to action
    </Button>
  </Flex>;

export default ButtonCallToAction;
