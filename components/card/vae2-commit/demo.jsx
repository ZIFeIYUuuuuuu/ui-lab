import React, {useState} from "react"
import {mountReactDemo} from "../../_shared/mount-react.jsx"
import { Commit, CommitHeader, CommitHash, CommitMessage, CommitContent, CommitFiles, CommitFile, CommitFileIcon, CommitFilePath } from "./commit.tsx"
import "./style.css"
function Demo(){
 const [active,setActive]=useState(false)
 const toggle=()=>setActive(previous=>!previous)
 const [value,setValue]=useState("")
 return <main><Commit defaultOpen><CommitHeader><CommitHash>3f8282d</CommitHash><CommitMessage>AI Elements</CommitMessage></CommitHeader><CommitContent><CommitFiles><CommitFile><CommitFileIcon/><CommitFilePath>packages/elements/src/commit.tsx</CommitFilePath></CommitFile></CommitFiles></CommitContent></Commit></main>
}
mountReactDemo(Demo)
