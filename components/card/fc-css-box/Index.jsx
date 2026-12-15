import React from "react";
import Demo from "./css-box.tsx";
globalThis.React ??= React;
const colors = [
  "#ff714a",
  "#b2a0ff",
  "#b5ec6a",
  "#ffca56",
  "#7edbe6",
  "#fc9ecb",
];
export default function Index() {
  const ref = React.useRef(null);
  const size = Math.min(innerWidth, innerHeight);
  React.useEffect(() => ref.current.rotateTo(-22, 32), []);
  return (
    <>
      <style>{`#root{padding:0;display:block;min-height:0}main{position:relative;width:100vw;height:100dvh;overflow:hidden;display:grid;place-items:center;background:#f4f2ec;color:#191a21;font-family:Arial,sans-serif;user-select:none}`}</style>
      <main>
        <Demo
          ref={ref}
          width={size * 0.45}
          height={size * 0.45}
          depth={size * 0.45}
          faces={Object.fromEntries(
            ["front", "right", "top", "back", "left", "bottom"].map(
              (face, j) => [
                face,
                <div
                  className="grid place-items-center size-full font-black text-[19vmin]"
                  style={{ background: colors[j] }}
                >
                  {j + 1}
                </div>,
              ],
            ),
          )}
        />
      </main>
    </>
  );
}
