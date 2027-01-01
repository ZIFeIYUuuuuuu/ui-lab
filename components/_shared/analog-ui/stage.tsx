import React, { useRef, type ReactNode } from "react";
import { AnalogLightingProvider } from "./registry/hooks/use-analog-lighting";
import { Panel } from "./registry/components/analog/Panel";

export function Instrument({ name, children }: { name: string; children: ReactNode }) {
  const surfaceRef = useRef<HTMLDivElement>(null);
  return (
    <div className="analog-stage" ref={surfaceRef}>
      <AnalogLightingProvider
        baseAngle={135}
        power={0.8}
        interactiveLighting={{ pointer: { enabled: true, surfaceRef, strength: 0.6 } }}
      >
        <Panel className="instrument" variant="rack" role="group" aria-label={name}>
          {children}
        </Panel>
      </AnalogLightingProvider>
    </div>
  );
}
