import { useState } from "react";
import FuzzyText from "./FuzzyText.jsx";

export default function Index() {
  const [run, setRun] = useState(0);
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div key={run} className="flex w-full items-center justify-center" style={{ height: "68dvh", overflow: "clip" }}>
        <FuzzyText fontSize="24vw">404</FuzzyText>
      </div>
      <button
        type="button"
        className="relative z-10 cursor-pointer rounded-full border border-white/25 px-4 py-2 text-sm hover:bg-white/10"
        onClick={() => setRun(run + 1)}
      >
        Replay
      </button>
    </div>
  );
}
