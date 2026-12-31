import React from "react";
"use client";
import { Disclosure, DisclosureHeader, DisclosurePanel } from "../../_shared/react-aria-starter/Disclosure.jsx";
import { Button } from "../../_shared/react-aria-starter/Button.jsx";
import { Settings } from "lucide-react";
export default function Example(){return (<Disclosure style={{ width: 200 }}>
  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>

    <DisclosureHeader style={{ flex: 1 }}>Files</DisclosureHeader>
    <Button aria-label="Settings"><Settings /></Button>

  </div>
  <DisclosurePanel>Files content</DisclosurePanel>
</Disclosure>);}
