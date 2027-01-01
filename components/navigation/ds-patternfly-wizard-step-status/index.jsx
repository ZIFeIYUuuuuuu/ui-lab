import React from "react";
import { createContext, useContext, useState } from "react";
import { Radio } from "@patternfly/react-core/dist/esm/components/Radio/Radio.js";
import { Wizard } from "@patternfly/react-core/dist/esm/components/Wizard/Wizard.js";
import { WizardStep } from "@patternfly/react-core/dist/esm/components/Wizard/WizardStep.js";
const SomeContext = createContext({});
const SomeContextProvider = ({ children }) => {
  const [errorMessage, setErrorMessage] = useState();
  const [successMessage, setSuccessMessage] = useState();
  const [warningMessage, setWarningMessage] = useState();
  return <SomeContext.Provider
    value={{ errorMessage, setErrorMessage, successMessage, setSuccessMessage, warningMessage, setWarningMessage }}
  >
      {children({ errorMessage, successMessage, warningMessage })}
    </SomeContext.Provider>;
};
const StepContentWithAction = () => {
  const { errorMessage, setErrorMessage, successMessage, setSuccessMessage, warningMessage, setWarningMessage } = useContext(SomeContext);
  return <>
      <Radio
    label="Give step 1 an error status"
    isChecked={!!errorMessage}
    onChange={(_event, checked) => {
      setErrorMessage(checked ? "Some error message" : void 0);
      setSuccessMessage(checked ? void 0 : successMessage);
      setWarningMessage(checked ? void 0 : warningMessage);
    }}
    id="toggle-error-checkbox"
    name="Toggle Status"
  />
      <Radio
    label="Give step 1 a success status"
    isChecked={!!successMessage}
    onChange={(_event, checked) => {
      setSuccessMessage(checked ? "Some success message" : void 0);
      setErrorMessage(checked ? void 0 : errorMessage);
      setWarningMessage(checked ? void 0 : warningMessage);
    }}
    id="toggle-success-checkbox"
    name="Toggle Status"
  />
      <Radio
    label="Give step 1 a warning status"
    isChecked={!!warningMessage}
    onChange={(_event, checked) => {
      setWarningMessage(checked ? "Some warning message" : void 0);
      setErrorMessage(checked ? void 0 : errorMessage);
      setSuccessMessage(checked ? void 0 : successMessage);
    }}
    id="toggle-warning-checkbox"
    name="Toggle Status"
  />
    </>;
};
export const WizardStepStatus = () => <SomeContextProvider>
    {({ errorMessage, successMessage, warningMessage }) => {
  let status = "default";
  if (errorMessage) {
    status = "error";
  } else if (successMessage) {
    status = "success";
  } else if (warningMessage) {
    status = "warning";
  }
  return <Wizard height={400} title="Step status wizard">
          <WizardStep status={status} id="status-step-1" name="Step 1">
            Step 1 content
          </WizardStep>
          <WizardStep name="Status step" id="error-status-step-2">
            <StepContentWithAction />
          </WizardStep>
          <WizardStep name="Review" id="status-review-step" footer={{ nextButtonText: "Finish" }}>
            Review step content
          </WizardStep>
        </Wizard>;
}}
  </SomeContextProvider>;

export default WizardStepStatus;
