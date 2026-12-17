import React from "react"
import { mountReactDemo } from "../../_shared/mount-react.jsx"
import { Tree } from "./file-tree.tsx"

function Demo() {
  return (
    <div className="h-60 w-72 rounded-xl border border-neutral-200 bg-white p-3"><Tree initialExpandedItems={["src","ui"]} initialSelectedId="button" elements={[{id:"src",name:"src",type:"folder",children:[{id:"ui",name:"components",type:"folder",children:[{id:"button",name:"button.tsx"},{id:"card",name:"card.tsx"}]},{id:"app",name:"app.tsx"}]},{id:"pkg",name:"package.json"}]} /></div>
  )
}

mountReactDemo(Demo)
