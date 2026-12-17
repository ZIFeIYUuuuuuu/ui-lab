import React from "react";
import { createRoot } from "react-dom/client";
import * as C from "./security-checkpoint";
import "./demo.css";

function Demo() {
  return (
    <div className="grid place-items-center [&>*]:max-w-full">
      <C.SecurityCheckpoint />
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<Demo />);
