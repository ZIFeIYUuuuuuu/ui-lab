import React, { useState, useRef, useCallback } from "react";
import { Tooltip, IconButton } from "@primer/react";
import { CheckIcon } from "@primer/octicons-react";
import { Dialog } from "@primer/react/experimental";

const Example = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [secondOpen, setSecondOpen] = useState(false);
  const buttonRef = useRef(null);
  const onDialogClose = useCallback(() => setIsOpen(false), []);
  const onSecondDialogClose = useCallback(() => setSecondOpen(false), []);
  const openSecondDialog = useCallback(() => setSecondOpen(true), []);
  return <>
      <Tooltip text="Ready to merge">
        <IconButton ref={buttonRef} onClick={() => setIsOpen(!isOpen)} icon={CheckIcon} aria-label="Merge" />
      </Tooltip>
      {isOpen && <Dialog
    title="My Dialog"
    onClose={onDialogClose}
    footerButtons={[
      { buttonType: "default", content: "Open Second Dialog", onClick: openSecondDialog },
      { buttonType: "danger", content: "Delete the universe", onClick: onDialogClose },
      { buttonType: "primary", content: "Proceed", onClick: openSecondDialog }
    ]}
  >
          The icon button that triggers the dialog, takes the focus back when the dialog is closed however the tooltip
          is not shown again if the dialog is closed with a mouse. Because the tooltip is shown only on focus-visible.
          {secondOpen && <Dialog title="Inner dialog!" onClose={onSecondDialogClose} width="small">
              Hello world
            </Dialog>}
        </Dialog>}
    </>;
};
export default Example;
