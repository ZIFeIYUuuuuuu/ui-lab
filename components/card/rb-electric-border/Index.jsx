import { useState } from "react";
import ElectricBorder from "./ElectricBorder.jsx";

export default function Index() {
  const [step, setStep] = useState(0);
  return (
    <ElectricBorder color={["#7df9ff", "#ff85cc", "#b9ff78"][step % 3]}>
      <div className="grid h-32 w-64 place-content-center justify-items-center gap-3 rounded-3xl bg-slate-950">
        <strong className="text-2xl">Electric Border</strong>
        <button
          type="button"
          className="cursor-pointer rounded-full border border-white/25 px-4 py-2 text-sm hover:bg-white/10"
          onClick={() => setStep(step + 1)}
        >
          Change color
        </button>
      </div>
    </ElectricBorder>
  );
}
