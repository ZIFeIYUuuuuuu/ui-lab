import React from "react";
"use client";
import { Tree } from "../../_shared/react-aria-starter/Tree.jsx";
export default function Example(){return (<Tree
  aria-label="Search results"
  renderEmptyState={() => "No results found."}
>
  {[]}
</Tree>);}
