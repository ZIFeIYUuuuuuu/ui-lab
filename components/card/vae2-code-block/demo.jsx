import React, {useState} from "react"
import {mountReactDemo} from "../../_shared/mount-react.jsx"
import { CodeBlock, CodeBlockHeader, CodeBlockFilename, CodeBlockCopyButton } from "./code-block.tsx"
import "./style.css"
function Demo(){
 const [active,setActive]=useState(false)
 const toggle=()=>setActive(previous=>!previous)
 const [value,setValue]=useState("")
 return <main><CodeBlock code="const page = location.pathname;" language="javascript"><CodeBlockHeader><CodeBlockFilename>page.js</CodeBlockFilename><CodeBlockCopyButton/></CodeBlockHeader></CodeBlock></main>
}
mountReactDemo(Demo)
