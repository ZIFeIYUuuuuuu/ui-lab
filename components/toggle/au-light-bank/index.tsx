import React, { useState } from "react";
import { Instrument } from "../../_shared/analog-ui/stage";
import { RockerSwitchGroup } from "../../_shared/analog-ui/registry/components/analog/RockerSwitchGroup";
import { RockerSwitchGroupItem } from "../../_shared/analog-ui/registry/components/analog/RockerSwitchGroup";
import { LCDDisplay } from "../../_shared/analog-ui/registry/components/analog/LCDDisplay";

const channels = ["Red", "Green", "Blue"];
const tones = ["destructive", "success", "info"] as const;

export default function ColorSwitches() {
  const [active, setActive] = useState([false, true, true]);
  const color = "#" + active.map((on) => (on ? "FF" : "00")).join("");
  return (
    <Instrument name="Additive color mixer">
      <RockerSwitchGroup layout="vertical" switchOrientation="horizontal" className="shrink-0">
        {channels.map((channel, index) => (
          <RockerSwitchGroupItem
            key={channel}
            label={channel}
            labelPosition="start"
            leftAriaLabel={channel + " off"}
            rightAriaLabel={channel + " on"}
            rightIndicatorTone={tones[index]}
            leftIndicatorActive="never"
            value={active[index] ? "right" : "left"}
            onValueChange={(next) =>
              setActive((before) =>
                before.map((value, pos) => (pos === index ? next === "right" : value)),
              )
            }
          />
        ))}
      </RockerSwitchGroup>
      <div className="well">
        <div
          className="size-14 rounded-full border-4 border-zinc-800"
          style={{
            background: "radial-gradient(circle at 35% 26%,#fffa,transparent 30%)," + color,
            boxShadow: "inset 0 -10px 15px #0006,0 0 24px " + color + "66",
          }}
        />
        <LCDDisplay size="sm" tone="neutral" value={color.slice(1)} />
        <output className="sr-only">{color}</output>
      </div>
    </Instrument>
  );
}
