import React, {useState} from "react"
import {mountReactDemo} from "../../_shared/mount-react.jsx"
import { Context, ContextTrigger, ContextContent, ContextContentHeader } from "./context.tsx"
import "./style.css"
function Demo(){
 const [active,setActive]=useState(false)
 const toggle=()=>setActive(previous=>!previous)
 const [value,setValue]=useState("")
 return <main><Context usedTokens={4096} maxTokens={16384}><ContextTrigger/><ContextContent><ContextContentHeader/></ContextContent></Context></main>
}
mountReactDemo(Demo)
