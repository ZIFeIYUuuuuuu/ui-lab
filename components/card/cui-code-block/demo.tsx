import React from "react"
import {mountReactDemo} from "../../_shared/mount-react.jsx"
import * as UI from "./code-block"

window.React = React

function Demo(){

  return <UI.CodeBlock className="w-[360px]" tabs={["pnpm","npm","yarn"].map(label=>({label,code:label+(label==="npm"?" install":" add")+" motion"}))}/>
}
mountReactDemo(Demo)
