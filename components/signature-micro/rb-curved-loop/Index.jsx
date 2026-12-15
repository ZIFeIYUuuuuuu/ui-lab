import { useState } from "react";
import CurvedLoop from "./CurvedLoop.jsx";

export default function Index() {
  const [run, setRun] = useState(0);
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div key={run} className="flex w-full items-center justify-center" style={{ height: "68dvh", overflow: "clip" }}>
        <CurvedLoop marqueeText="Stay curious" separator="✦" separatorColor="#a78bfa" fontSize={140} curveAmount={240} />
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
