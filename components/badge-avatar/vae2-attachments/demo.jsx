import React, {useState} from "react"
import {mountReactDemo} from "../../_shared/mount-react.jsx"
import { Attachments, Attachment, AttachmentPreview, AttachmentInfo, AttachmentRemove } from "./attachments.tsx"
import "./style.css"
function Demo(){
 const [active,setActive]=useState(false)
 const toggle=()=>setActive(previous=>!previous)
 const [value,setValue]=useState("")
 return <main>{active ? <button onClick={toggle}>重新附加页面</button> : <Attachments variant="inline"><Attachment data={{type:"file",id:"page",url:location.href,filename:"demo.html",mediaType:"text/html"}} onRemove={toggle}><AttachmentPreview/><AttachmentInfo/><AttachmentRemove/></Attachment></Attachments>}</main>
}
mountReactDemo(Demo)
