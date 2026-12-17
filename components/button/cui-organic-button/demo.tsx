import React from "react"
import {mountReactDemo} from "../../_shared/mount-react.jsx"
import * as UI from "./organic-button"

window.React = React

function Demo(){

  const [saved, setSaved] = React.useState(false)
  return <UI.OrganicButton href="#collection" label={saved ? "Saved" : "Save collection"} onClick={event => {
    event.preventDefault()
    setSaved(previous => !previous)
  }}/>
}
mountReactDemo(Demo)
