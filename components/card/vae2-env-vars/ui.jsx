import React from "react"
import * as UI from "radix-ui"
export const Badge = ({variant,...props})=><span data-badge="" {...props}/>
export const Button = ({variant,size,asChild,...props}) => {const Tag=asChild?UI.Slot.Root:"button"; return <Tag data-variant={variant} {...props}/>}
export const Switch = props=><UI.Switch.Root {...props}><UI.Switch.Thumb/></UI.Switch.Root>
