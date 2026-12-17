import React from "react";
import {createRoot} from "react-dom/client";
import C from "./components/animated-stepper/index.tsx";
window.React=React;
function Demo(){
 const [value,set]=React.useState("");
 return <>
<C allowClickNavigation steps={['Details','Guests','Review'].map(label=>({label,content:<p>{label}</p>}))}/>
{value && <output className="break-all">{value}</output>}
</>;
}
createRoot(document.getElementById("root")!).render(<Demo/>);
