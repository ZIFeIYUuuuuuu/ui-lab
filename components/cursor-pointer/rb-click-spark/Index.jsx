import { useState } from "react";
import ClickSpark from "./ClickSpark.jsx";

export default function Index() {
  const [step, setStep] = useState(0);
  return (
    <div
      className="fixed inset-0 cursor-crosshair"
      onClick={() => setStep(step + 1)}
    >
      <ClickSpark>
        <div className="grid h-full select-none place-content-center justify-items-center gap-2">
          <strong className="text-4xl">Click anywhere</strong>
          <output className="font-mono text-cyan-300">Clicks · {step}</output>
        </div>
      </ClickSpark>
    </div>
  );
}
