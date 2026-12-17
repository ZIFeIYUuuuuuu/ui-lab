import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import * as C from "./rolling-number";
import "./demo.css";

function Demo() {
  const [v, set] = useState(1842);
  return (
    <div className="grid place-items-center [&>*]:max-w-full">
      <button
        className="w-full text-center text-6xl font-semibold tracking-tight tabular-nums"
        onClick={() => set(v + 127)}
      >
        <C.RollingNumber value={v} />
      </button>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<Demo />);
