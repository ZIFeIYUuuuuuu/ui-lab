import React from "react";
import {createRoot} from "react-dom/client";
import C from "./components/animated-file-upload/index.tsx";
window.React=React;
function Demo(){
 const [value,set]=React.useState("");
 return <>
<C multiple onFilesSelected={files=>set(files.map(f=>f.name).join(', '))}/>
{value && <output className="break-all">{value}</output>}
</>;
}
createRoot(document.getElementById("root")!).render(<Demo/>);
