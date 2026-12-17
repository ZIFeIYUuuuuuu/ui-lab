import React from "react"
import {cn} from "../../_shared/cn.js"
export function Button({variant,size,asChild,...props}) {
  return <button {...props} className={cn("inline-flex items-center justify-center gap-2 rounded-lg p-2 text-sm disabled:opacity-50",variant==="ghost"?"hover:bg-black/10":variant==="outline"?"border":"bg-black text-white",props.className)}/>
}
import * as Range from "@radix-ui/react-slider"
export function Slider(props){
  return <Range.Root {...props} className={cn("relative flex h-4 w-full items-center",props.className)}><Range.Track className="relative h-1 grow bg-white/40"><Range.Range className="absolute h-full bg-white"/></Range.Track><Range.Thumb className="block size-3 rounded-full bg-white"/></Range.Root>
}
