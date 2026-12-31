import React, { useState } from "react";
import { Moon, Sun, Sunrise, Sunset } from "lucide-react";
import { TimePicker } from "scrubtime";
import "scrubtime/styles.css";
import dusk from "./assets/dusk.jpg";
import "./style.css";

export default function DaylightScrubber({ initialTime = "18:30", onChange }) {
  const [time, setTime] = useState(initialTime);
  const [hour, minute] = time.split(":").map(Number);
  const position = (hour + minute / 60) / 24;
  const light = -Math.cos(position * 2 * Math.PI);
  const [Icon, phase] =
    light < -0.42
      ? [Moon, "Night"]
      : light > 0.46
        ? [Sun, "Daylight"]
        : hour < 12
          ? [Sunrise, "Dawn"]
          : [Sunset, "Dusk"];
  return (
    <section className="daylight" aria-label="Time of day">
      <div className="daylight-view">
        <img
          src={dusk}
          alt=""
          style={{
            filter:
              "brightness(" + (1 + light * 0.48) + ") saturate(" + (1 - Math.abs(light) * 0.65) + ")",
          }}
        />
        <div className="daylight-sky" style={{ opacity: Math.max(0, -light) }} />
        <span>
          <Icon size={17} /> {phase}
        </span>
      </div>
      <TimePicker
        value={time}
        sliderStep={5}
        onChange={(next) => {
          setTime(next);
          onChange?.(next);
        }}
      />
    </section>
  );
}
