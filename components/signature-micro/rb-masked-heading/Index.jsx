import { useState } from "react";
import MaskedHeading from "./MaskedHeading.jsx";

export default function Index() {
  const [run, setRun] = useState(0);
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div key={run} className="flex w-full items-center justify-center" style={{ height: "68dvh", overflow: "clip" }}>
        <MaskedHeading text="Aurora" textScale={0.24} weight={900} src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='900' height='400'%3E%3CradialGradient id='a' cx='35%25' cy='65%25' r='65%25'%3E%3Cstop stop-color='%235afbd9'/%3E%3Cstop offset='.6' stop-color='%236465fa'/%3E%3Cstop offset='1' stop-color='%23ff97ec'/%3E%3C/radialGradient%3E%3Crect width='900' height='400' fill='url(%23a)'/%3E%3C/svg%3E" />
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
