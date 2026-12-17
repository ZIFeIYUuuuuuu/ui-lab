import React from "react"
import * as Kit from "./steps.tsx"

export default function Demo() {

  return <main><Kit.Steps><Kit.StepsTrigger>拍摄准备</Kit.StepsTrigger><Kit.StepsContent><Kit.StepsItem>查看天气与风速</Kit.StepsItem><Kit.StepsItem>规划湖岸步行路线</Kit.StepsItem></Kit.StepsContent></Kit.Steps></main>
}
