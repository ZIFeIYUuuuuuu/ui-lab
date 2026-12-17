import React from "react";
import { mountReactDemo } from "../../_shared/mount-react.jsx";
import { Terminal, AnimatedSpan, TypingAnimation } from "./terminal.tsx";

globalThis.React = React;
function Demo() {
  return <Terminal className="h-48 w-[min(86vw,440px)] bg-zinc-950 text-white"><TypingAnimation>$ npm run build</TypingAnimation><AnimatedSpan className="text-emerald-400">✓ Compiled successfully</AnimatedSpan><AnimatedSpan className="text-zinc-400">Output: dist/</AnimatedSpan></Terminal>;
}

mountReactDemo(Demo);
