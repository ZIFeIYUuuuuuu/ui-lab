import React from "react"
import {mountReactDemo} from "../../_shared/mount-react.jsx"
import * as UI from "./collab-avatar"

window.React = React

function Demo(){

  return <div className="flex -space-x-2"><img className="size-14 rounded-full object-cover" src="./assets/photo.jpg" alt="Maya"/>{["Ada Li","Tom King","Eva Reed"].map((name,index)=><UI.CollabAvatar key={name} name={name} size={56} color={["#684ccc","#158470","#d77243"][index]}/>)}</div>
}
mountReactDemo(Demo)
