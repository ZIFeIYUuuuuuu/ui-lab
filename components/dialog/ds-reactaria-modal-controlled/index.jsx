import React from "react";
"use client";
import { useState } from "react";
import { MenuTrigger, Menu, MenuItem } from "../../_shared/react-aria-starter/Menu.jsx";
import { Modal } from "../../_shared/react-aria-starter/Modal.jsx";
import { Dialog, Heading } from "../../_shared/react-aria-starter/Dialog.jsx";
import { Button } from "../../_shared/react-aria-starter/Button.jsx";
function Example() {
  let [isOpen, setOpen] = useState(false);
  return <>
      <MenuTrigger>
        <Button>Menu</Button>
        <Menu>
          <MenuItem onAction={() => setOpen(true)}>Open dialog…</MenuItem>
        </Menu>
      </MenuTrigger>
      <Modal isDismissable isOpen={isOpen} onOpenChange={setOpen}>
        <Dialog>
          <Heading slot="title">Notice</Heading>
          <p>Click outside or press Escape to close this dialog.</p>
        </Dialog>
      </Modal>
    </>;
}

export default Example;
