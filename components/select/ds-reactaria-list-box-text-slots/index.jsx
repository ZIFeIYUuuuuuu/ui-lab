import React from "react";
"use client";
import { ListBox, ListBoxItem, Text } from "../../_shared/react-aria-starter/ListBox.jsx";
export default function Example(){return (<ListBox aria-label="Permissions" selectionMode="single">
  <ListBoxItem textValue="Read">

    <Text slot="label">Read</Text>
    <Text slot="description">Read only</Text>

  </ListBoxItem>
  <ListBoxItem textValue="Write">
    <Text slot="label">Write</Text>
    <Text slot="description">Read and write only</Text>
  </ListBoxItem>
  <ListBoxItem textValue="Admin">
    <Text slot="label">Admin</Text>
    <Text slot="description">Full access</Text>
  </ListBoxItem>
</ListBox>);}
