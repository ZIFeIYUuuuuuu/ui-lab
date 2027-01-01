import React from "react";
import { Gallery } from "@patternfly/react-core/dist/esm/layouts/Gallery/Gallery.js";
import { GalleryItem } from "@patternfly/react-core/dist/esm/layouts/Gallery/GalleryItem.js";
export const GalleryAlternativeComponents = () => <Gallery component="ul">
    <GalleryItem component="li">Gallery Item</GalleryItem>
    <GalleryItem component="li">Gallery Item</GalleryItem>
    <GalleryItem component="li">Gallery Item</GalleryItem>
    <GalleryItem component="li">Gallery Item</GalleryItem>
    <GalleryItem component="li">Gallery Item</GalleryItem>
  </Gallery>;

export default GalleryAlternativeComponents;
