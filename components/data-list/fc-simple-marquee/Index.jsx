import React from "react";
import Demo from "./simple-marquee.tsx";
globalThis.React ??= React;
export default function Index() {
  return (
    <>
      <style>{`#root{padding:0;display:block;min-height:0}main{position:relative;width:100vw;height:100dvh;overflow:hidden;display:grid;place-items:center;background:#f4f2ec;color:#191a21;font-family:Arial,sans-serif;user-select:none}`}</style>
      <main>
        <div className="w-screen">
          {["left", "right"].map((direction, j) => (
            <Demo
              key={direction}
              direction={direction}
              baseVelocity={45}
              slowdownOnHover
              draggable
            >
              {(j
                ? ["Paris", "Kyoto", "Milan"]
                : ["Tokyo", "Berlin", "Seoul"]
              ).map((word) => (
                <b
                  key={word}
                  className="text-[21vmin] tracking-tighter whitespace-nowrap leading-tight"
                >
                  {word} <span className="text-orange-600">✳</span> 
                </b>
              ))}
            </Demo>
          ))}
        </div>
      </main>
    </>
  );
}
