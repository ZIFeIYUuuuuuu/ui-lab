import React from "react"
import {cn} from "../../_shared/cn.js"
export function Button({variant,size,asChild,...props}) {
  return <button {...props} className={cn("inline-flex items-center justify-center gap-2 rounded-lg p-2 text-sm disabled:opacity-50",variant==="ghost"?"hover:bg-black/10":variant==="outline"?"border":"bg-black text-white",props.className)}/>
}
