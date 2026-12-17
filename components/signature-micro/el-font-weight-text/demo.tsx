import { Children, cloneElement, isValidElement } from "react";
import { FontWeightText as useFontWeightText } from "./font-weight-text";

function stripStyledJsxMarker(node) {
  if (!isValidElement(node)) return node;
  if (node.type === "style") return cloneElement(node, { jsx: undefined });
  return cloneElement(node, {}, Children.map(node.props.children, stripStyledJsxMarker));
}

export default function Demo() {
  return stripStyledJsxMarker(useFontWeightText({ fontSize: 78, text: "Pulse" }));
}
