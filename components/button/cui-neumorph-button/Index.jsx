import React from "react"
import * as C from "./neumorph-button.tsx"
import "./demo.css"


export default function Demo() {
  const [saved,setSaved] = React.useState(false)
  const toggle = () => setSaved(value => !value)
  return <C.default intent="primary" onClick={toggle}>{saved?'Saved':'Save changes'}</C.default>
}
