import React, { useState, useEffect } from "react";
import { Instrument } from "../../_shared/analog-ui/stage";
import { WheelSelect } from "../../_shared/analog-ui/registry/components/analog/WheelSelect";
import { LCDDisplay } from "../../_shared/analog-ui/registry/components/analog/LCDDisplay";

const zones = new Map([
  ["Paris", "Europe/Paris"],
  ["Seoul", "Asia/Seoul"],
  ["Tokyo", "Asia/Tokyo"],
  ["London", "Europe/London"],
  ["New York", "America/New_York"],
  ["Sydney", "Australia/Sydney"],
]);
const cities = Array.from(zones.keys());

export default function CityWheel() {
  const [city, setCity] = useState("Tokyo");
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const timeZone = zones.get(city);
  const time = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(now);
  const date = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(now);
  return (
    <Instrument name="World clock">
      <WheelSelect
        aria-label="City"
        options={cities}
        value={city}
        onValueChange={setCity}
        className="max-w-[45%]"
      />
      <div className="well">
        <span className="engraved">{city}</span>
        <LCDDisplay tone="warning" size="sm" value={time} />
        <output className="engraved">{date}</output>
      </div>
    </Instrument>
  );
}
