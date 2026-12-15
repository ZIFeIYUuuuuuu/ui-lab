import React from "react";
import Demo from "./drag-elements.tsx";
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
      <style>{`#root{padding:0;display:block;min-height:0}main{position:relative;width:100vw;height:100dvh;overflow:hidden;display:grid;place-items:center;background:#f4f2ec;color:#191a21;font-family:Arial,sans-serif;user-select:none}.stickers>div:nth-child(1){left:18%;top:22%;rotate:-12deg}.stickers>div:nth-child(2){left:44%;top:40%;rotate:9deg}.stickers>div:nth-child(3){left:25%;top:57%;rotate:-6deg}`}</style>
      <main>
        <Demo className="stickers">
          {["Drag", "Move", "Play"].map((word, j) => (
            <b
              key={word}
              style={{ background: colors[j] }}
              className="block rounded-full px-[6vmin] text-[12vmin] tracking-tighter"
            >
              {word}
            </b>
          ))}
        </Demo>
      </main>
    </>
  );
}
