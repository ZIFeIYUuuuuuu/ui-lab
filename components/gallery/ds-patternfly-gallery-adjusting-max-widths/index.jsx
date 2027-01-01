import React from "react";
import { Gallery } from "@patternfly/react-core/dist/esm/layouts/Gallery/Gallery.js";
import { GalleryItem } from "@patternfly/react-core/dist/esm/layouts/Gallery/GalleryItem.js";
export const GalleryAdjustingMaxWidths = () => <Gallery
  hasGutter
  maxWidths={{
    md: "280px",
    lg: "320px",
    "2xl": "400px"
  }}
>
    <GalleryItem>Gallery Item</GalleryItem>
    <GalleryItem>Gallery Item</GalleryItem>
    <GalleryItem>Gallery Item</GalleryItem>
    <GalleryItem>Gallery Item</GalleryItem>
    <GalleryItem>Gallery Item</GalleryItem>
    <GalleryItem>Gallery Item</GalleryItem>
    <GalleryItem>Gallery Item</GalleryItem>
    <GalleryItem>Gallery Item</GalleryItem>
  </Gallery>;

export default GalleryAdjustingMaxWidths;
