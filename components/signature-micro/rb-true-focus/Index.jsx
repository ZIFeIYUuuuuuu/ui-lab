import { useState } from "react";
import TrueFocus from "./TrueFocus.jsx";

export default function Index() {
  const [step, setStep] = useState(0);
  return (
    <div className="grid justify-items-center gap-10">
      <TrueFocus manualMode={Boolean(step % 2)} />
      <button
        type="button"
        className="cursor-pointer rounded-full border border-white/25 px-4 py-2 text-sm hover:bg-white/10"
        onClick={() => setStep(step + 1)}
      >
        {step % 2 ? "Switch to auto" : "Switch to hover"}
      </button>
    </div>
  );
}
