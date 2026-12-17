import React from "react"
import {mountReactDemo} from "../../_shared/mount-react.jsx"
import * as UI from "./logo-carousel"

window.React = React

function Demo(){

  return <UI.LogoCarousel columnCount={3}/>
}
mountReactDemo(Demo)
