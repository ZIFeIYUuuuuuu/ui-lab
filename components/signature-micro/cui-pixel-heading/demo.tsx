import React from "react"
import {mountReactDemo} from "../../_shared/mount-react.jsx"
import * as UI from "./pixel-heading-character"

window.React = React

function Demo(){

  return <UI.PixelHeading mode="wave" className="text-6xl font-bold">Pixel shift</UI.PixelHeading>
}
mountReactDemo(Demo)
