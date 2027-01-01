import React from "react";
"use client";
import {
  UNSTABLE_ToastRegion as ToastRegion,
  UNSTABLE_Toast as Toast,
  UNSTABLE_ToastQueue as ToastQueue,
  UNSTABLE_ToastContent as ToastContent,
  Text
} from "react-aria-components/Toast";
import { Button } from "./Button";
import { X } from "lucide-react";
import "./Toast.css";
import { flushSync } from "react-dom";
export const queue = new ToastQueue({
  // Wrap state updates in a CSS view transition.
  wrapUpdate(fn) {
    if ("startViewTransition" in document) {
      document.startViewTransition(() => {
        flushSync(fn);
      });
    } else {
      fn();
    }
  }
});
export function MyToastRegion() {
  return (
    // The ToastRegion should be rendered at the root of your app.
    <ToastRegion queue={queue}>
      {({ toast }) => <MyToast toast={toast} style={{ viewTransitionName: toast.key }}>
          <ToastContent>
            <Text slot="title">{toast.content.title}</Text>
            {toast.content.description && <Text slot="description">{toast.content.description}</Text>}
          </ToastContent>
          <Button slot="close" aria-label="Close" variant="quiet">
            <X size={16} />
          </Button>
        </MyToast>}
    </ToastRegion>
  );
}
export function MyToast(props) {
  return <Toast {...props} />;
}
