import { useState } from "react";
import DecryptedText from "./DecryptedText.jsx";

export default function Index() {
  const [step, setStep] = useState(0);
  return (
    <div className="grid justify-items-center gap-10">
      <div className="font-mono text-4xl font-bold">
        <DecryptedText
          key={step}
          text="Access granted"
          animateOn="inViewHover"
          sequential
          scrambleColor="#67e8f9"
        />
      </div>
      <button
        type="button"
        className="cursor-pointer rounded-full border border-white/25 px-4 py-2 text-sm hover:bg-white/10"
        onClick={() => setStep(step + 1)}
      >
        Replay
      </button>
    </div>
  );
}
