import React from "react";
"use client";
import { Pressable, DialogTrigger } from "react-aria-components/Popover";
import { Popover } from "../../_shared/react-aria-starter/Popover.jsx";
export default function Example(){return (<DialogTrigger>

  <Pressable>
    <span role="button">Custom trigger</span>
  </Pressable>

  <Popover style={{ padding: 16 }}>
    This popover was triggered by a custom button.
  </Popover>
</DialogTrigger>);}
