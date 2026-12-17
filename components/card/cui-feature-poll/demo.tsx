import React from "react"
import {mountReactDemo} from "../../_shared/mount-react.jsx"
import * as UI from "./feature-poll"

window.React = React

function Demo(){

  return <UI.FeaturePoll.Root className="w-80"><UI.FeaturePoll.Title>What should we build next?</UI.FeaturePoll.Title><UI.FeaturePoll.Options>{["Offline mode","Shared folders","Version history"].map(label=><UI.FeaturePoll.Option key={label} value={label}><UI.FeaturePoll.Indicator/><UI.FeaturePoll.Label>{label}</UI.FeaturePoll.Label></UI.FeaturePoll.Option>)}</UI.FeaturePoll.Options></UI.FeaturePoll.Root>
}
mountReactDemo(Demo)
