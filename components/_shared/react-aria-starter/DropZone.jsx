import React from "react";
"use client";
import { DropZone as RACDropZone, Text } from "react-aria-components/DropZone";
import "./DropZone.css";
export function DropZone(props) {
  return <RACDropZone {...props} />;
}
export { Text };
