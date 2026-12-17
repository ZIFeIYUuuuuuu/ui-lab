import React, {useState} from "react"
import {mountReactDemo} from "../../_shared/mount-react.jsx"
import { Checkpoint, CheckpointIcon, CheckpointTrigger } from "./checkpoint.tsx"
import "./style.css"
function Demo(){
 const [active,setActive]=useState(false)
 const toggle=()=>setActive(previous=>!previous)
 const [value,setValue]=useState("")
 return <main><Checkpoint><CheckpointIcon/><CheckpointTrigger onClick={toggle} tooltip="切换标记">{active?"撤销标记":"标记当前版本"}</CheckpointTrigger></Checkpoint></main>
}
mountReactDemo(Demo)
