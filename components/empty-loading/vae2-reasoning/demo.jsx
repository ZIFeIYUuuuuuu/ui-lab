import React, {useState} from "react"
import {mountReactDemo} from "../../_shared/mount-react.jsx"
import { Reasoning, ReasoningTrigger, ReasoningContent } from "./reasoning.tsx"
import "./style.css"
function Demo(){
 const [active,setActive]=useState(false)
 const toggle=()=>setActive(previous=>!previous)
 const [value,setValue]=useState("")
 return <main><Reasoning defaultOpen><ReasoningTrigger>推理说明</ReasoningTrigger><ReasoningContent>按 **主题** 分组，再按日期排序。</ReasoningContent></Reasoning></main>
}
mountReactDemo(Demo)
