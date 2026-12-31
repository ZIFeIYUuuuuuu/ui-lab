import React from "react";
import { Wizard } from "@patternfly/react-core/dist/esm/components/Wizard/Wizard.js";
import { WizardHeader } from "@patternfly/react-core/dist/esm/components/Wizard/WizardHeader.js";
import { WizardStep } from "@patternfly/react-core/dist/esm/components/Wizard/WizardStep.js";
export const WizardWithHeader = () => <Wizard
  height={400}
  title="Header wizard"
  header={<WizardHeader
    title="You're a wizard, Harry"
    description="To be clear, all those not named Harry are not wizards."
    closeButtonAriaLabel="Close header"
  />}
>
    <WizardStep name="Step 1" id="header-first-step">
      Step 1 content
    </WizardStep>
    <WizardStep name="Step 2" id="header-second-step">
      Step 2 content
    </WizardStep>
    <WizardStep name="Review" id="header-review-step" footer={{ nextButtonText: "Finish" }}>
      Review step content
    </WizardStep>
  </Wizard>;

export default WizardWithHeader;
