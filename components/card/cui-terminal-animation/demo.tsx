import React from "react";
import { createRoot } from "react-dom/client";
import * as C from "./terminal-animation";
import "./demo.css";

function Demo() {
  return (
    <div className="grid grid-cols-1 [&>*]:w-full">
      <C.TerminalAnimationRoot
        tabs={C.defaultTerminalTabs}
        className="rounded-2xl bg-zinc-950 p-5 font-mono text-sm text-zinc-100 shadow-xl"
      >
        <C.TerminalAnimationTabList className="mb-5 flex justify-between gap-1">
          {C.defaultTerminalTabs.map(({ label }, index) => (
            <C.TerminalAnimationTabTrigger
              index={index}
              key={index}
              className="rounded-md px-2 py-1 data-[state=active]:bg-zinc-700"
            >
              {label}
            </C.TerminalAnimationTabTrigger>
          ))}
        </C.TerminalAnimationTabList>
        <C.TerminalAnimationWindow minHeight="250px" backgroundColor="#18181b">
          <C.TerminalAnimationContent>
            <C.TerminalAnimationCommandBar className="text-lime-300" />
            <C.TerminalAnimationOutput className="whitespace-pre-wrap" />
          </C.TerminalAnimationContent>
        </C.TerminalAnimationWindow>
      </C.TerminalAnimationRoot>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<Demo />);
