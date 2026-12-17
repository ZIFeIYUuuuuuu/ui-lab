import React from "react"
import {mountReactDemo} from "../../_shared/mount-react.jsx"
import * as UI from "./copy-button"

window.React = React

function Demo(){

  return <div className="flex items-center gap-4 rounded-xl bg-white p-3 shadow"><code>pnpm add motion</code><UI.CopyButton value="pnpm add motion"/></div>
}
mountReactDemo(Demo)
