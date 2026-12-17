import React from "react"
import {mountReactDemo} from "../../_shared/mount-react.jsx"
import * as UI from "./cosmic-button"

window.React = React

function Demo(){
  const [active,setActive] = React.useState(false)
  const toggle = () => setActive(previous => !previous)
  return <UI.CosmicButton as="button" onClick={toggle}>{active?"Joined":"Join the waitlist"}</UI.CosmicButton>
}
mountReactDemo(Demo)
