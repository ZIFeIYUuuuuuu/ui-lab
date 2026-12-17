import React, {useState} from "react"
import {mountReactDemo} from "../../_shared/mount-react.jsx"
import { ModelSelector, ModelSelectorTrigger, ModelSelectorContent, ModelSelectorInput, ModelSelectorList, ModelSelectorItem } from "./model-selector.tsx"
import "./style.css"
function Demo(){
 const [active,setActive]=useState(false)
 const toggle=()=>setActive(previous=>!previous)
 const [value,setValue]=useState("")
 return <main><ModelSelector open={active} onOpenChange={setActive}><ModelSelectorTrigger>{value||"选择模型"} ▾</ModelSelectorTrigger><ModelSelectorContent><ModelSelectorInput placeholder="搜索模型"/><ModelSelectorList>{["GPT-4o","Claude Sonnet"].map(name=><ModelSelectorItem key={name} onSelect={()=>{setValue(name);toggle()}}>{name}</ModelSelectorItem>)}</ModelSelectorList></ModelSelectorContent></ModelSelector></main>
}
mountReactDemo(Demo)
