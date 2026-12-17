import React from "react";
import { mountReactDemo } from "../../_shared/mount-react.jsx";
import { ShineBorder } from "./shine-border.tsx";

globalThis.React = React;
function Demo() {
  return <section className="relative rounded-2xl bg-white px-16 py-14 text-xl font-semibold"><ShineBorder borderWidth={2} shineColor={['#7245ef','#ff6599','#ffab52']}/>Shine Border</section>;
}

mountReactDemo(Demo);
