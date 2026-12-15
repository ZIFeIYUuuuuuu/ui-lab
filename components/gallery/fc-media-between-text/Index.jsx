import React from "react";
import Demo from "./media-between-text.tsx";
globalThis.React ??= React;
const photos = [new URL("./assets/0.jpg", import.meta.url).href];
export default function Index() {
  return (
    <>
      <style>{`#root{padding:0;display:block;min-height:0}main{position:relative;width:100vw;height:100dvh;overflow:hidden;display:grid;place-items:center;background:#f4f2ec;color:#191a21;font-family:Arial,sans-serif;user-select:none}.window img{width:23vw;max-width:none}`}</style>
      <main>
        <Demo
          firstText="Wild"
          secondText="Life"
          className="items-center text-[16vw] tracking-tighter font-bold"
          mediaContainerClassName="window h-[13vw] overflow-hidden rounded-full"
          mediaType="image"
          mediaUrl={photos[0]}
          animationVariants={{
            initial: { width: 0 },
            animate: { width: "23vw", transition: { duration: 0.4 } },
          }}
        />
      </main>
    </>
  );
}
