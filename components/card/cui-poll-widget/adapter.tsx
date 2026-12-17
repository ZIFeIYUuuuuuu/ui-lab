import React from "react"
import {cn} from "../../_shared/cn.js"
export function Button({variant,size,asChild,...props}) {
  return <button {...props} className={cn("inline-flex items-center justify-center gap-2 rounded-lg p-2 text-sm disabled:opacity-50",variant==="ghost"?"hover:bg-black/10":variant==="outline"?"border":"bg-black text-white",props.className)}/>
}
export {Root as Dialog, Close as DialogClose, Content as DialogContent, Description as DialogDescription, Title as DialogTitle, Trigger as DialogTrigger} from "@radix-ui/react-dialog"
export {Root as Popover, Content as PopoverContent, Trigger as PopoverTrigger} from "@radix-ui/react-popover"
export const DialogFooter="footer", DialogHeader="header", PopoverDescription="p", PopoverHeader="header", PopoverTitle="h3"
