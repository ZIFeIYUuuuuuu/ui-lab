import React, { useState, useRef, useCallback } from "react";
import { Button, ConfirmationDialog } from "@primer/react";

const Example = () => {
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef(null);
  const onDialogClose = useCallback(() => setIsOpen(false), []);
  return <>
      <Button ref={buttonRef} onClick={() => setIsOpen(!isOpen)}>
        Show dialog
      </Button>
      {isOpen && <ConfirmationDialog
    title="Delete universe?"
    onClose={onDialogClose}
    confirmButtonContent="Delete it!"
    confirmButtonType="danger"
  >
          Deleting the universe could have disastrous effects, including but not limited to destroying all life on
          Earth.
        </ConfirmationDialog>}
    </>;
};
export default Example;
