import React from "react"
import * as UI from "radix-ui"
export const Button = ({variant,size,asChild,...props}) => {const Tag=asChild?UI.Slot.Root:"button"; return <Tag data-variant={variant} {...props}/>}
export const Textarea = "textarea"
