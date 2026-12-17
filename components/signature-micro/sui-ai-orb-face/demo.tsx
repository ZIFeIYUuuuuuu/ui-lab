import React from "react";
import {createRoot} from "react-dom/client";
import C from "./components/ai-orb-face/index.tsx";
window.React=React;
function Demo(){
 const [value,set]=React.useState("");
 return <>
<div className="flex justify-center"><C pose="idle" size={168}/></div>
{value && <output className="break-all">{value}</output>}
</>;
}
createRoot(document.getElementById("root")!).render(<Demo/>);
