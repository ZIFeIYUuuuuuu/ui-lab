import * as React from "react";
import { PlayFilled } from "@fluentui/react-icons/svg/play";
import { PauseFilled } from "@fluentui/react-icons/svg/pause";
import { useId } from "@fluentui/react-utilities";
import { Button, ToggleButton } from "@fluentui/react-button";
import { Toaster, useToastController, ToastTitle, Toast } from "@fluentui/react-toast";
export const PauseAndPlay = () => {
  const toasterId = useId("toaster");
  const toastId = useId("example");
  const [unmounted, setUnmounted] = React.useState(true);
  const [paused, setPaused] = React.useState(false);
  const { pauseToast, playToast, dispatchToast } = useToastController(toasterId);
  const notify = () => {
    dispatchToast(
      <Toast>
        <ToastTitle>This is a toast</ToastTitle>
      </Toast>,
      {
        toastId,
        intent: "success",
        onStatusChange: (e, { status }) => {
          setUnmounted(status === "unmounted");
          setPaused(false);
        }
      }
    );
    setUnmounted(false);
  };
  const toggle = () => {
    if (paused) {
      playToast(toastId);
      setPaused(false);
    } else {
      pauseToast(toastId);
      setPaused(true);
    }
  };
  return <>
      <Toaster toasterId={toasterId} />
      <Button disabledFocusable={!unmounted} onClick={notify}>
        Make toast
      </Button>
      <ToggleButton
    icon={paused ? <PlayFilled /> : <PauseFilled />}
    disabledFocusable={unmounted}
    onClick={toggle}
    checked={paused}
  >
        {paused ? "Play" : "Pause"} toast
      </ToggleButton>
    </>;
};

export default PauseAndPlay;
