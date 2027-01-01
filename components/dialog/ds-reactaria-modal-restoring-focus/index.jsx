import React from "react";
"use client";
import { useRef } from "react";
import { DialogTrigger } from "react-aria-components/Modal";
import { Modal } from "../../_shared/react-aria-starter/Modal.jsx";
import { Dialog, Heading } from "../../_shared/react-aria-starter/Dialog.jsx";
import { TextField } from "../../_shared/react-aria-starter/TextField.jsx";
import { Button } from "../../_shared/react-aria-starter/Button.jsx";
function Example() {
  let inputRef = useRef(null);
  return <div style={{ display: "flex", gap: 8, alignItems: "end" }}>
      <TextField label="Name" placeholder="Enter your name" inputRef={inputRef} />
      <DialogTrigger>
        <Button>Help</Button>

        <Modal isDismissable restoreFocus={inputRef}>

          <Dialog>
            <Heading slot="title">Help</Heading>
            <p>Closing this dialog will restore focus to the Name field.</p>
            <Button slot="close">Close</Button>
          </Dialog>
        </Modal>
      </DialogTrigger>
    </div>;
}

export default Example;
