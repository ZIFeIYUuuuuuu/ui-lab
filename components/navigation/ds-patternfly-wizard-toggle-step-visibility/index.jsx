import React from "react";
import { createContext, useContext, useState } from "react";
import { Checkbox } from "@patternfly/react-core/dist/esm/components/Checkbox/Checkbox.js";
import { Wizard } from "@patternfly/react-core/dist/esm/components/Wizard/Wizard.js";
import { WizardStep } from "@patternfly/react-core/dist/esm/components/Wizard/WizardStep.js";
const SomeContext = createContext({});
const SomeContextProvider = ({ children }) => {
  const [isToggleStepChecked, setIsToggleStepChecked] = useState(false);
  return <SomeContext.Provider value={{ isToggleStepChecked, setIsToggleStepChecked }}>
      {children({ isToggleStepChecked })}
    </SomeContext.Provider>;
};
const StepContentWithAction = () => {
  const { isToggleStepChecked, setIsToggleStepChecked } = useContext(SomeContext);
  return <Checkbox
    label="Toggle visibility of the next step"
    isChecked={isToggleStepChecked}
    onChange={(_event, checked) => setIsToggleStepChecked(checked)}
    id="toggle-hide-step-checkbox"
    name="Toggle Hide Step Checkbox"
  />;
};
export const WizardToggleStepVisibility = () => <SomeContextProvider>
    {({ isToggleStepChecked }) => <Wizard height={400} title="Toggle step visibility wizard">
        <WizardStep name="Hidden action step" id="toggle-visible-step-1">
          <StepContentWithAction />
        </WizardStep>
        <WizardStep name="Step 2" id="toggle-visible-step-2" isHidden={isToggleStepChecked}>
          Step 2 content
        </WizardStep>
        <WizardStep name="Review" id="toggle-visible-review-step" footer={{ nextButtonText: "Finish" }}>
          Review step content
        </WizardStep>
      </Wizard>}
  </SomeContextProvider>;

export default WizardToggleStepVisibility;
