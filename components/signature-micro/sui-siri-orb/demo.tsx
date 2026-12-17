import C from "./index"
import {useState} from "react"
export default function Demo(){
const [active,setActive]=useState(false)
const toggle=()=>setActive(v=>!v)
return <button aria-label="Listen" aria-pressed={active} onClick={toggle}><C state={active?"listening":"idle"}/></button>
}
