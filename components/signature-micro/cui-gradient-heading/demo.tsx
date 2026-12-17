import React from "react"
import {mountReactDemo} from "../../_shared/mount-react.jsx"
import * as UI from "./gradient-heading"

window.React = React

function Demo(){

  return <UI.GradientHeading size="xxl" weight="black" className="from-indigo-700 to-fuchsia-400">Afterglow</UI.GradientHeading>
}
mountReactDemo(Demo)
