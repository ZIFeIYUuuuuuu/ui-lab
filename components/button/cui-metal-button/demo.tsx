import React from "react"
import {mountReactDemo} from "../../_shared/mount-react.jsx"
import * as UI from "./metal-button"

window.React = React

function Demo(){
  const [active,setActive] = React.useState(false)
  const toggle = () => setActive(previous => !previous)
  return <UI.MetalButton onClick={toggle}>{active?"Saved":"Save project"}</UI.MetalButton>
}
mountReactDemo(Demo)
