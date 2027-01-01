import React, { useState } from "react";
import { Instrument } from "../../_shared/analog-ui/stage";
import { Slider } from "../../_shared/analog-ui/registry/components/analog/Slider";
import { Meter } from "../../_shared/analog-ui/registry/components/analog/Meter";
import { PushToggle } from "../../_shared/analog-ui/registry/components/analog/PushToggle";

export default function LinkedFaders() {
  const [values, setValues] = useState([73, 42]);
  const [linked, setLinked] = useState(false);
  const labels = ["Left", "Right"];
  return (
    <Instrument name="Linked level controls">
      {labels.map((title, index) => (
        <div key={title} className="well">
          <div className="flex h-40 items-center gap-4">
            <Slider
              orientation="vertical"
              aria-label={title + " level"}
              min={0}
              max={100}
              value={values[index]}
              className="data-[orientation=vertical]:h-40"
              variant={index === 0 ? "chrome" : "black"}
              onValueChange={(value) => {
                const next = Number(value);
                setValues((previous) =>
                  previous.map((before, which) => (linked || which === index ? next : before)),
                );
              }}
            />
            <Meter
              aria-label={title + " meter"}
              min={0}
              max={100}
              value={values[index]}
              segments={27}
              tone="success"
              orientation="vertical"
              className="h-full"
            />
          </div>
          <output className="engraved">
            {title} · {values[index]}
          </output>
        </div>
      ))}
      <PushToggle
        aria-label="Link"
        pressed={linked}
        indicatorTone="warning"
        onPressedChange={(next) => {
          setLinked(next);
          if (next) setValues([values[0], values[0]]);
        }}
      >
        Link
      </PushToggle>
    </Instrument>
  );
}
