import React from "react"
import {mountReactDemo} from "../../_shared/mount-react.jsx"
import {ThemeProvider} from "next-themes"
window.React = React
const UI = await import("./gradient-button-group")

function Demo(){

  return <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}><UI.GradientButtonGroup/></ThemeProvider>
}
mountReactDemo(Demo)
