import React from "react";
import {createRoot} from "react-dom/client";
import C from "./components/ai-suggestions/index.tsx";
window.React=React;
function Demo(){
 const [value,set]=React.useState("");
 return <>
<C label="Try a prompt" suggestions={['Summarize this page','Translate to Spanish','Find key dates'].map(label=>({id:label,label}))} onSelect={s=>set(s.label)}/>
{value && <output className="break-all">{value}</output>}
</>;
}
createRoot(document.getElementById("root")!).render(<Demo/>);
