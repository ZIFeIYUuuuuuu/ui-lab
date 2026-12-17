import React from "react";
import {
  MicSelector,
  MicSelectorTrigger,
  MicSelectorValue,
  MicSelectorContent,
  MicSelectorInput,
  MicSelectorList,
  MicSelectorEmpty,
  MicSelectorItem,
  MicSelectorLabel,
} from "./index";

export default function Demo() {
  return (
    <MicSelector>
      <MicSelectorTrigger className="w-full">
        <MicSelectorValue />
      </MicSelectorTrigger>
      <MicSelectorContent>
        <MicSelectorInput />
        <MicSelectorList>
          {(devices) => (
            <>
              <MicSelectorEmpty>No microphone</MicSelectorEmpty>
              {devices.map((device) => (
                <MicSelectorItem key={device.deviceId} value={device.deviceId}>
                  <MicSelectorLabel device={device} />
                </MicSelectorItem>
              ))}
            </>
          )}
        </MicSelectorList>
      </MicSelectorContent>
    </MicSelector>
  );
}
