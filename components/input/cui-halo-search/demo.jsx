import React from "react"
import { createRoot } from "react-dom/client"
import * as C from "./halo-search.tsx"

globalThis.React = React

function Demo() {

  const [query, setQuery] = React.useState("")

  return <main><C.HaloSearchInput value={query} onChange={event=>setQuery(event.target.value)} onClear={()=>setQuery("")}/></main>
}

createRoot(document.getElementById("root")).render(<Demo />)
