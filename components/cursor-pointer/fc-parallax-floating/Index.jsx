import React from "react";
import Demo, { FloatingElement } from "./parallax-floating.tsx";
globalThis.React ??= React;
const photos = [
  new URL("./assets/0.jpg", import.meta.url).href,
  new URL("./assets/1.jpg", import.meta.url).href,
  new URL("./assets/2.jpg", import.meta.url).href,
  new URL("./assets/3.jpg", import.meta.url).href,
  new URL("./assets/4.jpg", import.meta.url).href,
];
export default function Index() {
  return (
    <>
      <style>{`#root{padding:0;display:block;min-height:0}main{position:relative;width:100vw;height:100dvh;overflow:hidden;display:grid;place-items:center;background:#f4f2ec;color:#191a21;font-family:Arial,sans-serif;user-select:none}.layer0{left:8%;top:12%}.layer1{left:63%;top:9%}.layer2{left:74%;top:57%}.layer3{left:17%;top:59%}.layer4{left:42%;top:31%}`}</style>
      <main>
        <Demo sensitivity={0.6}>
          {photos.map((src, j) => (
            <FloatingElement
              key={src}
              depth={0.4 + j * 0.28}
              className={"layer" + j}
            >
              <img
                src={src}
                alt="山野"
                className="w-[23vw] h-[30vh] rounded-lg object-cover shadow-xl"
              />
            </FloatingElement>
          ))}
        </Demo>
      </main>
    </>
  );
}
