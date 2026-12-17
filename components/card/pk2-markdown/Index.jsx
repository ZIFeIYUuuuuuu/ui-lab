import React from "react"
import * as Kit from "./markdown.tsx"

export default function Demo() {

  return <main><Kit.Markdown>{"**湖畔摄影清单**\n\n- 广角镜头：拍下山脊和倒影\n- 偏振镜：控制水面反光\n- 三脚架：保持长曝光稳定"}</Kit.Markdown></main>
}
