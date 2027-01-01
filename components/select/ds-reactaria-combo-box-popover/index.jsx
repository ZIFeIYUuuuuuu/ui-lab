import React from "react";
"use client";
import { ComboBox, ComboBoxItem } from "../../_shared/react-aria-starter/ComboBox.jsx";
export default function Example(){return (<ComboBox {...{ label: "Favorite Animal", placeholder: "Select an animal" }}>
  <ComboBoxItem id="red panda">Red Panda</ComboBoxItem>
  <ComboBoxItem id="cat">Cat</ComboBoxItem>
  <ComboBoxItem id="dog">Dog</ComboBoxItem>
  <ComboBoxItem id="aardvark">Aardvark</ComboBoxItem>
  <ComboBoxItem id="kangaroo">Kangaroo</ComboBoxItem>
  <ComboBoxItem id="snake">Snake</ComboBoxItem>
</ComboBox>);}
