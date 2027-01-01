import React from "react";
"use client";
import {
  Slider as AriaSlider,
  SliderOutput,
  SliderThumb,
  SliderTrack,
  SliderFill
} from "react-aria-components/Slider";
import { Label } from "./Form";
import "./Slider.css";
export function Slider({
  label,
  thumbLabels,
  fillOffset,
  ...props
}) {
  return <AriaSlider {...props}>
      {label && <Label>{label}</Label>}
      <SliderOutput />
      <SliderTrack>
        {({ state, isDisabled }) => <>
            <div className="track inset" data-disabled={isDisabled || void 0}>
              <SliderFill offset={fillOffset} />
            </div>
            {state.values.map((_, i) => <SliderThumb
    key={i}
    index={i}
    aria-label={thumbLabels?.[i]}
    className="react-aria-SliderThumb indicator"
  />)}
          </>}
      </SliderTrack>
    </AriaSlider>;
}
