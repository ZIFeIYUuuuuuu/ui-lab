import React from "react";
import {createRoot} from "react-dom/client";
import C from "./components/ai-context-meter/index.tsx";
window.React=React;
function Demo(){
 const [value,set]=React.useState("");
 return <>
<div className="mx-auto w-56 pt-16"><C used={42160} limit={64000} breakdown={[{label:'Instructions',tokens:2160},{label:'Conversation',tokens:40000}]}/></div>
{value && <output className="break-all">{value}</output>}
</>;
}
createRoot(document.getElementById("root")!).render(<Demo/>);
