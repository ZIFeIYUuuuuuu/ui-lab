import React, { useState, useCallback } from "react";
import { Button, Dialog } from "@primer/react";

const Example = () => {
  const [isOpen, setIsOpen] = useState(false);
  const onDialogClose = useCallback(() => setIsOpen(false), []);
  const triggerRef = React.useRef(null);
  const triggerButton = <Button ref={triggerRef} variant="primary" onClick={() => setIsOpen(true)}>
      Show dialog
    </Button>;
  if (!isOpen) return triggerButton;
  return <React.Suspense fallback={<Button>Show Dialog</Button>}>
      {triggerButton}
      <Dialog title="title" onClose={onDialogClose} returnFocusRef={triggerRef}>
        body
      </Dialog>
    </React.Suspense>;
};
export default Example;
