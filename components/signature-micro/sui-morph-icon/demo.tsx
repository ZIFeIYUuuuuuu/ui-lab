import React from "react";
import { createRoot } from "react-dom/client";
import C from "./index.tsx";
Object.assign(window, { React });
function Demo() {
  const [active,setActive] = React.useState(false);
  return (<button className="flex gap-6 rounded-2xl bg-white px-6 py-4 shadow-md" aria-pressed={active} onClick={()=>setActive(!active)}>{(["menu","play","search","check"] as const).map(v=><C key={v} variant={v} size={32} active={active}/>)}</button>);
}
createRoot(document.querySelector("main")!).render(<Demo />);
