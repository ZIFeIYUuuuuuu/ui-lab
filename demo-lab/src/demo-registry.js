import { lazy } from "react";

export const demos = Object.fromEntries(
  Object.entries(import.meta.glob("/knowledge/**/examples/*/Demo.jsx")).map(
    ([path, load]) => [path, lazy(load)],
  ),
);

