import React from "react";
import { useRef, useState } from "react";
import { Drawer, DrawerColorVariant } from "@patternfly/react-core/dist/esm/components/Drawer/Drawer.js";
import { DrawerContent } from "@patternfly/react-core/dist/esm/components/Drawer/DrawerContent.js";
import { DrawerPanelContent } from "@patternfly/react-core/dist/esm/components/Drawer/DrawerPanelContent.js";
import { DrawerHead } from "@patternfly/react-core/dist/esm/components/Drawer/DrawerHead.js";
import { DrawerActions } from "@patternfly/react-core/dist/esm/components/Drawer/DrawerActions.js";
import { DrawerCloseButton } from "@patternfly/react-core/dist/esm/components/Drawer/DrawerCloseButton.js";
import { Flex } from "@patternfly/react-core/dist/esm/layouts/Flex/Flex.js";
import { Button } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
import { useWizardContext } from "@patternfly/react-core/dist/esm/components/Wizard/WizardContext.js";
import { Wizard } from "@patternfly/react-core/dist/esm/components/Wizard/Wizard.js";
import { WizardStep } from "@patternfly/react-core/dist/esm/components/Wizard/WizardStep.js";
import styles from "@patternfly/react-styles/css/components/Wizard/wizard";
const StepContentWithDrawer = () => {
  const [isDrawerExpanded, setIsDrawerExpanded] = useState(false);
  const { activeStep } = useWizardContext();
  const drawerRef = useRef(null);
  const onWizardExpand = () => drawerRef.current && drawerRef.current.focus();
  return <Drawer isInline isExpanded={isDrawerExpanded} onExpand={onWizardExpand}>
      <DrawerContent
    panelContent={<DrawerPanelContent widths={{ default: "width_50" }} colorVariant={DrawerColorVariant.secondary}>
            <DrawerHead>
              <span tabIndex={isDrawerExpanded ? 0 : -1} ref={drawerRef}>
                Drawer content: <strong>{activeStep?.name}</strong>
              </span>
              <DrawerActions>
                <DrawerCloseButton onClick={() => setIsDrawerExpanded(false)} />
              </DrawerActions>
            </DrawerHead>
          </DrawerPanelContent>}
  >
        <Flex
    className={styles.wizardMainBody}
    direction={{ default: "column" }}
    spaceItems={{ default: "spaceItemsLg" }}
    height="100%"
  >
          {!isDrawerExpanded && <Button isInline variant="link" onClick={() => setIsDrawerExpanded((prevExpanded) => !prevExpanded)}>
              Open drawer
            </Button>}
          <div>{activeStep?.name} content</div>
        </Flex>
      </DrawerContent>
    </Drawer>;
};
export const WizardStepDrawerContent = () => <Wizard height={400} title="With drawer wizard">
    <WizardStep body={{ hasNoPadding: true }} name="Step 1" id="with-drawer-step-1">
      <StepContentWithDrawer />
    </WizardStep>
    <WizardStep
  name="Step 2"
  id="with-drawer-step-2"
  steps={[
    <WizardStep
      body={{ hasNoPadding: true }}
      key="with-drawer-substep-1"
      name="Substep 1"
      id="with-drawer-substep-1"
    >
          <StepContentWithDrawer />
        </WizardStep>,
    <WizardStep
      body={{ hasNoPadding: true }}
      key="with-drawer-substep-2"
      name="Substep 2"
      id="with-drawer-substep-2"
    >
          <StepContentWithDrawer />
        </WizardStep>
  ]}
>
      <StepContentWithDrawer />
    </WizardStep>
    <WizardStep name="Review" id="with-drawer-review-step" footer={{ nextButtonText: "Finish" }}>
      Review step content
    </WizardStep>
  </Wizard>;

export default WizardStepDrawerContent;
