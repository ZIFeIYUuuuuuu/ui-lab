import React from "react";
import Demo, { MatterBody } from "./cursor-attractor-and-gravity.tsx";
globalThis.React ??= React;
import decomp from "poly-decomp";
// Upstream Matter integration loads this CommonJS module at runtime.
globalThis.require ??= (id) => {
  if (id === "poly-decomp") return decomp;
  throw new Error(id);
};
const colors = [
  "#ff714a",
  "#b2a0ff",
  "#b5ec6a",
  "#ffca56",
  "#7edbe6",
  "#fc9ecb",
];
export default function Index() {
  return (
    <>
      <style>{`#root{padding:0;display:block;min-height:0}main{position:relative;width:100vw;height:100dvh;overflow:hidden;display:grid;place-items:center;background:#f4f2ec;color:#191a21;font-family:Arial,sans-serif;user-select:none}main{background:#181920}`}</style>
      <main>
        <Demo addTopWall cursorStrength={0.003} cursorFieldRadius={600}>
          {Array.from({ length: 18 }, (_, j) => (
            <MatterBody
              key={j}
              x={13 + (j % 6) * 15 + "%"}
              y={13 + Math.floor(j / 6) * 19 + "%"}
              bodyType="circle"
            >
              <div
                className="rounded-full size-[15vmin]"
                style={{ background: colors[j % 6] }}
              />
            </MatterBody>
          ))}
        </Demo>
      </main>
    </>
  );
}
