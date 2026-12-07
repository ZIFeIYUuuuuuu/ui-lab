import React, { useRef, useState } from "react";
import { WheelPicker, WheelPickerWrapper } from "@ncdai/react-wheel-picker";
import "@ncdai/react-wheel-picker/style.css";
const options = ["草稿", "校对", "复核", "签发", "归档"].map((value) => ({
  label: value,
  value,
}));
export default function DetentSelector({ excessive = false }) {
  const start = useRef(0),
    [value, choose] = useState("校对"),
    [elapsed, setElapsed] = useState(null);
  function begin() {
    start.current = performance.now();
  }
  return (
    <section
      className="fn-lab"
      onPointerDownCapture={begin}
      onKeyDownCapture={begin}
      onWheelCapture={begin}
    >
      <h3>签发档位</h3>
      <div style={{ maxWidth: 210 }}>
        <WheelPickerWrapper>
          <WheelPicker
            aria-label="签发档位"
            options={options}
            value={value}
            visibleCount={12}
            dragSensitivity={excessive ? 8 : 2}
            onValueChange={(next) => {
              choose(next);
              if (start.current)
                setElapsed(Math.round(performance.now() - start.current));
            }}
          />
        </WheelPickerWrapper>
      </div>
      <output>
        选中 {value}
        {elapsed !== null ? " · 上次输入距选中 " + elapsed + " ms" : ""}
      </output>
    </section>
  );
}
