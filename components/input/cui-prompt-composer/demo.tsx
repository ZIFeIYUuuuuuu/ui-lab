import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import * as C from "./prompt-composer";
import "./demo.css";

function Demo() {
  const [v, set] = useState("");
  return (
    <div className="grid place-items-center [&>*]:max-w-full">
      <C.PromptComposer
        value={v}
        onChange={(e) => set(e.target.value)}
        onSend={() => navigator.clipboard.writeText(v)}
        placeholder="Write a prompt to copy…"
      />
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<Demo />);
