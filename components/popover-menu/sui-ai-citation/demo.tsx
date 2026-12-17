import React from "react";
import {createRoot} from "react-dom/client";
import C from "./components/ai-citation/index.tsx";
window.React=React;
function Demo(){
 const [value,set]=React.useState("");
 return <>
<p className="pt-16 text-center">Component source <C label="1" title="SmoothUI" description="Original citation component" url={location.origin+location.pathname.replace('demo.html','components/ai-citation/index.tsx')}/></p>
{value && <output className="break-all">{value}</output>}
</>;
}
createRoot(document.getElementById("root")!).render(<Demo/>);
