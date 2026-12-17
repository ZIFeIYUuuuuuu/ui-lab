import React from "react";
import {createRoot} from "react-dom/client";
import {AIBranch,AIBranchMessages,AIBranchSelector,AIBranchPrevious,AIBranchPage,AIBranchNext} from "./components/ai-branch/index.tsx";
window.React=React;
function Demo(){
 const [value,set]=React.useState("");
 return <>
<AIBranch><AIBranchMessages><p>01 · Alpine sunrise</p><p>02 · Lakeside picnic</p><p>03 · Sunset walk</p></AIBranchMessages><AIBranchSelector from="assistant"><AIBranchPrevious/><AIBranchPage/><AIBranchNext/></AIBranchSelector></AIBranch>
{value && <output className="break-all">{value}</output>}
</>;
}
createRoot(document.getElementById("root")!).render(<Demo/>);
