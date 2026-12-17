import React from "react"
import {mountReactDemo} from "../../_shared/mount-react.jsx"
import * as UI from "./organic-card"

window.React = React

function Demo(){

  return <UI.OrganicCard href="#forest" className="w-80"><UI.OrganicCardBody><UI.OrganicCardImage src="./assets/photo.jpg" alt="Forest"/><UI.OrganicCardTitle>Under the canopy</UI.OrganicCardTitle></UI.OrganicCardBody><UI.OrganicCardBand/><UI.OrganicCardFooter><UI.OrganicCardFooterLabel>Read field notes</UI.OrganicCardFooterLabel><UI.OrganicCardFooterIcon/></UI.OrganicCardFooter></UI.OrganicCard>
}
mountReactDemo(Demo)
