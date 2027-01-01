import React from "react";
import { useId } from "@fluentui/react-utilities";
import { Link } from "@fluentui/react-link";
import { Button } from "@fluentui/react-button";
import { Toaster, useToastController, ToastTitle, ToastTrigger, Toast } from "@fluentui/react-toast";
export const DismissToastWithAction = () => {
  const toasterId = useId("toaster");
  const { dispatchToast } = useToastController(toasterId);
  const notify = () => dispatchToast(
    <Toast>
        <ToastTitle
      action={<ToastTrigger>
              <Link>Dismiss</Link>
            </ToastTrigger>}
    >
          Dismiss me
        </ToastTitle>
      </Toast>,
    { intent: "success" }
  );
  return <>
      <Toaster toasterId={toasterId} />
      <Button onClick={notify}>Make toast</Button>
    </>;
};

export default DismissToastWithAction;
