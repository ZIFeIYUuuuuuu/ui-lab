import React from "react";
import {createRoot} from "react-dom/client";
import C from "./components/ai-reasoning/index.tsx";
window.React=React;
function Demo(){
 const [value,set]=React.useState("");
 return <>
<C duration={6} defaultOpen>Compare foreground and background colors, then check the contrast of the smaller labels.</C>
{value && <output className="break-all">{value}</output>}
</>;
}
createRoot(document.getElementById("root")!).render(<Demo/>);
