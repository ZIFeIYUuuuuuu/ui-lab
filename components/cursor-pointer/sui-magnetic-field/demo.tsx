import React from "react";
import { createRoot } from "react-dom/client";
import C from "./index.tsx";
Object.assign(window, { React });
function Demo() {
  return (<C className="flex gap-3" items={["✳","◒","✦","◍","✺"].map((id,i)=>({id,element:<div className="grid size-[min(14vw,82px)] place-items-center rounded-2xl text-3xl text-white shadow-md" style={{background:["#26252d","#f66c42","#6754de","#218b78","#34334a"][i]}}>{id}</div>}))}/>);
}
createRoot(document.querySelector("main")!).render(<Demo />);
