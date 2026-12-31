import React, { useLayoutEffect, useRef, useState } from "react";
import iro from "@jaames/iro";
import "./style.css";

const sunset = ["#5243e3", "#fa6689", "#ffcb67"];

export default function GradientWheel({ initialColors = sunset, onChange }) {
  const host = useRef(null);
  const picker = useRef(null);
  const notify = useRef(onChange);
  notify.current = onChange;
  const [colors, setColors] = useState(initialColors);
  const [active, setActive] = useState(0);

  useLayoutEffect(() => {
    const element = host.current;
    const wheel = new iro.ColorPicker(element, {
      colors: initialColors,
      width: element.clientWidth,
      handleRadius: 9,
      sliderSize: 14,
      margin: 14,
      wheelLightness: false,
    });
    picker.current = wheel;
    const select = (color) => setActive(color.index);
    const update = () => {
      const values = wheel.colors.map((color) => color.hexString);
      setColors(values);
      notify.current?.(values);
    };
    wheel.on("color:setActive", select);
    wheel.on("color:change", update);
    const observer = new ResizeObserver(() => wheel.resize(element.clientWidth));
    observer.observe(element);
    return () => {
      observer.disconnect();
      wheel.off("color:setActive", select);
      wheel.off("color:change", update);
      element.replaceChildren();
    };
  }, []);

  function adjust(event, index) {
    const delta = event.shiftKey ? 10 : 1;
    const color = picker.current.colors[index];
    const changes = {
      ArrowLeft: () => (color.hue = (color.hue + 360 - delta) % 360),
      ArrowRight: () => (color.hue = (color.hue + delta) % 360),
      ArrowUp: () => (color.value = Math.min(100, color.value + delta)),
      ArrowDown: () => (color.value = Math.max(0, color.value - delta)),
    };
    if (Object.hasOwn(changes, event.key)) {
      event.preventDefault();
      picker.current.setActiveColor(index);
      changes[event.key]();
    }
  }

  return (
    <section className="iro-palette" aria-label="Gradient editor">
      <div className="iro-spectrum" ref={host} />
      <div className="iro-stops">
        <div
          className="iro-gradient"
          style={{ background: "linear-gradient(125deg," + colors.join(",") + ")" }}
        />
        {colors.map((color, index) => (
          <button
            key={index}
            aria-pressed={index === active}
            title="← → hue · ↑ ↓ brightness"
            onClick={() => picker.current.setActiveColor(index)}
            onKeyDown={(event) => adjust(event, index)}
          >
            <span style={{ background: color }} />
            {color.toUpperCase()}
          </button>
        ))}
      </div>
    </section>
  );
}
