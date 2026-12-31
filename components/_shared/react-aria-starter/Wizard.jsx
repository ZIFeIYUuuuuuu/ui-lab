import React from "react";
"use client";
import {
  Wizard as RACWizard,
  WizardPanel as RACWizardPanel,
  WizardPanels as RACWizardPanels,
  WizardStep as RACWizardStep,
  WizardStepList as RACWizardStepList
} from "react-aria-components/Wizard";
import { composeRenderProps } from "react-aria-components/composeRenderProps";
import { Check } from "lucide-react";
import { Button } from "./Button";
import "./Wizard.css";
export function Wizard(props) {
  return <RACWizard {...props} />;
}
export function WizardStepList(props) {
  return <RACWizardStepList {...props} />;
}
export function WizardStep(props) {
  return <RACWizardStep {...props}>
      {composeRenderProps(props.children, (children, { isCompleted, stepNumber }) => <>
          {
    /* The step already announces whether it is completed, so the marker is hidden. */
  }
          <span className="marker" aria-hidden>
            {isCompleted ? <Check size={14} /> : stepNumber}
          </span>
          <span className="label">{children}</span>
        </>)}
    </RACWizardStep>;
}
export function WizardPanels(props) {
  return <RACWizardPanels {...props} />;
}
export function WizardPanel(props) {
  return <RACWizardPanel {...props} />;
}
export function WizardButtons() {
  return <div className="wizard-buttons">
      <Button slot="previous" variant="secondary">
        Back
      </Button>
      <Button slot="next">Next</Button>
    </div>;
}
