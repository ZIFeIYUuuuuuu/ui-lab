import React from "react"
import {mountReactDemo} from "../../_shared/mount-react.jsx"
import * as UI from "./grid-beam"

window.React = React

function Demo(){

  return <UI.GridBeam className="h-[280px] w-[560px] rounded-2xl bg-neutral-950" theme="dark"><div className="grid h-[280px] place-items-center text-4xl font-bold text-white">Lightfield</div></UI.GridBeam>
}
mountReactDemo(Demo)
