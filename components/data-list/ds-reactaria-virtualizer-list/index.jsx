import React from "react";
"use client";
import { Virtualizer, ListLayout } from "react-aria-components/Virtualizer";
import { ListBox, ListBoxItem } from "../../_shared/react-aria-starter/ListBox.jsx";
let lorem = "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Proin sit amet tristique risus. In sit amet suscipit lorem. Orci varius natoque penatibus et magnis dis parturient montes, nascetur ridiculus mus. In condimentum imperdiet metus non condimentum. Duis eu velit et quam accumsan tempus at id velit. Duis elementum elementum purus, id tempus mauris posuere a. Nunc vestibulum sapien pellentesque lectus commodo ornare.".split(" ");
let items = [];
for (let i = 0; i < 5e3; i++) {
  let words = Math.max(2, Math.floor(Math.random() * 25));
  let name = lorem.slice(0, words).join(" ");
  items.push({ id: i, name });
}
export default function Example(){return (<Virtualizer
  layout={ListLayout}
  {...{ estimatedRowSize: 75, gap: 4, padding: 4 }}
>

  <ListBox
  aria-label="Virtualized ListBox"
  selectionMode="multiple"
  items={items}
  style={{ display: "block", padding: 0 }}
>
    {(item) => <ListBoxItem>{item.name}</ListBoxItem>}
  </ListBox>
</Virtualizer>);}
