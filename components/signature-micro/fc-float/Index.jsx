import React from "react";
import Demo from "./float.tsx";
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
      <style>{`#root{padding:0;display:block;min-height:0}main{position:relative;width:100vw;height:100dvh;overflow:hidden;display:grid;place-items:center;background:#f4f2ec;color:#191a21;font-family:Arial,sans-serif;user-select:none}`}</style>
      <main>
        <div className="flex">
          {["Soft", "Air"].map((word, j) => (
            <Demo key={word} timeOffset={j * 3} speed={1.2}>
              <b
                className="block rounded-full px-[6vmin] text-[15vmin] tracking-tighter"
                style={{ background: colors[j + 1] }}
              >
                {word}
              </b>
            </Demo>
          ))}
        </div>
      </main>
    </>
  );
}
