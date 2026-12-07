import React, { useEffect, useState } from "react";
import ReactCrop from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import { FileInput } from "@mantine/core";
import DemoTheme from "../../../shared/DemoTheme.jsx";
import "./styles.css";

export default function DeliveryCropSheet({ avoid = false }) {
  const [file, setFile] = useState(null),
    [url, setUrl] = useState("/grace-hopper.jpg"),
    [delivered, setDelivered] = useState(!avoid);
  const [crop, setCrop] = useState({
      unit: "%",
      x: 8,
      y: 15,
      width: 75,
      height: 34,
    }),
    [result, report] = useState("");
  useEffect(() => {
    if (!file) return;
    const src = URL.createObjectURL(file);
    setUrl(src);
    return () => URL.revokeObjectURL(src);
  }, [file]);
  return (
    <DemoTheme>
      <section className="fn-lab">
        <FileInput
          label="替换交付照片"
          accept="image/*"
          value={file}
          onChange={(next) => {
            if (next) {
              setFile(next);
              setDelivered(true);
              report("");
            }
          }}
        />
        {!delivered && (
          <button onClick={() => setDelivered(true)}>试放交付照片</button>
        )}
        {delivered ? (
          <ReactCrop
            crop={crop}
            onChange={(_, percent) => {
              setCrop(percent);
              report("");
            }}
            keepSelection
          >
            <img
              src={url}
              alt={file?.name ?? "Grace Hopper 交付照片"}
              style={{ maxWidth: "100%", maxHeight: 240, display: "block" }}
            />
          </ReactCrop>
        ) : (
          <div style={{ height: 150, background: "#d5dcd6", padding: 16 }}>
            照片待交付
          </div>
        )}
        <div>
          <button
            onClick={() =>
              report(
                delivered
                  ? "已确认照片选区 " +
                      Math.round(crop.width) +
                      "% × " +
                      Math.round(crop.height) +
                      "%"
                  : "已按占位图确认，尚未核对照片主体",
              )
            }
          >
            确认封面构图
          </button>
        </div>
        <output>
          {result || file?.name || "移动或缩放选区以检查最终印刷画面。"}
        </output>
      </section>
    </DemoTheme>
  );
}
