import React, { useEffect, useState } from "react";
import { Dithering } from "@paper-design/shaders-react";
import { Check, Copy, RotateCcw } from "lucide-react";
import "./style.css";

const shapes = {
  simplex: "Simplex Noise",
  warp: "Warp",
  dots: "Dots",
  ripple: "Ripple",
  swirl: "Vortex",
  sphere: "Sphere",
};
const dither = { random: "Random", "2x2": "2x2 Bayer", "4x4": "4x4 Bayer", "8x8": "8x8 Bayer" };
const sliders = [
  ["size", "Pixel size", 0.5, 10, 0.1, " px"],
  ["scale", "Zoom", 0.1, 2, 0.05, " x"],
  ["speed", "Animation speed", 0, 2, 0.05, " x"],
  ["rotation", "Rotation", 0, 360, 5, "°"],
  ["offsetX", "Offset X", -1, 1, 0.05, ""],
  ["offsetY", "Offset Y", -1, 1, 0.05, ""],
];
const defaults = {
  shape: "warp",
  type: "8x8",
  size: 1,
  scale: 0.25,
  speed: 1,
  rotation: 0,
  offsetX: 0,
  offsetY: 0,
};

export default function DitherPlayground({ onChange }) {
  const [parameters, setParameters] = useState(defaults);
  const [reduced, setReduced] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [copied, setCopied] = useState(false);
  const [manual, setManual] = useState(false);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const toggle = () => setReduced(media.matches);
    media.addEventListener("change", toggle);
    return () => media.removeEventListener("change", toggle);
  }, []);
  function update(next) {
    setManual(false);
    setCopied(false);
    setParameters(next);
    onChange?.(next);
  }
  const settings = {
    ...parameters,
    speed: reduced ? 0 : parameters.speed,
    colorBack: "#ffffff",
    colorFront: "#cdcdcd",
  };
  const code = JSON.stringify(settings, null, 2);
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch {
      setManual(true);
    }
  }
  return (
    <section className="dither-editor" aria-label="Dithering shader">
      <div className="dither-scene">
        <Dithering {...settings} style={{ width: "100%", height: "100%" }} />
      </div>
      <div className="dither-controls">
        {[
          ["shape", "Shape", shapes],
          ["type", "Dithering", dither],
        ].map(([name, label, options]) => (
          <label key={name}>
            {label}
            <select
              value={parameters[name]}
              onChange={(event) => update({ ...parameters, [name]: event.target.value })}
            >
              {Object.entries(options).map(([value, title]) => (
                <option key={value} value={value}>
                  {title}
                </option>
              ))}
            </select>
          </label>
        ))}
        {sliders.map(([key, label, min, max, step, suffix]) => {
          const value = settings[key];
          return (
            <label key={key}>
              <span>
                {label}
                <output>
                  {value.toFixed(key === "rotation" ? 0 : 2)}
                  {suffix}
                </output>
              </span>
              <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={value}
                aria-label={label}
                style={{ "--fill": ((value - min) / (max - min)) * 100 + "%" }}
                onChange={(event) => {
                  if (key === "speed") setReduced(false);
                  update({ ...parameters, [key]: event.target.valueAsNumber });
                }}
              />
            </label>
          );
        })}
        <footer>
          <button
            onClick={() => {
              setReduced(matchMedia("(prefers-reduced-motion: reduce)").matches);
              update(defaults);
            }}
          >
            <RotateCcw />
            Reset
          </button>
          <button onClick={copy}>
            {copied ? <Check /> : <Copy />}
            {copied ? "Copied" : "Copy"}
          </button>
        </footer>
        {manual && (
          <textarea
            aria-label="Shader settings"
            readOnly
            autoFocus
            onFocus={(event) => event.target.select()}
            value={code}
          />
        )}
      </div>
    </section>
  );
}
