import React from "react";
"use client";
import { ListBox, ListBoxItem, Text } from "../../_shared/react-aria-starter/ListBox.jsx";
let planets = [
  {
    id: 1,
    title: "Mercury",
    description: "A year lasts 88 days"
  },
  {
    id: 2,
    title: "Venus",
    description: "Spins backwards!"
  },
  {
    id: 3,
    title: "Earth",
    description: "Only planet with life"
  },
  {
    id: 4,
    title: "Mars",
    description: "Has the tallest volcano"
  },
  {
    id: 5,
    title: "Jupiter",
    description: "Can fit 1,300 Earths"
  },
  {
    id: 6,
    title: "Saturn",
    description: "Rings made of ice"
  },
  {
    id: 7,
    title: "Uranus",
    description: "Rolls on its side"
  },
  {
    id: 8,
    title: "Neptune",
    description: "Fastest winds in space"
  }
];
export default function Example(){return (<ListBox
  aria-label="Planets"
  {...{ layout: "grid" }}
  items={planets}
  selectionMode="multiple"
>
  {(item) => <ListBoxItem textValue={item.title}>
      <Text slot="label">{item.title}</Text>
      <Text slot="description">{item.description}</Text>
    </ListBoxItem>}
</ListBox>);}
