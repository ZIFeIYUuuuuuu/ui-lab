import React from "react";
import { createRoot } from "react-dom/client";
import C from "./index.tsx";
Object.assign(window, { React });
function Demo() {
  return (<C className="flex gap-3" items={["Orbit","Prism","Halo"].map((id,i)=>({id,theme:{hue:195+i*55,saturation:85,lightness:65},element:<article className="w-[min(28vw,156px)] rounded-2xl border border-white/15 bg-white/5 p-4"><small>0{i+1}</small><h2 className="mt-12 text-lg">{id}</h2></article>}))}/>);
}
createRoot(document.querySelector("main")!).render(<Demo />);
