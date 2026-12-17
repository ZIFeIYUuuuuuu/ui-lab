import React from "react"
import * as Kit from "./loader.tsx"

export default function Demo() {

  return <main><div className="flex items-center gap-8"><Kit.CircularLoader/><Kit.DotsLoader/><Kit.WaveLoader/><Kit.BarsLoader/></div></main>
}
