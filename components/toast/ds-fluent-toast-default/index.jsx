import React from "react";
import { useId } from "@fluentui/react-utilities";
import { Link } from "@fluentui/react-link";
import { Button } from "@fluentui/react-button";
import { Toaster, useToastController, Toast, ToastTitle, ToastBody, ToastFooter } from "@fluentui/react-toast";
export const Default = () => {
  const toasterId = useId("toaster");
  const { dispatchToast } = useToastController(toasterId);
  const notify = () => dispatchToast(
    <Toast>
        <ToastTitle action={<Link>Undo</Link>}>Email sent</ToastTitle>
        <ToastBody subtitle="Subtitle">This is a toast body</ToastBody>
        <ToastFooter>
          <Link>Action</Link>
          <Link>Action</Link>
        </ToastFooter>
      </Toast>,
    { intent: "success" }
  );
  return <>
      <Toaster toasterId={toasterId} />
      <Button onClick={notify}>Make toast</Button>
    </>;
};

export default Default;
