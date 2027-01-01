import React from "react";
"use client";
import { ListBox, ListBoxItem } from "../../_shared/react-aria-starter/ListBox.jsx";
import { Button } from "../../_shared/react-aria-starter/Button.jsx";
import { useState } from "react";
function Example() {
  let [animals, setAnimals] = useState([
    { id: 1, name: "Aardvark" },
    { id: 2, name: "Kangaroo" },
    { id: 3, name: "Snake" }
  ]);
  let addItem = () => {
    setAnimals([
      ...animals,
      { id: animals.length + 1, name: "Lion" }
    ]);
  };
  return <div>

      <ListBox aria-label="Animals" items={animals}>
        {(item) => <ListBoxItem>{item.name}</ListBoxItem>}
      </ListBox>

      <Button onPress={addItem} style={{ marginTop: 8 }}>Add item</Button>
    </div>;
}

export default Example;
