import React from "react";
import { Sources, SourcesTrigger, SourcesContent, Source } from "./index";

export default function Demo() {
  return (
    <Sources defaultOpen>
      <SourcesTrigger count={2} />
      <SourcesContent>
        <Source href="./index.tsx" title="Sources · React" />
        <Source href="./demo.tsx" title="Usage example" />
      </SourcesContent>
    </Sources>
  );
}
