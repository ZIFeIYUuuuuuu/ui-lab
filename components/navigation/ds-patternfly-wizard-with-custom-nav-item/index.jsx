import React from "react";
import { Wizard } from "@patternfly/react-core/dist/esm/components/Wizard/Wizard.js";
import { WizardStep } from "@patternfly/react-core/dist/esm/components/Wizard/WizardStep.js";
export const WizardWithCustomNavItem = () => <Wizard height={400} title="Custom navigation item wizard">
    <WizardStep name="Step 1" id="custom-nav-item-first-step">
      Step 1 content
    </WizardStep>
    <WizardStep
  id="custom-nav-item-second-step"
  name="Step 2"
  navItem={{
    content: <span>Custom item</span>
  }}
>
      Step 2 content with a custom navigation item
    </WizardStep>
    <WizardStep name="Review" id="custom-nav-item-review-step" footer={{ nextButtonText: "Finish" }}>
      Review step content
    </WizardStep>
  </Wizard>;

export default WizardWithCustomNavItem;
