import React from "react";
"use client";
import { ComboBox, ComboBoxItem } from "../../_shared/react-aria-starter/ComboBox.jsx";
import { ListBoxSection, Header } from "../../_shared/react-aria-starter/ListBox.jsx";
import { Collection } from "react-aria-components/Collection";
function Example() {
  let options = [
    { name: "Fruit", children: [
      { name: "Apple" },
      { name: "Banana" },
      { name: "Orange" },
      { name: "Honeydew" },
      { name: "Grapes" },
      { name: "Watermelon" },
      { name: "Cantaloupe" },
      { name: "Pear" }
    ] },
    { name: "Vegetable", children: [
      { name: "Cabbage" },
      { name: "Broccoli" },
      { name: "Carrots" },
      { name: "Lettuce" },
      { name: "Spinach" },
      { name: "Bok Choy" },
      { name: "Cauliflower" },
      { name: "Potatoes" }
    ] }
  ];
  return <ComboBox
    label="Preferred fruit or vegetable"
    placeholder="Select an option"
    defaultItems={options}
  >
      {(section) => <ListBoxSection id={section.name}>
          <Header>{section.name}</Header>
          <Collection items={section.children}>
            {(item) => <ComboBoxItem id={item.name}>{item.name}</ComboBoxItem>}
          </Collection>
        </ListBoxSection>}
    </ComboBox>;
}

export default Example;
