import React from "react"
import * as Chat from "./chat-container.tsx"

export default function Demo() {

  return <main><Chat.ChatContainerRoot className="relative h-48" initial={false}>
      <Chat.ChatContainerContent className="gap-4">
        {["湖面倒影怎么拍？","选无风的早晨。","镜头怎么选？","先用广角保留前景。","需要三脚架吗？","长曝光时建议使用。","如何控制反光？","缓慢旋转偏振镜。"].map((line,index)=><p className={index%2?"self-start":"self-end rounded-xl bg-zinc-100 px-3 py-2"} key={line}>{line}</p>)}
      </Chat.ChatContainerContent>
      
    </Chat.ChatContainerRoot></main>
}
