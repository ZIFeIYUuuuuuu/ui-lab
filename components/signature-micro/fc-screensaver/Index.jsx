import React from "react";
import Demo from "./screensaver.tsx";
export default function Index() {
  const ref = React.useRef(null);
  return (
    <>
      <style>{`#root{padding:0;display:block;min-height:0}main{position:relative;width:100vw;height:100dvh;overflow:hidden;display:grid;place-items:center;background:#f4f2ec;color:#191a21;font-family:Arial,sans-serif;user-select:none}main{background:#181920}`}</style>
      <main ref={ref}>
        <Demo containerRef={ref} speed={2} startPosition={{ x: 20, y: 30 }}>
          <b className="block text-[13vmin] leading-tight tracking-tighter italic rounded-full bg-lime-300 px-[5vmin]">
            Bounce
          </b>
        </Demo>
      </main>
    </>
  );
}
