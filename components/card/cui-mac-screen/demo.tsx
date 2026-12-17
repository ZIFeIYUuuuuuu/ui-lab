import React from "react"
import {mountReactDemo} from "../../_shared/mount-react.jsx"
import * as UI from "./mac-screen"

window.React = React

function Demo(){

  return <UI.MacScreen gifUrl="./assets/photo.jpg" alt="Forest"/>
}
mountReactDemo(Demo)
