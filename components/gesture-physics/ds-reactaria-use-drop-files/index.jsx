"use client";
import React from "react";
import { useDrop } from "react-aria/useDrop";
function DropTarget() {
  let [file, setFile] = React.useState(null);
  let ref = React.useRef(null);
  let { dropProps, isDropTarget } = useDrop({
    ref,
    async onDrop(e) {
      let item = e.items.find((item2) => item2.kind === "file" && (item2.type === "image/jpeg" || item2.type === "image/png"));
      if (item) {
        setFile(URL.createObjectURL(await item.getFile()));
      }
    }
  });
  return <div {...dropProps} role="button" tabIndex={0} ref={ref} className={`droppable ${isDropTarget ? "target" : ""}`}>
      {file ? <img src={file} style={{ width: "100%", height: "100%", objectFit: "contain" }} /> : "Drop image here"}
    </div>;
}

export default DropTarget;
