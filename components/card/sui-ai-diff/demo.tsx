import React from "react";
import {createRoot} from "react-dom/client";
import C from "./components/ai-diff/index.tsx";
window.React=React;
function Demo(){
 const [,set]=React.useState("");
 return <>
<C title="theme.css" lines={[{kind:'context',content:'.title {'},{kind:'removed',content:'  font-weight: 400;'},{kind:'added',content:'  font-weight: 600;'},{kind:'context',content:'}'}]} onAccept={()=>set('Accepted')} onReject={()=>set('Rejected')}/>

</>;
}
createRoot(document.getElementById("root")!).render(<Demo/>);
