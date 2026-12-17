import React, {useState} from "react"
import {mountReactDemo} from "../../_shared/mount-react.jsx"
import { EnvironmentVariables, EnvironmentVariablesHeader, EnvironmentVariablesTitle, EnvironmentVariablesToggle, EnvironmentVariablesContent, EnvironmentVariable } from "./environment-variables.tsx"
import "./style.css"
function Demo(){
 const [active,setActive]=useState(false)
 const toggle=()=>setActive(previous=>!previous)
 const [value,setValue]=useState("")
 return <main><EnvironmentVariables><EnvironmentVariablesHeader><EnvironmentVariablesTitle>环境变量</EnvironmentVariablesTitle><EnvironmentVariablesToggle/></EnvironmentVariablesHeader><EnvironmentVariablesContent><EnvironmentVariable name="ORIGIN" value={location.origin}/></EnvironmentVariablesContent></EnvironmentVariables></main>
}
mountReactDemo(Demo)
