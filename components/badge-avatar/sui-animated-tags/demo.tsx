import React from "react";
import {createRoot} from "react-dom/client";
import C from "./components/animated-tags/index.tsx";
window.React=React;
function Demo(){
 const [value,set]=React.useState("");
 return <>
<C initialTags={['Portrait','Travel','Nature','Film','Street','Studio']} onChange={tags=>set(tags.join(' · '))}/>
{value && <output className="break-all">{value}</output>}
</>;
}
createRoot(document.getElementById("root")!).render(<Demo/>);
