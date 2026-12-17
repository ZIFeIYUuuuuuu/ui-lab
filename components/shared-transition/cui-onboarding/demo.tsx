import React from "react"
import {mountReactDemo} from "../../_shared/mount-react.jsx"
import * as UI from "./onboarding"

window.React = React

function Demo(){
  const [active,setActive] = React.useState(false)
  const toggle = () => setActive(previous => !previous)
  return <UI.Onboarding totalSteps={2} onComplete={toggle} className="w-80 rounded-2xl bg-white p-6 shadow"><UI.Onboarding.StepIndicator/><UI.Onboarding.Step step={1}>Welcome to Fieldnotes</UI.Onboarding.Step><UI.Onboarding.Step step={2}>{active?"All set!":"Start your first notebook"}</UI.Onboarding.Step><UI.Onboarding.Navigation/></UI.Onboarding>
}
mountReactDemo(Demo)
