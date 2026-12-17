import React from "react";
import { mountReactDemo } from "../../_shared/mount-react.jsx";
import { TypingAnimation } from "./typing-animation.tsx";

globalThis.React = React;
function Demo() {
  return <TypingAnimation words={['Hello, world.', 'Hello, Magic UI.']} loop className="text-4xl font-semibold"/>;
}

mountReactDemo(Demo);
