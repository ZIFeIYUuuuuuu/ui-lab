import React from "react";
import { mountReactDemo } from "../../_shared/mount-react.jsx";
import "../../_shared/tailwind-stage.css";
import {
  MorphingDialog,
  MorphingDialogClose,
  MorphingDialogContainer,
  MorphingDialogContent,
  MorphingDialogDescription,
  MorphingDialogImage,
  MorphingDialogTitle,
  MorphingDialogTrigger,
} from "./morphing-dialog.tsx";
const photos = [
  new URL("./assets/1470770841072-f978cf4d019e.jpg", import.meta.url).href,
];
window.React = React;
function Demo() {
  return (
    <MorphingDialog>
      <MorphingDialogTrigger className="overflow-hidden rounded-2xl bg-white text-left shadow-sm">
        <MorphingDialogImage
          src={photos[0]}
          alt="Alpine lake"
          className="h-40 w-64 object-cover"
        />
        <MorphingDialogTitle className="p-4 font-medium">
          Alpine stillness
        </MorphingDialogTitle>
      </MorphingDialogTrigger>
      <MorphingDialogContainer>
        <MorphingDialogContent className="relative w-[min(88vw,560px)] rounded-2xl bg-white">
          <MorphingDialogImage
            src={photos[0]}
            alt="Alpine lake"
            className="h-[min(58vh,300px)] w-full object-cover"
          />
          <MorphingDialogTitle className="px-5 pt-3 font-medium">
            Alpine stillness
          </MorphingDialogTitle>
          <MorphingDialogDescription className="px-5 pb-4 text-sm text-zinc-500">
            First light on the water.
          </MorphingDialogDescription>
          <MorphingDialogClose className="rounded-full bg-white p-1" />
        </MorphingDialogContent>
      </MorphingDialogContainer>
    </MorphingDialog>
  );
}
mountReactDemo(Demo);
