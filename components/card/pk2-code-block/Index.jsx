import React from "react"
import * as Kit from "./code-block.tsx"

export default function Demo() {

  return <main><Kit.CodeBlock><Kit.CodeBlockCode language="javascript" code={"const hours = [6, 12, 18]\nconst evening = hours.at(-1)"}/></Kit.CodeBlock></main>
}
