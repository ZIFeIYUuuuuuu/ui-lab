import React from "react";
import {createRoot} from "react-dom/client";
import C from "./components/ai-approval/index.tsx";
window.React=React;
function Demo(){
 const [value,set]=React.useState("");
 return <>
<C question="Allow access to the photo library?" options={[{id:'all',label:'All photos'},{id:'some',label:'Selected photos only'},{id:'none',label:'Deny',destructive:true}]}/>
{value && <output className="break-all">{value}</output>}
</>;
}
createRoot(document.getElementById("root")!).render(<Demo/>);
