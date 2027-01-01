import React from "react";
import { useState } from "react";
import { Button } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
import { Modal, ModalVariant } from "@patternfly/react-core/dist/esm/components/Modal/Modal.js";
import { Wizard } from "@patternfly/react-core/dist/esm/components/Wizard/Wizard.js";
import { WizardHeader } from "@patternfly/react-core/dist/esm/components/Wizard/WizardHeader.js";
import { WizardStep } from "@patternfly/react-core/dist/esm/components/Wizard/WizardStep.js";
export const WizardWithinModal = () => {
  const [isModelOpen, setIsModalOpen] = useState(false);
  return <>
      <Button onClick={() => setIsModalOpen(true)}>Show Modal</Button>

      <Modal
    isOpen={isModelOpen}
    aria-label="Wizard modal"
    onEscapePress={() => setIsModalOpen(false)}
    variant={ModalVariant.medium}
  >
        <Wizard
    height={400}
    onClose={() => setIsModalOpen(false)}
    title="In modal wizard"
    header={<WizardHeader
      onClose={() => setIsModalOpen(false)}
      title="Wizard in modal"
      description="Simple wizard description"
    />}
  >
          <WizardStep name="Step 1" id="in-modal-step-1">
            Step 1 content
          </WizardStep>
          <WizardStep name="Step 2" id="in-modal-step-2">
            Step 2 content
          </WizardStep>
          <WizardStep
    name="Review"
    id="in-modal-review-step"
    footer={{ nextButtonText: "Finish", onNext: () => setIsModalOpen(false) }}
  >
            Review step content
          </WizardStep>
        </Wizard>
      </Modal>
    </>;
};

export default WizardWithinModal;
