import React, { useState } from "react";
import { WheelPicker, WheelPickerWrapper } from "@ncdai/react-wheel-picker";
import "@ncdai/react-wheel-picker/style.css";
const options = (n) =>
  Array.from({ length: n }, (_, value) => ({
    value,
    label: String(value).padStart(2, "0"),
  }));
const hours = options(24),
  minutes = options(60);
import "./demo.css";
export default function Demo() {
  const [h, setHour] = useState(9),
    [m, setMinute] = useState(41);
  return (
    <main>
      <nav>
        <b>Alarm</b>
        <output>
          {hours[h].label}:{minutes[m].label}
        </output>
      </nav>
      <WheelPickerWrapper>
        <WheelPicker
          infinite
          options={hours}
          value={h}
          onValueChange={setHour}
          optionItemHeight={32}
        />
        <WheelPicker
          infinite
          options={minutes}
          value={m}
          onValueChange={setMinute}
          optionItemHeight={32}
        />
      </WheelPickerWrapper>
    </main>
  );
}
