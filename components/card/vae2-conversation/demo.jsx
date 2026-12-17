import React, {useState} from "react"
import {mountReactDemo} from "../../_shared/mount-react.jsx"
import { Conversation, ConversationContent, ConversationEmptyState, ConversationScrollButton } from "./conversation.tsx"
import "./style.css"
function Demo(){
 const [active,setActive]=useState(false)
 const toggle=()=>setActive(previous=>!previous)
 const [value,setValue]=useState("")
 return <main><Conversation className="h-44 rounded-xl border"><ConversationContent><ConversationEmptyState title="开始对话" description={active?"滚动内容时可返回底部。":"还没有消息"} /><button onClick={toggle}>{active?"收起":"使用说明"}</button></ConversationContent><ConversationScrollButton/></Conversation></main>
}
mountReactDemo(Demo)
