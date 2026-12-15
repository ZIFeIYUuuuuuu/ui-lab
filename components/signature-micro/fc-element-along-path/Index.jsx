import React from "react";
import Demo, { ElementAlongPathItem } from "./element-along-svg-path.tsx";
globalThis.React ??= React;
export default function Index() {
  return (
    <>
      <style>{`#root{padding:0;display:block;min-height:0}main{position:relative;width:100vw;height:100dvh;overflow:hidden;display:grid;place-items:center;background:#f4f2ec;color:#191a21;font-family:Arial,sans-serif;user-select:none}`}</style>
      <main>
        <Demo
          path="M20 80 C20 -50 300 210 300 80 S20 210 20 80 Z"
          viewBox="0 0 320 160"
          className="w-[320px] h-[160px]"
          showPath
          duration={6}
        >
          {[0, 33, 66].map((offset, j) => (
            <ElementAlongPathItem key={j} startOffset={offset}>
              <div
                className="rounded-full size-6"
                style={{ background: ["#ff5838", "#563be9", "#1a995d"][j] }}
              />
            </ElementAlongPathItem>
          ))}
        </Demo>
      </main>
    </>
  );
}
