import React from "react";
"use client";
import { Virtualizer, ListLayout } from "react-aria-components/Virtualizer";
import { ListBox, ListBoxItem } from "../../_shared/react-aria-starter/ListBox.jsx";
let items = [];
for (let i = 0; i < 5e3; i++) {
  items.push({ id: i, name: `Item ${i}` });
}
export default function Example(){return (<Virtualizer
  layout={ListLayout}
  {...{ rowSize: 32, gap: 4, padding: 4 }}
>

  <ListBox
  aria-label="Virtualized ListBox"
  selectionMode="multiple"
  items={items}
  style={{ display: "block", padding: 0 }}
>
    {(item) => <ListBoxItem style={{ height: "100%", minHeight: 0 }}>{item.name}</ListBoxItem>}
  </ListBox>
</Virtualizer>);}
