import React from "react";
import { mountReactDemo } from "../../_shared/mount-react.jsx";
import { Safari } from "./safari.tsx";

globalThis.React = React;
function Demo() {
  return <Safari url="unsplash.com" imageSrc="./assets/safari.jpg" style={{width:'min(88vw, 130vh, 680px)'}}/>;
}

mountReactDemo(Demo);
