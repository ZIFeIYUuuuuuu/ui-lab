import React, {useState} from "react"
import {mountReactDemo} from "../../_shared/mount-react.jsx"
import { OpenIn, OpenInTrigger, OpenInContent, OpenInChatGPT, OpenInClaude } from "./open-in-chat.tsx"
import "./style.css"
function Demo(){
 const [active,setActive]=useState(false)
 const toggle=()=>setActive(previous=>!previous)
 const [value,setValue]=useState("")
 return <main><OpenIn query="如何整理项目？"><OpenInTrigger/><OpenInContent><OpenInChatGPT/><OpenInClaude/></OpenInContent></OpenIn></main>
}
mountReactDemo(Demo)
