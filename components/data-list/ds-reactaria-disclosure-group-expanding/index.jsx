import React from "react";
"use client";
import { DisclosureGroup } from "../../_shared/react-aria-starter/DisclosureGroup.jsx";
import { Disclosure, DisclosureHeader, DisclosurePanel } from "../../_shared/react-aria-starter/Disclosure.jsx";
import { useState } from "react";
function Example() {
  let [expandedKeys, setExpandedKeys] = useState(/* @__PURE__ */ new Set(["system"]));
  return <DisclosureGroup
    expandedKeys={expandedKeys}
    onExpandedChange={setExpandedKeys}
  >

      <Disclosure id="settings">
        <DisclosureHeader>Settings</DisclosureHeader>
        <DisclosurePanel>Application settings content</DisclosurePanel>
      </Disclosure>
      <Disclosure id="preferences">
        <DisclosureHeader>Preferences</DisclosureHeader>
        <DisclosurePanel>User preferences content</DisclosurePanel>
      </Disclosure>
      <Disclosure id="advanced">
        <DisclosureHeader>Advanced</DisclosureHeader>
        <DisclosurePanel>Advanced configuration options</DisclosurePanel>
      </Disclosure>
    </DisclosureGroup>;
}

export default Example;
