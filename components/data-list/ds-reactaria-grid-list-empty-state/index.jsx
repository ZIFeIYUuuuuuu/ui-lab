import React from "react";
"use client";
import { GridList } from "../../_shared/react-aria-starter/GridList.jsx";
export default function Example(){return (<GridList
  aria-label="Search results"
  renderEmptyState={() => "No results found."}
>
  {[]}
</GridList>);}
