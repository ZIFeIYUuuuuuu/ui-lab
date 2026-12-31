import React from "react";
"use client";
import { ListBox, ListBoxItem, Text } from "../../_shared/react-aria-starter/ListBox.jsx";
import { ToggleButtonGroup } from "../../_shared/react-aria-starter/ToggleButtonGroup.jsx";
import { ToggleButton } from "../../_shared/react-aria-starter/ToggleButton.jsx";
import { useState } from "react";
const items = [
  { id: 1, name: "Charizard", type: "Fire, Flying" },
  { id: 2, name: "Blastoise", type: "Water" },
  { id: 3, name: "Venusaur", type: "Grass, Poison" },
  { id: 4, name: "Pikachu", type: "Electric" }
];
export default function Example() {
  let [layout, setLayout] = useState("vertical");
  return <div>
      <ToggleButtonGroup
    aria-label="Layout"
    selectedKeys={[layout]}
    onSelectionChange={(keys) => setLayout([...keys][0])}
    disallowEmptySelection
    style={{ marginBottom: 8 }}
  >
        <ToggleButton id="vertical">Vertical</ToggleButton>
        <ToggleButton id="horizontal">Horizontal</ToggleButton>
      </ToggleButtonGroup>
      <ListBox
    items={items}
    selectionMode="multiple"
    dependencies={[layout]}
  >

        {(item) => <MyItem
    layout={layout}
    name={item.name}
    type={item.type}
  />}
      </ListBox>
    </div>;
}
function MyItem(props) {
  return <ListBoxItem
    style={{
      display: "flex",
      flexDirection: props.layout === "horizontal" ? "row" : "column",
      justifyContent: "space-between",
      alignItems: props.layout === "horizontal" ? "center" : "start"
    }}
  >
      <Text slot="label">{props.name}</Text>
      <Text slot="description">{props.type}</Text>
    </ListBoxItem>;
}
