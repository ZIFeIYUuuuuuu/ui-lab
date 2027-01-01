import React, { useState } from "react";
import { Instrument } from "../../_shared/analog-ui/stage";
import { RotarySwitch } from "../../_shared/analog-ui/registry/components/analog/RotarySwitch";
import { LCDDisplay } from "../../_shared/analog-ui/registry/components/analog/LCDDisplay";

const lengths = [14, 24, 35, 50, 70, 85, 135];
const marks = lengths.map((length, value) => ({ value, label: String(length) }));

export default function FocalSelector() {
  const [slot, setSlot] = useState(3);
  return (
    <Instrument name="Focal length">
      <RotarySwitch
        aria-label="Focal length"
        className="max-w-[48%]"
        min={0}
        max={6}
        value={slot}
        marks={marks}
        showMarks
        showDetents
        onValueChange={setSlot}
      />
      <div className="well">
        <LCDDisplay value={String(lengths[slot])} size="sm" tone="warning" digits={3} />
        <output className="engraved">{lengths[slot]} mm</output>
      </div>
    </Instrument>
  );
}
