import React from "react";
import {createRoot} from "react-dom/client";
import C from "./components/ai-loader/index.tsx";
window.React=React;
function Demo(){
 const [value,set]=React.useState("");
 return <>
<div className="grid justify-center gap-6">{(['dots','bar','grid'] as const).map(variant=><C key={variant} variant={variant} label="Thinking" showElapsed/>)}</div>
{value && <output className="break-all">{value}</output>}
</>;
}
createRoot(document.getElementById("root")!).render(<Demo/>);
