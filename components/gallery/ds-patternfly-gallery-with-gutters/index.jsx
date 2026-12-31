import React from "react";
import { Gallery } from "@patternfly/react-core/dist/esm/layouts/Gallery/Gallery.js";
import { GalleryItem } from "@patternfly/react-core/dist/esm/layouts/Gallery/GalleryItem.js";
export const GalleryWithGutters = () => <Gallery hasGutter>
    <GalleryItem>Gallery Item</GalleryItem>
    <GalleryItem>Gallery Item</GalleryItem>
    <GalleryItem>Gallery Item</GalleryItem>
    <GalleryItem>Gallery Item</GalleryItem>
    <GalleryItem>Gallery Item</GalleryItem>
    <GalleryItem>Gallery Item</GalleryItem>
  </Gallery>;

export default GalleryWithGutters;
