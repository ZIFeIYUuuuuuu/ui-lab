import React, {useState} from "react"
import {mountReactDemo} from "../../_shared/mount-react.jsx"
import { Message, MessageContent, MessageResponse, MessageActions, MessageAction } from "./message.tsx"
import {Code} from "lucide-react"
import "./style.css"
function Demo(){
 const [active,setActive]=useState(false)
 const toggle=()=>setActive(previous=>!previous)
 const [value,setValue]=useState("")
 return <main><Message from="user"><MessageContent>{active?"**问题**：如何整理项目？":<MessageResponse>**问题**：如何整理项目？</MessageResponse>}</MessageContent><MessageActions><MessageAction onClick={toggle} label="切换原文"><Code size={16}/></MessageAction></MessageActions></Message></main>
}
mountReactDemo(Demo)
