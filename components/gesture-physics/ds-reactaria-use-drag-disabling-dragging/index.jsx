import React from "react";
"use client";
import { useDrag } from "react-aria/useDrag";
function Draggable() {
  let { dragProps, isDragging } = useDrag({
    getItems() {
      return [{
        "text/plain": "hello world"
      }];
    },
    isDisabled: true
  });
  return <div {...dragProps} role="button" tabIndex={0} className={`draggable ${isDragging ? "dragging" : ""}`}>
      Drag me
    </div>;
}
export default function Example(){return (<Draggable />);}
