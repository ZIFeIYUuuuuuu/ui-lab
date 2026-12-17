import React from "react";
import {createRoot} from "react-dom/client";
import C from "./components/ai-prompt-input/index.tsx";
window.React=React;
function Demo(){
 const [value,set]=React.useState("");
 return <>
<C placeholder="Write a prompt…" onSubmit={set}/>
{value && <output className="break-all">{value}</output>}
</>;
}
createRoot(document.getElementById("root")!).render(<Demo/>);
