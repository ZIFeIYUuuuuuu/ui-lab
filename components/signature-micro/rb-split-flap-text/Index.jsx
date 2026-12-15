import { useState } from "react";
import SplitFlapText from "./SplitFlapText.jsx";

export default function Index() {
  const [step, setStep] = useState(0);
  return (
    <div className="grid justify-items-center gap-10">
      <SplitFlapText
        text={["TOKYO", "LONDON", "BERLIN"][step % 3]}
        padTo={6}
        loop={false}
        align="center"
      />
      <button
        type="button"
        className="cursor-pointer rounded-full border border-white/25 px-4 py-2 text-sm hover:bg-white/10"
        onClick={() => setStep(step + 1)}
      >
        Next city
      </button>
    </div>
  );
}
