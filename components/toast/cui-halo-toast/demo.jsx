import React from "react"
import { createRoot } from "react-dom/client"
import * as C from "./halo-toast.tsx"

globalThis.React = React

function Demo() {



  return <main><><C.PolishedToaster position="bottom-center"/><button onClick={()=>C.showPolishedToast({title:"Changes saved",description:"All edits are up to date."})}>Save changes</button></></main>
}

createRoot(document.getElementById("root")).render(<Demo />)
