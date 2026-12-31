import React, { useState } from "react";
import { Instrument } from "../../_shared/analog-ui/stage";
import { Dial } from "../../_shared/analog-ui/registry/components/analog/Dial";
import { NeedleGauge } from "../../_shared/analog-ui/registry/components/analog/NeedleGauge";

export default function NeedleTrim() {
  const [gain, setGain] = useState(68);
  return (
    <Instrument name="Needle trim">
      <NeedleGauge
        value={gain}
        min={0}
        max={100}
        label=""
        showValue={false}
        needleTone="warning"
        aria-label="Gain meter"
        className="max-w-[58%]"
      />
      <div className="well w-[36%]">
        <Dial
          aria-label="Gain"
          mode="knob"
          value={gain}
          min={0}
          max={100}
          step={1}
          detentValue={50}
          variant="chrome"
          className="w-full"
          onValueChange={setGain}
        />
        <output className="engraved">Gain · {gain}%</output>
      </div>
    </Instrument>
  );
}
