import * as React from "react";
import { useId } from "@fluentui/react-utilities";
import { Button } from "@fluentui/react-button";
import { Toaster, useToastController, ToastTitle, Toast } from "@fluentui/react-toast";
export const UpdateToast = () => {
  const toastId = useId("toast");
  const toasterId = useId("toaster");
  const [unmounted, setUnmounted] = React.useState(true);
  const { dispatchToast, updateToast } = useToastController(toasterId);
  const notify = () => {
    dispatchToast(
      <Toast>
        <ToastTitle>This toast never closes</ToastTitle>
      </Toast>,
      {
        toastId,
        intent: "warning",
        timeout: -1,
        onStatusChange: (e, { status }) => setUnmounted(status === "unmounted")
      }
    );
    setUnmounted(false);
  };
  const update = () => updateToast({
    content: <Toast>
          <ToastTitle>This toast will close soon</ToastTitle>
        </Toast>,
    intent: "success",
    toastId,
    timeout: 2e3
  });
  return <>
      <Toaster toasterId={toasterId} />
      <Button onClick={unmounted ? notify : update}>{unmounted ? "Make toast" : "Update toast"}</Button>
    </>;
};

export default UpdateToast;
