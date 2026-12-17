import React from "react";
import {
  Snippet,
  SnippetAddon,
  SnippetInput,
  SnippetCopyButton,
} from "./index";

export default function Demo() {
  return (
    <Snippet code="pnpm add ai">
      <SnippetAddon>$</SnippetAddon>
      <SnippetInput />
      <SnippetCopyButton />
    </Snippet>
  );
}
