import React from "react";
import {createRoot} from "react-dom/client";
import C from "./components/ai-tool-call/index.tsx";
window.React=React;
function Demo(){
 const [value,set]=React.useState("");
 return <>
<C name="read_file" status="pending" summary="Inspect the component source" args={<code>components/ai-tool-call/index.tsx</code>} defaultOpen/>
{value && <output className="break-all">{value}</output>}
</>;
}
createRoot(document.getElementById("root")!).render(<Demo/>);
