import C from "./index"
import {useState} from "react"
export default function Demo(){
const [active,setActive]=useState(false)
const toggle=()=>setActive(v=>!v)
return <C title={active?"Night signal":"Day signal"} subtitle="Tap to change the light pattern" showButton onButtonClick={toggle} gridPattern={Array.from({length:90},(_,i)=>Number((i+(active?2:0))%5<2))}/>
}
