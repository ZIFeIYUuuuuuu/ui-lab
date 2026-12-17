import React, {useState} from "react"
import {mountReactDemo} from "../../_shared/mount-react.jsx"
import { PromptInput, PromptInputBody, PromptInputTextarea, PromptInputFooter, PromptInputSubmit } from "./prompt-input.tsx"
import "./style.css"
function Demo(){
 const [active,setActive]=useState(false)
 const toggle=()=>setActive(previous=>!previous)
 const [value,setValue]=useState("")
 return <main><><PromptInput onSubmit={({text})=>setValue(text)}><PromptInputBody><PromptInputTextarea placeholder="输入提示词…"/></PromptInputBody><PromptInputFooter><PromptInputSubmit/></PromptInputFooter></PromptInput><output>{value}</output></></main>
}
mountReactDemo(Demo)
