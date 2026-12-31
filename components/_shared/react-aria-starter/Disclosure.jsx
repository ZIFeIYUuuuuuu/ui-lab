import React from "react";
"use client";
import { Button } from "react-aria-components/Button";
import {
  Disclosure as AriaDisclosure,
  DisclosurePanel as AriaDisclosurePanel
} from "react-aria-components/Disclosure";
import { Heading } from "./Content";
import { ChevronRight } from "lucide-react";
import "./Disclosure.css";
export function Disclosure(props) {
  return <AriaDisclosure {...props} />;
}
export function DisclosureHeader({ children, ...props }) {
  return <Heading {...props}>
      <Button slot="trigger" className="disclosure-button">
        <ChevronRight size={16} />
        <span>{children}</span>
      </Button>
    </Heading>;
}
export function DisclosurePanel(props) {
  return <AriaDisclosurePanel {...props}>
      <div>{props.children}</div>
    </AriaDisclosurePanel>;
}
