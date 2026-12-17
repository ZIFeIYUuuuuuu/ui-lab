import React from "react";
import { mountReactDemo } from "../../_shared/mount-react.jsx";
import "../../_shared/tailwind-stage.css";
import * as C from "./family-drawer.tsx";
window.React = React;
function Demo() {
  return (
    <C.FamilyDrawerRoot>
      <C.FamilyDrawerTrigger>Album details</C.FamilyDrawerTrigger>
      <C.FamilyDrawerPortal>
        <C.FamilyDrawerOverlay />
        <C.FamilyDrawerContent className="bg-white">
          <C.FamilyDrawerAnimatedWrapper>
            <div className="mx-auto mb-5 h-1 w-10 rounded bg-zinc-200" />
            <C.FamilyDrawerTitle className="text-xl font-semibold">
              Northern light
            </C.FamilyDrawerTitle>
            <C.FamilyDrawerDescription className="my-3 text-zinc-500">
              14 photographs · Iceland
            </C.FamilyDrawerDescription>
            <C.FamilyDrawerClose className="pill">Done</C.FamilyDrawerClose>
          </C.FamilyDrawerAnimatedWrapper>
        </C.FamilyDrawerContent>
      </C.FamilyDrawerPortal>
    </C.FamilyDrawerRoot>
  );
}
mountReactDemo(Demo);
