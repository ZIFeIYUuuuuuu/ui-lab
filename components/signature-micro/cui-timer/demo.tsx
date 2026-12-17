import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import * as C from "./timer";
import "./demo.css";

function Demo() {
  const [v, set] = useState(true);
  return (
    <div className="grid place-items-center [&>*]:max-w-full">
      <button onClick={() => set(!v)}>
        <C.Timer loading={v} />
      </button>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<Demo />);
