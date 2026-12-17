import React, {useState} from "react"
import {mountReactDemo} from "../../_shared/mount-react.jsx"
import { Agent, AgentHeader, AgentContent, AgentInstructions, AgentOutput } from "./agent.tsx"
import "./style.css"
function Demo(){
 const [active,setActive]=useState(false)
 const toggle=()=>setActive(previous=>!previous)
 const [value,setValue]=useState("")
 return <main><Agent><AgentHeader name="文档整理助手" model="Agent"/><AgentContent><AgentInstructions>按主题归类文档，保留原始引用。</AgentInstructions><details><summary>输出结构</summary><AgentOutput schema={'{"topics": ["string"]}'}/></details></AgentContent></Agent></main>
}
mountReactDemo(Demo)
