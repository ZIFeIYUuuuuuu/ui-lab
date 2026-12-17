import React from "react";
import { mountReactDemo } from "../../_shared/mount-react.jsx";
import { WarpBackground } from "./warp-background.tsx";

globalThis.React = React;
function Demo() {
  return <WarpBackground className="grid place-items-center w-[90vw] h-[80vh] p-0"><strong className="text-2xl">Warp Speed</strong></WarpBackground>;
}

mountReactDemo(Demo);
