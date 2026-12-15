import React from "react";
import Demo from "./box-carousel.tsx";
const photos = [
  new URL("./assets/0.jpg", import.meta.url).href,
  new URL("./assets/1.jpg", import.meta.url).href,
  new URL("./assets/2.jpg", import.meta.url).href,
  new URL("./assets/3.jpg", import.meta.url).href,
  new URL("./assets/4.jpg", import.meta.url).href,
  new URL("./assets/5.jpg", import.meta.url).href,
];
export default function Index() {
  const ref = React.useRef(null);
  const size = Math.min(innerWidth, innerHeight);
  return (
    <>
      <style>{`#root{padding:0;display:block;min-height:0}main{position:relative;width:100vw;height:100dvh;overflow:hidden;display:grid;place-items:center;background:#f4f2ec;color:#191a21;font-family:Arial,sans-serif;user-select:none}`}</style>
      <main>
        <Demo
          ref={ref}
          items={photos.map((src, i) => ({
            id: String(i),
            src,
            type: "image",
            alt: "山野 " + (i + 1),
          }))}
          width={size * 0.88}
          height={size * 0.56}
          enableDrag
        />
        {[-1, 1].map((dir) => (
          <button
            key={dir}
            aria-label={dir < 0 ? "上一张" : "下一张"}
            className="absolute rounded-full bg-black text-white size-10 text-xl cursor-pointer"
            style={{
              left: dir < 0 ? "4%" : undefined,
              right: dir > 0 ? "4%" : undefined,
            }}
            onClick={() => (dir < 0 ? ref.current.prev() : ref.current.next())}
          >
            {dir < 0 ? "←" : "→"}
          </button>
        ))}
      </main>
    </>
  );
}
