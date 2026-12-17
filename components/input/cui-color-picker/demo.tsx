import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import * as C from "./color-picker";
import "./demo.css";

function Demo() {
  const [v, set] = useState("#7061ec");
  return (
    <div className="grid place-items-center [&>*]:max-w-full">
      <C.ColorPicker color={v} onChange={set} />
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<Demo />);
