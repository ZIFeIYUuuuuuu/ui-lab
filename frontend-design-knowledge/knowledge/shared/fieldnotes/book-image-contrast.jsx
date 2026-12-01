import React, { useState, useEffect } from "react";
export default function Specimen({ avoid = false }) {
  const [pos, setPos] = useState(28),
    [file, setFile] = useState(null),
    [url, setUrl] = useState("/grace-hopper.jpg");
  useEffect(() => {
    if (!file) return;
    const u = URL.createObjectURL(file);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);
  return (
    <>
      <label>
        裁切焦点 {pos}%{" "}
        <input
          type="range"
          value={pos}
          onChange={(e) => setPos(+e.target.value)}
        />
      </label>
      <label>
        替换图片{" "}
        <input
          type="file"
          accept="image/*"
          onChange={(e) => {
            if (e.target.files[0]) setFile(e.target.files[0]);
          }}
        />
      </label>
      <figure
        style={{
          position: "relative",
          margin: 0,
          overflow: "hidden",
          aspectRatio: avoid ? "auto" : "16/10",
        }}
      >
        <img
          src={url}
          alt={file ? file.name : "Grace Hopper 肖像"}
          style={{
            width: "100%",
            height: avoid ? "auto" : "100%",
            maxHeight: avoid ? 320 : undefined,
            objectFit: "cover",
            objectPosition: `center ${pos}%`,
          }}
        />
        <figcaption
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            padding: 12,
            color: "white",
            background: avoid ? "transparent" : "#131a16e8",
          }}
        >
          人物档案 · {file ? file.name : "Grace Hopper"}
        </figcaption>
      </figure>
    </>
  );
}
