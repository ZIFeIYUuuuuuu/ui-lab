import React from "react";
import { createRoot } from "react-dom/client";
import C from "./index.tsx";
Object.assign(window, { React });
function Demo() {
  return (<C className="w-[min(88vw,520px)]" title="Field notes" theme="dark" loop lines={[{type:"command",text:"echo 'Hello, world!'",id:"a"},{type:"output",text:"Hello, world!",id:"b"}]}/>);
}
createRoot(document.querySelector("main")!).render(<Demo />);
