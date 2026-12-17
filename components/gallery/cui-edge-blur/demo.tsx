import React from "react"
import {mountReactDemo} from "../../_shared/mount-react.jsx"
import * as UI from "./edge-blur"

window.React = React

function Demo(){

  return <div className="relative overflow-hidden rounded-2xl"><img className="w-[480px]" src="./assets/photo.jpg" alt="Alpine lake"/><UI.EdgeBlur height={115}/></div>
}
mountReactDemo(Demo)
