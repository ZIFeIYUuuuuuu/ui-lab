import React, { useState, useEffect } from "react";
import { Instrument } from "../../_shared/analog-ui/stage";
import { WheelNumber } from "../../_shared/analog-ui/registry/components/analog/WheelNumber";
import { LCDDisplay } from "../../_shared/analog-ui/registry/components/analog/LCDDisplay";
import { PushButton } from "../../_shared/analog-ui/registry/components/analog/PushButton";

function clock(seconds: number) {
  return [Math.floor(seconds / 60), seconds % 60]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
}

export default function WheelCountdown() {
  const [duration, setDuration] = useState(30);
  const [left, setLeft] = useState(duration);
  const [end, setEnd] = useState<number | null>(null);
  useEffect(() => {
    if (end === null) return;
    function tick() {
      const remaining = Math.max(0, Math.ceil(((end ?? 0) - Date.now()) / 1000));
      setLeft(remaining);
      if (!remaining) setEnd(null);
    }
    tick();
    const timer = window.setInterval(tick, 100);
    return () => window.clearInterval(timer);
  }, [end]);
  function restart() {
    setEnd(null);
    setLeft(duration);
  }
  function play() {
    if (end !== null) return setEnd(null);
    setEnd(Date.now() + (left || duration) * 1000);
  }
  return (
    <Instrument name="Countdown">
      <div className="well">
        <WheelNumber
          aria-label="Duration in seconds"
          min={1}
          max={3599}
          step={1}
          value={duration}
          disabled={end !== null}
          onValueChange={(value) => {
            if (value === null) return;
            setDuration(value);
            setLeft(value);
          }}
        />
        <span className="engraved">Seconds</span>
      </div>
      <div className="well">
        <LCDDisplay size="sm" tone={left === 0 ? "destructive" : "success"} value={clock(left)} />
        <div className="flex gap-2">
          <PushButton width={72} aria-label={end !== null ? "Pause" : "Start"} onClick={play}>
            {end !== null ? "Pause" : "Start"}
          </PushButton>
          <PushButton width={72} aria-label="Reset" variant="black" onClick={restart}>
            Reset
          </PushButton>
        </div>
        <output className="sr-only">{clock(left)}</output>
      </div>
    </Instrument>
  );
}
