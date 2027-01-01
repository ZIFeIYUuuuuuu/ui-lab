import React from "react";
import { useId } from "@fluentui/react-utilities";
import { Button } from "@fluentui/react-button";
import { Toaster, useToastController, ToastTitle, Toast } from "@fluentui/react-toast";
export const DismissAll = () => {
  const toasterId = useId("toaster");
  const { dispatchToast, dismissAllToasts } = useToastController(toasterId);
  const notify = () => dispatchToast(
    <Toast>
        <ToastTitle>This is a toast</ToastTitle>
      </Toast>,
    { intent: "info" }
  );
  const dismissAll = () => dismissAllToasts();
  return <>
      <Toaster toasterId={toasterId} />
      <Button onClick={notify}>Make toast</Button>
      <Button onClick={dismissAll}>Dismiss all toasts</Button>
    </>;
};

export default DismissAll;
