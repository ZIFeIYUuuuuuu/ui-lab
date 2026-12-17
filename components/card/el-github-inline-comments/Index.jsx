import React from "react"
import Demo from "./github-inline-comments.tsx"
import "./style.css"

export default function Index() {
  return <main><Demo fileName="theme.css" diff={[{kind:"hunk",content:"@@ -1,3 +1,3 @@"},{kind:"context",old:1,new:1,content:":root {"},{kind:"del",old:2,new:null,content:"  --accent: blue;"},{kind:"add",old:null,new:2,content:"  --accent: #0891b2;"},{kind:"context",old:3,new:3,content:"}"}]} /></main>
}
