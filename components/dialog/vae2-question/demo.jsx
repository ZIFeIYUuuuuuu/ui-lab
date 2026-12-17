import React, {useState} from "react"
import {mountReactDemo} from "../../_shared/mount-react.jsx"
import { Question, QuestionPrompt, QuestionOptions, QuestionOption, QuestionActions, QuestionSubmit } from "./question.tsx"
import "./style.css"
function Demo(){
 const [active,setActive]=useState(false)
 const toggle=()=>setActive(previous=>!previous)
 const [value,setValue]=useState("")
 return <main><Question onSubmit={({selectedValues})=>setValue(selectedValues.join())}><QuestionPrompt>希望使用哪种回答格式？</QuestionPrompt><QuestionOptions><QuestionOption value="列表">列表</QuestionOption><QuestionOption value="段落">段落</QuestionOption></QuestionOptions><QuestionActions><output>{value}</output><QuestionSubmit>确认</QuestionSubmit></QuestionActions></Question></main>
}
mountReactDemo(Demo)
