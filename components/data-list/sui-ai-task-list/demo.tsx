import React from "react";
import {createRoot} from "react-dom/client";
import C from "./components/ai-task-list/index.tsx";
window.React=React;
function Demo(){
 const [value,set]=React.useState("");
 return <>
<C label="Photo export" tasks={['Read originals','Adjust exposure','Export JPEGs'].map((label,i)=>({id:label,label,status:(['done','running','pending'] as const)[i]}))}/>
{value && <output className="break-all">{value}</output>}
</>;
}
createRoot(document.getElementById("root")!).render(<Demo/>);
