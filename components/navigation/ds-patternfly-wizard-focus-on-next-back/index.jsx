import React from "react";
import { Wizard } from "@patternfly/react-core/dist/esm/components/Wizard/Wizard.js";
import { WizardStep } from "@patternfly/react-core/dist/esm/components/Wizard/WizardStep.js";
export const WizardFocusOnNextBack = () => <Wizard shouldFocusContent title="Wizard that focuses content on next or back click">
    <WizardStep name="Step 1" id="wizard-focus-first-step">
      Step 1 content
    </WizardStep>
    <WizardStep name="Step 2" id="wizard-focus-second-step">
      Step 2 content
    </WizardStep>
    <WizardStep name="Review" id="wizard-focus-review-step" footer={{ nextButtonText: "Finish" }}>
      Review step content
    </WizardStep>
  </Wizard>;

export default WizardFocusOnNextBack;
