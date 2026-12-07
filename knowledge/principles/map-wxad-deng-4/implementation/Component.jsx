import React, { useEffect, useRef, useState } from "react";
import { Image } from "antd";
export default function OriginalWorkGallery({ avoid = false }) {
  const [files, add] = useState([]),
    [selected, select] = useState(0),
    [note, edit] = useState(""),
    [saved, save] = useState(""),
    [open, show] = useState(false);
  const urls = useRef([]);
  useEffect(() => () => urls.current.forEach(URL.revokeObjectURL), []);
  function pick(e) {
    const next = [...e.target.files]
      .filter((f) => f.type.startsWith("image/"))
      .map((f) => {
        const src = URL.createObjectURL(f);
        urls.current.push(src);
        return { src, name: f.name };
      });
    add((v) => [...v, ...next]);
    e.target.value = "";
  }
  return (
    <section className="fn-lab">
      <h3>作品评阅</h3>
      <label>
        导入原稿
        <input type="file" multiple accept="image/*" onChange={pick} />
      </label>
      <Image.PreviewGroup
        items={files.map((f) => f.src)}
        preview={{
          open,
          current: selected,
          onOpenChange: show,
          onChange: select,
        }}
      >
        <div className="fn-row">
          {files.map((f, i) => (
            <div key={f.src}>
              {!avoid && (
                <img
                  src={f.src}
                  alt=""
                  style={{ width: 66, height: 54, objectFit: "cover" }}
                />
              )}
              <button onClick={() => select(i)}>{f.name}</button>
            </div>
          ))}
        </div>
      </Image.PreviewGroup>
      {files.length > 0 && (
        <>
          <button onClick={() => show(true)}>放大预览原稿</button>
          <label>
            评阅意见
            <textarea value={note} onChange={(e) => edit(e.target.value)} />
          </label>
          <button onClick={() => save(files[selected].name + " · " + note)}>
            留存交付
          </button>
        </>
      )}
      <output>{saved}</output>
    </section>
  );
}
