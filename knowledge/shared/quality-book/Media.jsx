import { Brush, LineChart, Line } from "recharts";
import { useDrag } from "@use-gesture/react";
import React, { useEffect, useRef, useState } from "react";
import "./media.css";

const defaultPhoto = "/grace-hopper.jpg";
const captionColor = [19, 26, 22];

function Position({ value, onChange }) {
  return (
    <label>
      垂直焦点 {value}%{" "}
      <input
        type="range"
        aria-label="垂直焦点"
        value={value}
        onChange={(e) => onChange(+e.target.value)}
      />
    </label>
  );
}

function Photo({
  src = defaultPhoto,
  alt = "Grace Hopper 肖像",
  style,
  children,
  innerRef,
  captionRef,
  draggable,
}) {
  return (
    <figure className="qmedia-photo" style={style}>
      <img ref={innerRef} src={src} alt={alt} draggable={draggable} />
      {children && <figcaption ref={captionRef}>{children}</figcaption>}
    </figure>
  );
}

export function ImageTextTreatment({ avoid }) {
  const [focus, setFocus] = useState(32);
  const clamp = (value) => Math.min(100, Math.max(0, value));
  const bind = useDrag(
    ({ first, movement: [, y], memo }) => {
      const start = first ? focus : memo;
      setFocus(clamp(Math.round(start - y / 2)));
      return start;
    },
    { pointer: { keys: false } },
  );
  return (
    <>
      <div
        {...bind()}
        role="slider"
        aria-label="垂直焦点"
        aria-orientation="vertical"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={focus}
        tabIndex={0}
        style={{ touchAction: "none", cursor: "ns-resize" }}
        onKeyDown={(event) => {
          const offset = {
            ArrowUp: 1,
            ArrowRight: 1,
            ArrowDown: -1,
            ArrowLeft: -1,
          }[event.key];
          if (offset) {
            event.preventDefault();
            setFocus((v) => clamp(v + offset));
          }
        }}
      >
        <Photo
          draggable={false}
          style={{
            "--qmedia-y": focus + "%",
            "--qmedia-cover": avoid ? "0" : ".86",
          }}
        >
          人物档案 / 计算机先驱
        </Photo>
      </div>
      <output>拖动照片调整垂直焦点 · {focus}%</output>
    </>
  );
}

function useMediaFile() {
  const [selection, setSelection] = useState({
    url: defaultPhoto,
    alt: "Grace Hopper 肖像",
  });
  const owned = useRef(null);
  function pick(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (owned.current) URL.revokeObjectURL(owned.current);
    owned.current = URL.createObjectURL(file);
    setSelection({ url: owned.current, alt: file.name });
  }
  useEffect(
    () => () => {
      if (owned.current) URL.revokeObjectURL(owned.current);
    },
    [],
  );
  return { selection, pick };
}

export function StableUserMedia({ avoid }) {
  const { selection, pick } = useMediaFile();
  const [ratio, setRatio] = useState("4 / 3");
  return (
    <>
      <div className="fn-controls">
        <label>
          替换用户图片 <input type="file" accept="image/*" onChange={pick} />
        </label>
        <label>
          容器比例{" "}
          <select value={ratio} onChange={(e) => setRatio(e.target.value)}>
            <option>4 / 3</option>
            <option>16 / 9</option>
            <option>1 / 1</option>
          </select>
        </label>
      </div>
      <Photo
        src={selection.url}
        alt={selection.alt}
        style={{ "--qmedia-ratio": avoid ? "auto" : ratio }}
      />
      <p className="fn-paper">
        紧接照片的下一项 · 图片加载完成后仍应在预先分配的位置。
      </p>
    </>
  );
}

export function ImageSurface({ avoid }) {
  const [surface, setSurface] = useState("landscape");
  const [info, setInfo] = useState("出处");
  return (
    <>
      <label>
        图片容器{" "}
        <select value={surface} onChange={(e) => setSurface(e.target.value)}>
          <option value="landscape">横向目录</option>
          <option value="square">方形卡片</option>
        </select>
      </label>
      <Photo
        style={{
          "--qmedia-ratio": surface === "landscape" ? "2 / 1" : "1 / 1",
          "--qmedia-cover": avoid ? "0" : ".88",
        }}
      >
        <strong>海军工程师人物档案</strong>
        <p>
          {info === "出处"
            ? "Grace Hopper · 公有领域肖像。"
            : "1944 年加入 Harvard Mark I 项目。"}
        </p>
      </Photo>
      <div className="fn-row" role="group" aria-label="切换说明">
        {["出处", "传记"].map((choice) => (
          <button
            type="button"
            key={choice}
            aria-pressed={choice === info}
            onClick={() => setInfo(choice)}
          >
            {choice}
          </button>
        ))}
      </div>
    </>
  );
}

function relativeLuminance(channels) {
  return channels
    .map((c) => {
      const s = c / 255;
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    })
    .reduce((sum, value, i) => sum + value * [0.2126, 0.7152, 0.0722][i], 0);
}

function measureDarkness(img, caption, focus, alpha) {
  const w = img.clientWidth,
    h = img.clientHeight;
  if (!w || !h || !img.naturalWidth) return null;
  const ratio = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const imageW = img.naturalWidth * ratio,
    imageH = img.naturalHeight * ratio;
  const captionHeight = caption.clientHeight,
    sampleW = Math.min(w, 320),
    sampleH = Math.max(1, Math.round((captionHeight * sampleW) / w));
  const canvas = document.createElement("canvas");
  canvas.width = sampleW;
  canvas.height = sampleH;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  const scale = sampleW / w;
  context.scale(scale, scale);
  context.drawImage(
    img,
    (w - imageW) / 2,
    ((h - imageH) * focus) / 100 - (h - captionHeight),
    imageW,
    imageH,
  );
  const { data } = context.getImageData(0, 0, sampleW, sampleH);
  let lightest = 0;
  for (let i = 0; i < data.length; i += 4) {
    const rgb = captionColor.map(
      (c, j) => data[i + j] * (1 - alpha) + alpha * c,
    );
    lightest = Math.max(lightest, relativeLuminance(rgb));
  }
  return 1.05 / (lightest + 0.05);
}

export function MediaCropInspection({ avoid }) {
  const [focus, setFocus] = useState(42);
  const [ratio, setRatio] = useState("16 / 9");
  const [reading, setReading] = useState(null);
  const image = useRef(null),
    caption = useRef(null);
  const alpha = avoid ? 0.15 : 0.88;
  const [profile, setProfile] = useState([]);
  useEffect(() => {
    let active = true;
    const img = image.current;
    img
      .decode()
      .then(() => {
        if (!active) return;
        const canvas = document.createElement("canvas");
        canvas.width = 64;
        canvas.height = 101;
        const context = canvas.getContext("2d");
        context.drawImage(img, 0, 0, 64, 101);
        const { data } = context.getImageData(0, 0, 64, 101);
        setProfile(
          Array.from({ length: 101 }, (_, position) => {
            let light = 0;
            for (let x = 0; x < 64; x++) {
              const i = (position * 64 + x) * 4;
              light = Math.max(
                light,
                relativeLuminance([data[i], data[i + 1], data[i + 2]]),
              );
            }
            return { position, light };
          }),
        );
      })
      .catch(() => {
        if (active) setReading("无法读取图片");
      });
    return () => {
      active = false;
    };
  }, []);
  function inspect() {
    const contrast = measureDarkness(
      image.current,
      caption.current,
      focus,
      alpha,
    );
    setReading(
      contrast === null
        ? "图片加载后再测量"
        : `底纹最亮采样 · 白字对比 ${contrast.toFixed(2)}:1`,
    );
  }
  return (
    <>
      <div className="fn-controls">
        <LineChart width={220} height={48} data={profile}>
          <Line
            dataKey="light"
            stroke="#417463"
            dot={false}
            isAnimationActive={false}
          />
          <Brush
            dataKey="position"
            height={28}
            startIndex={focus}
            endIndex={100}
            onChange={(r) => {
              if (Number.isInteger(r.startIndex)) {
                setFocus(r.startIndex);
                setReading(null);
              }
            }}
          />
        </LineChart>
        <label>
          裁切比例{" "}
          <select
            value={ratio}
            onChange={(e) => {
              setRatio(e.target.value);
              setReading(null);
            }}
          >
            <option>16 / 9</option>
            <option>1 / 1</option>
          </select>
        </label>
        <button type="button" onClick={inspect}>
          采样文字底纹
        </button>
      </div>
      <Photo
        innerRef={image}
        captionRef={caption}
        style={{
          "--qmedia-ratio": ratio,
          "--qmedia-y": focus + "%",
          "--qmedia-cover": alpha,
        }}
      >
        归档 / 早期计算设备
      </Photo>
      <output>{reading || "按当前裁切和覆盖层实际绘制像素后计算。"}</output>
    </>
  );
}

export function ImageCaptionRecipe({ avoid }) {
  const [heading, setHeading] = useState("计算史人物");
  const [button, setButton] = useState(false);
  return (
    <>
      <label>
        标题文字{" "}
        <input value={heading} onChange={(e) => setHeading(e.target.value)} />
      </label>
      <Photo style={{ "--qmedia-cover": avoid ? ".17" : ".92" }}>
        <strong>{heading || "档案条目"}</strong>
        <p>Grace Hopper 的工作与记录</p>
        <button
          type="button"
          aria-pressed={button}
          onClick={() => setButton((x) => !x)}
        >
          {button ? "取消收藏" : "收藏档案"}
        </button>
      </Photo>
      <output>{button ? "已收藏这份档案" : "尚未收藏"}</output>
    </>
  );
}
