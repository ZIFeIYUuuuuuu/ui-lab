import React from "react";
import { PhotoProvider, PhotoView } from "react-photo-view";
import "react-photo-view/dist/react-photo-view.css";
import "./styles.css";

export default function PortraitLightbox({ avoid = false }) {
  return (
    <PhotoProvider
      speed={() => (avoid ? 0 : 300)}
      photoClosable
      maskClosable
      overlayRender={() => (
        <span
          style={{ position: "fixed", bottom: 20, left: 20, color: "white" }}
        >
          人物资料 · Grace Hopper
        </span>
      )}
    >
      <PhotoView src="/grace-hopper.jpg">
        <button
          className="fn-paper portrait-card"
          data-studio-id={avoid ? "portrait-open-instant" : "portrait-open-motion"}
          aria-label="Grace Hopper 人物资料"
        >
          <img
            src="/grace-hopper.jpg"
            alt="Grace Hopper"
            className="portrait-image"
            data-studio-id={avoid ? "portrait-image-instant" : "portrait-image-motion"}
          />
          <span className="portrait-caption" data-studio-id={avoid ? "portrait-caption-instant" : "portrait-caption-motion"}>Grace Hopper</span>
        </button>
      </PhotoView>
    </PhotoProvider>
  );
}
