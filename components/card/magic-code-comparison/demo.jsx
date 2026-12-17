import React from "react"
import { mountReactDemo } from "../../_shared/mount-react.jsx"
import { CodeComparison } from "./code-comparison.tsx"

function Demo() {
  return (
    <CodeComparison beforeCode="const total = price // [!code --]" afterCode="const total = price * qty // [!code ++]" language="ts" filename="cart.ts" lightTheme="github-light" darkTheme="github-dark" />
  )
}

mountReactDemo(Demo)
