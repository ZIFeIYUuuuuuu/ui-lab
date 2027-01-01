import React from "react";
"use client";
import { ListBox, ListBoxSection, ListBoxItem, Header } from "../../_shared/react-aria-starter/ListBox.jsx";
import { Collection } from "react-aria-components/Collection";
let animals = [
  { id: 1, species: "Aardvark" },
  { id: 2, species: "Kangaroo" },
  { id: 3, species: "Snake" }
];
let people = [
  { id: 4, name: "David" },
  { id: 5, name: "Mike" },
  { id: 6, name: "Jane" }
];
export default function Example(){return (<ListBox aria-label="Grouped items">
  <ListBoxSection>
    <Header>Animals</Header>

    <Collection items={animals}>
      {(item) => <ListBoxItem id={item.species}>{item.species}</ListBoxItem>}
    </Collection>

  </ListBoxSection>
  <ListBoxSection>
    <Header>People</Header>
    <Collection items={people}>
      {(item) => <ListBoxItem id={item.name}>{item.name}</ListBoxItem>}
    </Collection>
  </ListBoxSection>
</ListBox>);}
