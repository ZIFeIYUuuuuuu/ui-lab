import React from "react"
import * as Kit from "./chain-of-thought.tsx"

export default function Demo() {

  return <main><Kit.ChainOfThought>{["确定拍摄地点","比较日落时间"].map((label,index)=><Kit.ChainOfThoughtStep key={label} defaultOpen={!index}><Kit.ChainOfThoughtTrigger>{label}</Kit.ChainOfThoughtTrigger><Kit.ChainOfThoughtContent>{index?"查看黄金时段":"优先选择朝西的湖岸。"}</Kit.ChainOfThoughtContent></Kit.ChainOfThoughtStep>)}</Kit.ChainOfThought></main>
}
