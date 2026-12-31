import React from "react";
import { useId } from "@fluentui/react-utilities";
import { Button } from "@fluentui/react-button";
import { Toaster, useToastController, ToastTitle, Toast } from "@fluentui/react-toast";
export const DefaultToastOptions = () => {
  const toasterId = useId("toaster");
  const { dispatchToast } = useToastController(toasterId);
  const notify = () => dispatchToast(
    <Toast>
        <ToastTitle>Options configured in Toaster</ToastTitle>
      </Toast>,
    { intent: "info" }
  );
  return <>
      <Toaster toasterId={toasterId} position="top-end" pauseOnHover pauseOnWindowBlur timeout={1e3} />
      <Button onClick={notify}>Make toast</Button>
    </>;
};

export default DefaultToastOptions;
