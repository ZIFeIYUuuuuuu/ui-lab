import React from "react";
"use client";
import { Input, NumberField, Slider, SliderFill, SliderThumb, SliderTrack } from "react-aria-components";
import { Label } from "../../_shared/react-aria-starter/Form.jsx";
import "../../_shared/react-aria-starter/Slider.css";
export default function Example(){return (<Slider
  defaultValue={0.5}
  maxValue={1}
  step={0.01}
  formatOptions={{ style: "percent" }}
>
  <Label>Opacity</Label>
  <SliderTrack>
    <div className="track inset">
      <SliderFill />
    </div>
    <SliderThumb className="react-aria-SliderThumb indicator" />
  </SliderTrack>

  <NumberField slot="0">
    <Input className="react-aria-Input inset" />
  </NumberField>

</Slider>);}
