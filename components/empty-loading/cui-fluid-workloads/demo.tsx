import React from "react";
import { createRoot } from "react-dom/client";
import * as C from "./fluid-ai-workloads";
import "./demo.css";

function Demo() {
  return (
    <div className="grid place-items-center [&>*]:max-w-full">
      <C.FluidAIWorkloads />
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<Demo />);
