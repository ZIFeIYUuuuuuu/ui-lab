import React, {useState} from "react"
import {mountReactDemo} from "../../_shared/mount-react.jsx"
import { PackageInfo, PackageInfoHeader, PackageInfoName, PackageInfoVersion, PackageInfoContent, PackageInfoDescription } from "./package-info.tsx"
import "./style.css"
function Demo(){
 const [active,setActive]=useState(false)
 const toggle=()=>setActive(previous=>!previous)
 const [value,setValue]=useState("")
 return <main><PackageInfo name="react" newVersion={React.version}><PackageInfoHeader><PackageInfoName/><PackageInfoVersion/></PackageInfoHeader><PackageInfoContent><details><summary>软件包说明</summary><PackageInfoDescription>用于构建用户界面的 JavaScript 库。</PackageInfoDescription></details></PackageInfoContent></PackageInfo></main>
}
mountReactDemo(Demo)
