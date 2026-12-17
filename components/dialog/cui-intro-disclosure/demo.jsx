import React, { useState } from "react";
import { mountReactDemo } from "../../_shared/mount-react.jsx";
import "../../_shared/tailwind-stage.css";
import * as C from "./intro-disclosure.tsx";
window.React = React;
const photos = [
  new URL("./assets/1470071459604-3b5ec3a7fe05.jpg", import.meta.url).href,
  new URL("./assets/1500530855697-b586d89ba3ee.jpg", import.meta.url).href,
  new URL("./assets/1501854140801-50d01698950b.jpg", import.meta.url).href,
];
function Demo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="pill" onClick={() => setOpen(true)}>
        Explore collections
      </button>
      <C.IntroDisclosure
        forceVariant="desktop"
        featureId="photo-tour"
        open={open}
        setOpen={setOpen}
        showProgressBar
        steps={photos.map((src, i) => ({
          title: ["Discover", "Collect", "Revisit"][i],
          short_description: [
            "Browse landscapes",
            "Build an album",
            "View favorites",
          ][i],
          full_description: [
            "Explore the latest photographs from the field.",
            "Group your favorite places in one collection.",
            "Open a saved album to see your selections.",
          ][i],
          media: { type: "image", src, alt: "Landscape" },
        }))}
      />
    </>
  );
}
mountReactDemo(Demo);
