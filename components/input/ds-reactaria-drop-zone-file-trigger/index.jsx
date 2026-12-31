import React from "react";
"use client";
import { DropZone, Text } from "../../_shared/react-aria-starter/DropZone.jsx";
import { FileTrigger } from "react-aria-components";
import { Button } from "../../_shared/react-aria-starter/Button.jsx";
import { useState } from "react";
function Example() {
  let [content, setContent] = useState(null);
  async function handleFiles(files) {
    let file = files && [...files].find((f) => f.type.startsWith("image/"));
    if (file) {
      let url = URL.createObjectURL(file);
      setContent(<img src={url} alt={file.name} style={{ maxHeight: 100, maxWidth: "100%" }} />);
    }
  }
  return <DropZone
    getDropOperation={(types) => ["text/plain", "image/jpeg", "image/png", "image/gif"].some((t) => types.has(t)) ? "copy" : "cancel"}
    onDrop={async (event) => {
      let item = event.items.find((item2) => item2.kind === "text" && item2.types.has("text/plain") || item2.kind === "file" && item2.type.startsWith("image/"));
      if (item?.kind === "text") {
        let text = await item.getText("text/plain");
        setContent(text);
      } else if (item?.kind === "file") {
        let file = await item.getFile();
        let url = URL.createObjectURL(file);
        setContent(<img src={url} alt={item.name} style={{ maxHeight: 100, maxWidth: "100%" }} />);
      }
    }}
  >
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
        <Text slot="label">
          {content || "Drop files here, or click Browse"}
        </Text>

        <FileTrigger acceptedFileTypes={["image/*"]} onSelect={handleFiles}>
          <Button>Browse</Button>
        </FileTrigger>

      </div>
    </DropZone>;
}

export default Example;
