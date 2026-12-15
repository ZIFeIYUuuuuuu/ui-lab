import React from "react";
import Demo from "./animated-gradient-with-svg.tsx";
export default function Index() {
  return (
    <>
      <style>{`#root{padding:0;display:block;min-height:0}main{position:relative;width:100vw;height:100dvh;overflow:hidden;display:grid;place-items:center;background:#f4f2ec;color:#191a21;font-family:Arial,sans-serif;user-select:none}@keyframes background-gradient{0%, 100%{transform:translate(0, 0)}20%{transform:translate(calc(100% * var(--tx-1, 1)), calc(100% * var(--ty-1, 1)))}40%{transform:translate(calc(100% * var(--tx-2, -1)), calc(100% * var(--ty-2, 1)))}60%{transform:translate(calc(100% * var(--tx-3, 1)), calc(100% * var(--ty-3, -1)))}80%{transform:translate(calc(100% * var(--tx-4, -1)), calc(100% * var(--ty-4, -1)))}}main{background:#6552df}`}</style>
      <main>
        <Demo
          colors={["#ff68a2", "#ffa445", "#9c82ff", "#45e4e7", "#ff7f66"]}
          speed={7}
        />
      </main>
    </>
  );
}
