import React from "react";
import Demo, { StackingCardItem } from "./stacking-cards.tsx";
globalThis.React ??= React;
const photos = [
  new URL("./assets/0.jpg", import.meta.url).href,
  new URL("./assets/1.jpg", import.meta.url).href,
  new URL("./assets/2.jpg", import.meta.url).href,
  new URL("./assets/3.jpg", import.meta.url).href,
];
export default function Index() {
  const ref = React.useRef(null);
  return (
    <>
      <style>{`#root{padding:0;display:block;min-height:0}main{position:relative;width:100vw;height:100dvh;overflow:hidden;display:grid;place-items:center;background:#f4f2ec;color:#191a21;font-family:Arial,sans-serif;user-select:none}main{display:block;overflow-y:auto;scrollbar-width:none}`}</style>
      <main ref={ref}>
        <Demo
          totalCards={photos.length}
          scrollOptions={{ container: ref }}
          className="pb-[22vh]"
        >
          {photos.map((src, j) => (
            <StackingCardItem
              key={src}
              index={j}
              className="h-[78vh] w-[85vw] mx-auto"
            >
              <img
                className="size-full object-cover rounded-2xl"
                src={src}
                alt="山野"
              />
              <b className="absolute top-4 left-5 text-white text-3xl">
                0{j + 1}
              </b>
            </StackingCardItem>
          ))}
        </Demo>
      </main>
    </>
  );
}
