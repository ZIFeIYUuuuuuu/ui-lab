import React from "react";
import { Sandbox, SandboxHeader, SandboxContent } from "./index";

export default function Demo() {
  return (
    <Sandbox>
      <SandboxHeader title="JavaScript" state="input-available" />
      <SandboxContent>
        <pre className="border-t p-4">console.log(document.title)</pre>
      </SandboxContent>
    </Sandbox>
  );
}
