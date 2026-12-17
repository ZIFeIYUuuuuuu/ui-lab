import React from "react";
import { PhotoProvider, PhotoView } from "react-photo-view";
import "react-photo-view/dist/react-photo-view.css";
import photo0 from "./assets/1441974231531-c6227db76b6e.jpg";
import photo4 from "./assets/1470252649378-9c29740c9fa8.jpg";
import photo2 from "./assets/1469474968028-56623f02e42e.jpg";
const images = [photo0, photo4, photo2];
import "./demo.css";
export default function Demo() {
  return (
    <main>
      <PhotoProvider>
        {images.map((src, i) => (
          <PhotoView key={src} src={src}>
            <button>
              <img src={src} alt={"View nature study " + (i + 1)} />
            </button>
          </PhotoView>
        ))}
      </PhotoProvider>
    </main>
  );
}
