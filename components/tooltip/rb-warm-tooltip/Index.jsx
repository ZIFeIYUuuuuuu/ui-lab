import { Copy, Clipboard } from 'lucide-react'
import WarmTooltip, { WarmTooltipGroup } from './WarmTooltip.jsx'

export default function Index() {
  return (
    <WarmTooltipGroup>
      <div className="flex gap-2">
        <WarmTooltip content="Copy" shortcut="⌘C"><button className="rounded-lg bg-zinc-800 p-3" aria-label="Copy"><Copy size={20} /></button></WarmTooltip>
        <WarmTooltip content="Paste" shortcut="⌘V"><button className="rounded-lg bg-zinc-800 p-3" aria-label="Paste"><Clipboard size={20} /></button></WarmTooltip>
      </div>
    </WarmTooltipGroup>
  )
}
