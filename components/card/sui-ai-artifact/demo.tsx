import React from "react";
import {createRoot} from "react-dom/client";
import C from "./components/ai-artifact/index.tsx";
window.React=React;
function Demo(){
 const [value,set]=React.useState("");
 return <>
<C title="Weekend palette" preview={<div className="flex h-24 overflow-hidden rounded-xl">{['#193846','#639494','#e6d6af','#d47654'].map(c=><div key={c} style={{background:c,flex:1}}/>)}</div>} code={<code>['#193846', '#639494', '#e6d6af', '#d47654']</code>} copyText="['#193846', '#639494', '#e6d6af', '#d47654']"/>
{value && <output className="break-all">{value}</output>}
</>;
}
createRoot(document.getElementById("root")!).render(<Demo/>);
