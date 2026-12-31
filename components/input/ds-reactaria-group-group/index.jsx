import React from "react";
"use client";
import { InputGroup } from "../../_shared/react-aria-starter/InputGroup.jsx";
import { Input } from "react-aria-components/Input";
export default function Example(){return (<InputGroup {...{ label: "Serial number" }}>
  <Input
  style={{ width: "3ch", boxSizing: "content-box" }}
  maxLength={3}
  aria-label="First 3 digits"
  placeholder="000"
/>
  –
  <Input
  style={{ width: "2ch", boxSizing: "content-box" }}
  maxLength={2}
  aria-label="Middle 2 digits"
  placeholder="00"
/>
  –
  <Input
  style={{ width: "4ch", boxSizing: "content-box" }}
  maxLength={4}
  aria-label="Last 4 digits"
  placeholder="0000"
/>
</InputGroup>);}
