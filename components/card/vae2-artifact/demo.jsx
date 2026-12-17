import React, {useState} from "react"
import {mountReactDemo} from "../../_shared/mount-react.jsx"
import { Artifact, ArtifactHeader, ArtifactTitle, ArtifactActions, ArtifactAction, ArtifactContent } from "./artifact.tsx"
import {Code} from "lucide-react"
import "./style.css"
function Demo(){
 const [active,setActive]=useState(false)
 const toggle=()=>setActive(previous=>!previous)
 const [value,setValue]=useState("")
 return <main><Artifact><ArtifactHeader><ArtifactTitle>notes.md</ArtifactTitle><ArtifactActions><ArtifactAction icon={Code} label="切换源码" onClick={toggle}/></ArtifactActions></ArtifactHeader><ArtifactContent>{active ? "## 阅读笔记" : <h2 className="text-xl font-semibold">阅读笔记</h2>}</ArtifactContent></Artifact></main>
}
mountReactDemo(Demo)
