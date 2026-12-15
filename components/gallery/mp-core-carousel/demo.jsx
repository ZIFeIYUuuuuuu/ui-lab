import React from "react";
import { mountReactDemo } from "../../_shared/mount-react.jsx";
import "../../_shared/tailwind-stage.css";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNavigation,
} from "./carousel.tsx";
const photos = [
  new URL("./assets/1464822759023-fed622ff2c3b.jpg", import.meta.url).href,
  new URL("./assets/1470252649378-9c29740c9fa8.jpg", import.meta.url).href,
  new URL("./assets/1470770841072-f978cf4d019e.jpg", import.meta.url).href,
];
window.React = React;
function Demo() {
  return (
    <Carousel className="w-[min(86vw,580px)] overflow-hidden rounded-2xl">
      <CarouselContent>
        {photos.map((src) => (
          <CarouselItem key={src}>
            <img
              draggable={false}
              className="h-[min(74vh,350px)] w-full object-cover"
              src={src}
              alt="Mountain landscape"
            />
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselNavigation
        alwaysShow
        className="left-0 w-full"
        classNameButton="text-black dark:bg-white"
      />
    </Carousel>
  );
}
mountReactDemo(Demo);
