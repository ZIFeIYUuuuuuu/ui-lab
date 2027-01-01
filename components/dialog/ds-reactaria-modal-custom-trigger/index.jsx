import React from "react";
"use client";
import { Pressable, DialogTrigger } from "react-aria-components/Modal";
import { Modal } from "../../_shared/react-aria-starter/Modal.jsx";
import { Dialog, Heading } from "../../_shared/react-aria-starter/Dialog.jsx";
import { Button } from "../../_shared/react-aria-starter/Button.jsx";
export default function Example(){return (<DialogTrigger>

  <Pressable>
    <span role="button">Custom trigger</span>
  </Pressable>

  <Modal>
    <Dialog>
      <Heading slot="title">Dialog</Heading>
      <p>This dialog was triggered by a custom button.</p>
      <Button slot="close">Close</Button>
    </Dialog>
  </Modal>
</DialogTrigger>);}
