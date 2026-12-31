import React from "react";
import { Fragment, useState } from "react";
import { Button } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
import { Modal, ModalVariant } from "@patternfly/react-core/dist/esm/components/Modal/Modal.js";
import { ModalBody } from "@patternfly/react-core/dist/esm/components/Modal/ModalBody.js";
import { ModalFooter } from "@patternfly/react-core/dist/esm/components/Modal/ModalFooter.js";
import { ModalHeader } from "@patternfly/react-core/dist/esm/components/Modal/ModalHeader.js";
import { Title, TitleSizes } from "@patternfly/react-core/dist/esm/components/Title/Title.js";
import { Content } from "@patternfly/react-core/dist/esm/components/Content/Content.js";
import { Flex } from "@patternfly/react-core/dist/esm/layouts/Flex/Flex.js";
import RhUiWarningIcon from "@patternfly/react-icons/dist/esm/icons/rh-ui-warning-icon";
export const ModalCustomHeaderFooter = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const handleModalToggle = (_event) => {
    setIsModalOpen(!isModalOpen);
  };
  return <Fragment>
      <Button variant="primary" onClick={handleModalToggle}>
        Show custom header/footer modal
      </Button>
      <Modal
    variant={ModalVariant.large}
    isOpen={isModalOpen}
    onClose={handleModalToggle}
    aria-labelledby="modal-custom-header-label"
    aria-describedby="modal-custom-header-description"
  >
        <ModalHeader>
          <Content>
            <h1 id="modal-custom-header-label">Custom header modal</h1>
            <p>Add custom content to the header by not passing the titles prop the modal box header component.</p>
          </Content>
        </ModalHeader>
        <ModalBody>
          <span id="modal-custom-header-description">
            When static text describing the modal is available outside of the modal header, it can be given an ID that
            is then passed in as the modal's aria-describedby value.
          </span>
          <br />
          <br />
          Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore
          magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo
          consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla
          pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id
          est laborum.
        </ModalBody>
        <ModalFooter>
          <Title headingLevel="h4" size={TitleSizes.md}>
            <Flex spaceItems={{ default: "spaceItemsSm" }}>
              <RhUiWarningIcon />
              <span>Custom modal footer.</span>
            </Flex>
          </Title>
        </ModalFooter>
      </Modal>
    </Fragment>;
};

export default ModalCustomHeaderFooter;
