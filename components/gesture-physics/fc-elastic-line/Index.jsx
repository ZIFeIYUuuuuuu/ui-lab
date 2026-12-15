import React from "react";
import Demo from "./elastic-line.tsx";
export default function Index() {
  return (
    <>
      <style>{`#root{padding:0;display:block;min-height:0}main{position:relative;width:100vw;height:100dvh;overflow:hidden;display:grid;place-items:center;background:#f4f2ec;color:#191a21;font-family:Arial,sans-serif;user-select:none}`}</style>
      <main>
        <div className="w-[82vw] h-[80vh] text-indigo-600">
          <Demo strokeWidth={4} grabThreshold={18} releaseThreshold={80} />
        </div>
      </main>
    </>
  );
}
