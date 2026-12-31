import React from "react";
"use client";
import {
  Dialog as RACDialog,
  DialogTrigger as RACDialogTrigger,
  Heading
} from "react-aria-components/Dialog";
import "./Dialog.css";
export function Dialog(props) {
  return <RACDialog {...props} />;
}
export function DialogTrigger(props) {
  return <RACDialogTrigger {...props} />;
}
export { Heading };
