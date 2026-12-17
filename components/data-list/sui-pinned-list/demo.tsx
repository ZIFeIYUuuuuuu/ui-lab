import C from "./index"
export default function Demo() {
  return <C items={["Design notes","Release checklist","Field research"].map((title,index)=>({title,id:title,pinned:index===0}))}/>
}
