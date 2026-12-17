import React, {useState} from "react"
import {mountReactDemo} from "../../_shared/mount-react.jsx"
import { FileTree, FileTreeFolder, FileTreeFile } from "./file-tree.tsx"
import "./style.css"
function Demo(){
 const [active,setActive]=useState(false)
 const toggle=()=>setActive(previous=>!previous)
 const [value,setValue]=useState("")
 return <main><FileTree defaultExpanded={new Set(["src"])}><FileTreeFolder path="src" name="src"><FileTreeFile path="src/agent.tsx" name="agent.tsx"/><FileTreeFile path="src/message.tsx" name="message.tsx"/></FileTreeFolder></FileTree></main>
}
mountReactDemo(Demo)
