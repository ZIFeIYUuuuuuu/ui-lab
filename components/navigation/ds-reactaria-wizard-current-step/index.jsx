import React from "react";
"use client";
import { Wizard, WizardStepList, WizardStep, WizardPanels, WizardPanel, WizardButtons } from "../../_shared/react-aria-starter/Wizard.jsx";
import { useState } from "react";
function Example() {
  let [step, setStep] = useState("members");
  return <div style={{ maxWidth: "100%" }}>
      <Wizard
    selectedKey={step}
    onSelectionChange={setStep}
  >
        <WizardStepList aria-label="Create project">
          <WizardStep id="details">Details</WizardStep>
          <WizardStep id="members">Members</WizardStep>
          <WizardStep id="review">Review</WizardStep>
        </WizardStepList>
        <WizardPanels>
          <WizardPanel id="details">Name your project and choose who can see it.</WizardPanel>
          <WizardPanel id="members">Invite people to work on the project with you.</WizardPanel>
          <WizardPanel id="review">Check the details, then create the project.</WizardPanel>
        </WizardPanels>
        <WizardButtons />
      </Wizard>
      <p>Current step: {step}</p>
    </div>;
}

export default Example;
