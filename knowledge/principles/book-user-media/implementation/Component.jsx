import React, { useState, useEffect } from "react";
import Cropper from "react-easy-crop";
import "./styles.css";

export default function FocalCropper({ avoid = false }) {
  const [crop, set] = useState({ x: 0, y: 0 }),
    [zoom, scale] = useState(1),
    [ratio, aspect] = useState(1.5),
    [file, pick] = useState(null),
    [src, load] = useState("/grace-hopper.jpg"),
    [area, measure] = useState(null);
  useEffect(() => {
    if (!file) return;
    const u = URL.createObjectURL(file);
    load(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);
  return (
    <section className="fn-lab">
      <input
        aria-label="替换用户图片"
        type="file"
        accept="image/*"
        onChange={(e) => pick(e.target.files[0])}
      />
      <button onClick={() => aspect((r) => (r === 1 ? 1.5 : 1))}>
        切换比例
      </button>
      <div style={{ position: "relative", height: 220 }}>
        <Cropper
          image={src}
          crop={crop}
          zoom={zoom}
          aspect={avoid ? 1 : ratio}
          onCropChange={set}
          onZoomChange={scale}
          onCropComplete={(_, a) => measure(a)}
        />
      </div>
      <output>{area && area.width + " × " + area.height + " px"}</output>
    </section>
  );
}
