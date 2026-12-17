import React from "react";
import { createRoot } from "react-dom/client";
import C from "./index.tsx";
Object.assign(window, { React });
function Demo() {
  return (<C starCount={1129} stargazers={[]} showAvatars={false}/>);
}
createRoot(document.querySelector("main")!).render(<Demo />);
