import React from "react"
import { createRoot } from "react-dom/client"
import * as C from "./halo-dropzone.tsx"

globalThis.React = React

function Demo() {



  return <main><C.HaloDropzone/></main>
}

createRoot(document.getElementById("root")).render(<Demo />)
