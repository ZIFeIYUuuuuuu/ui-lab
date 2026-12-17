import React from "react"
import * as UI from "radix-ui"
import {Command as Menu} from "cmdk"
export const Command = Menu
export const CommandDialog = Menu.Dialog
export const CommandEmpty = Menu.Empty
export const CommandGroup = Menu.Group
export const CommandInput = Menu.Input
export const CommandItem = Menu.Item
export const CommandList = Menu.List
export const CommandSeparator = Menu.Separator
export const CommandShortcut = "span"
export const Dialog = UI.Dialog.Root
export const DialogContent = props=><UI.Dialog.Portal><UI.Dialog.Overlay className="fixed inset-0 bg-black/20"/><UI.Dialog.Content {...props}/></UI.Dialog.Portal>
export const DialogTitle = UI.Dialog.Title
export const DialogTrigger = UI.Dialog.Trigger
