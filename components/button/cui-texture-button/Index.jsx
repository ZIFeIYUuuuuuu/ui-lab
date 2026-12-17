import React from "react"
import * as C from "./texture-button.tsx"
import "./demo.css"


export default function Demo() {
  const [saved,setSaved] = React.useState(false)
  const toggle = () => setSaved(value => !value)
  return <C.TextureButton onClick={toggle}>{saved?'Saved':'Save changes'}</C.TextureButton>
}
