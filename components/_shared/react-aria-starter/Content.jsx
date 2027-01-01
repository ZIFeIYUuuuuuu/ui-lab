import React from "react";
import { Heading as AriaHeading } from "react-aria-components/Heading";
import { Text as AriaText } from "react-aria-components/Text";
import "./Content.css";
export function Heading(props) {
  return <AriaHeading {...props} />;
}
export function Text(props) {
  return <AriaText {...props} />;
}
