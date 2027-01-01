import React from "react";
"use client";
import { ListBox } from "../../_shared/react-aria-starter/ListBox.jsx";
export default function Example(){return (<ListBox
  aria-label="Search results"
  renderEmptyState={() => "No results found."}
>
  {[]}
</ListBox>);}
