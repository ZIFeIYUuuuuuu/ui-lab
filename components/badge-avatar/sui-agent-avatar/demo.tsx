import React from "react";
import {createRoot} from "react-dom/client";
import C from "./components/agent-avatar/index.tsx";
window.React=React;
function Demo(){
 const [value,set]=React.useState("");
 return <>
<div className="flex items-center justify-center gap-5"><img className="size-16 rounded-full object-cover" src="./assets/face.jpg" alt="Host"/>{['Iris','Atlas','Nova'].map(seed=><C key={seed} seed={seed} size={64} animated/>)}</div>
{value && <output className="break-all">{value}</output>}
</>;
}
createRoot(document.getElementById("root")!).render(<Demo/>);
