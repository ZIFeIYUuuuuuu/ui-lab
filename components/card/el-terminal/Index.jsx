import React from "react"
import Demo from "./terminal.tsx"
import "./style.css"

export default function Index() {
  return <main><Demo command="pnpm create vite" steps={[{text:"Scaffolding project…"},{text:"Installing dependencies…"},{text:"Ready",bold:true}]} /></main>
}
