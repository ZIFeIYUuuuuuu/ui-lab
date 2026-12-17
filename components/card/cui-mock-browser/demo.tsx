import React from "react"
import {mountReactDemo} from "../../_shared/mount-react.jsx"
import * as UI from "./mock-browser-window"

window.React = React

function Demo(){

  return <UI.BrowserWindow className="w-[540px]" url="fieldnotes.studio"><img className="size-full object-cover" src="./assets/photo.jpg" alt="Misty hills"/></UI.BrowserWindow>
}
mountReactDemo(Demo)
