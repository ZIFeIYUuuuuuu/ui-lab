import React, { useState } from "react";
import Cropper from "react-easy-crop";
import photo8 from "./assets/1500530855697-b586d89ba3ee.jpg";
const images = [photo8];
import "./demo.css";
export default function Demo() {
  const [crop, move] = useState({ x: 0, y: 0 }),
    [zoom, scale] = useState(1),
    [rotation, rotate] = useState(0),
    [size, set] = useState("");
  return (
    <main>
      <div className="frame">
        <Cropper
          image={images[0]}
          crop={crop}
          zoom={zoom}
          rotation={rotation}
          aspect={4 / 3}
          objectFit="horizontal-cover"
          onCropChange={move}
          onZoomChange={scale}
          onRotationChange={rotate}
          onCropComplete={(_, p) => set(p.width + " × " + p.height + " px")}
        />
        <small className="tag">{size}</small>
      </div>
      <nav>
        <label>
          Zoom
          <input
            type="range"
            min="1"
            max="3"
            step=".01"
            value={zoom}
            onChange={(e) => scale(+e.target.value)}
          />
        </label>
        <label>
          Rotate
          <input
            type="range"
            min="-90"
            max="90"
            value={rotation}
            onChange={(e) => rotate(+e.target.value)}
          />
        </label>
      </nav>
    </main>
  );
}
