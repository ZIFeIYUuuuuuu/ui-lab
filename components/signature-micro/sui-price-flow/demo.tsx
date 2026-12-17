import C from "./index"
import {useState} from "react"
export default function Demo(){
const [active,setActive]=useState(false)
const toggle=()=>setActive(v=>!v)
return <button className="grid justify-items-center gap-3" onClick={toggle}><C className="text-6xl font-semibold tracking-tight" value={active?89:12}/><span>{active?"Annual":"Monthly"}</span></button>
}
