import React, { useRef, useState } from "react";
import ImageGallery from "react-image-gallery";
import "react-image-gallery/styles/image-gallery.css";
import "./styles.css";

export default function PlateGallery({ avoid = false }) {
  const ui = useRef(null),
    [index, setIndex] = useState(0),
    labels = ["封面", "目录", "人物"];
  const images = labels.map((s, i) => ({
    original: "/grace-hopper.jpg",
    thumbnail: "/grace-hopper.jpg",
    originalAlt: s,
    thumbnailAlt: s,
    description: s,
    thumbnailLabel: s,
    originalClass: "plate-crop-" + i,
  }));
  return (
    <section className="fn-lab stock-plate-gallery">
      <ImageGallery
        ref={ui}
        items={images}
        showPlayButton={false}
        showFullscreenButton={false}
        showIndex
        onSlide={setIndex}
        slideDuration={avoid ? 0 : 360}
        thumbnailPosition="bottom"
      />
      <output>
        索引 {index + 1} · {labels[index]}
      </output>
    </section>
  );
}
