import React from "react"
import {mountReactDemo} from "../../_shared/mount-react.jsx"
import * as UI from "./expandable-card"

window.React = React

function Demo(){

  return <UI.Expandable><UI.ExpandableCard collapsedSize={{width:320,height:204}}><UI.ExpandableTrigger><img src="./assets/photo.jpg" className="h-36 w-full object-cover" alt="Alpine ridge"/><strong className="block p-4">Alpine ridge · Trail notes ＋</strong></UI.ExpandableTrigger><UI.ExpandableContent><p className="px-4 pb-4">Follow the eastern ridge to the summit at sunrise.</p></UI.ExpandableContent></UI.ExpandableCard></UI.Expandable>
}
mountReactDemo(Demo)
