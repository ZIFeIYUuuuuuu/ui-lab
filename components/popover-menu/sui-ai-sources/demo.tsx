import React from "react";
import {createRoot} from "react-dom/client";
import C from "./components/ai-sources/index.tsx";
window.React=React;
function Demo(){
 const [value,set]=React.useState("");
 return <>
<C defaultOpen sources={['index.tsx','stage.css','component.json'].map((file,i)=>({id:file,title:file,url:location.origin+location.pathname.replace('demo.html',i?file:'components/ai-sources/index.tsx')}))}/>
{value && <output className="break-all">{value}</output>}
</>;
}
createRoot(document.getElementById("root")!).render(<Demo/>);
