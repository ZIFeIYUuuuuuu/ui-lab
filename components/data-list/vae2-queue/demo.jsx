import React, {useState} from "react"
import {mountReactDemo} from "../../_shared/mount-react.jsx"
import { Queue, QueueSection, QueueSectionTrigger, QueueSectionContent, QueueItem, QueueItemIndicator, QueueItemContent } from "./queue.tsx"
import "./style.css"
function Demo(){
 const [active,setActive]=useState(false)
 const toggle=()=>setActive(previous=>!previous)
 const [value,setValue]=useState("")
 return <main><Queue><QueueSection defaultOpen><QueueSectionTrigger>待处理 · 2</QueueSectionTrigger><QueueSectionContent>{["整理目录","生成索引"].map(label=><QueueItem key={label}><QueueItemIndicator/><QueueItemContent>{label}</QueueItemContent></QueueItem>)}</QueueSectionContent></QueueSection></Queue></main>
}
mountReactDemo(Demo)
