import React from "react";
import { Checkbox } from "@fluentui/react-checkbox";
import { Combobox, Option } from "@fluentui/react-combobox";
import { Field } from "@fluentui/react-field";
import { Input } from "@fluentui/react-input";
import { makeResetStyles } from "@griffel/react";
import { Radio, RadioGroup } from "@fluentui/react-radio";
import { Slider } from "@fluentui/react-slider";
import { SpinButton } from "@fluentui/react-spinbutton";
import { Switch } from "@fluentui/react-switch";
import { Textarea } from "@fluentui/react-textarea";
import { tokens } from "@fluentui/react-theme";
const useStackClassName = makeResetStyles({
  display: "flex",
  flexDirection: "column",
  rowGap: tokens.spacingVerticalL
});
export const ComponentExamples = () => <div className={useStackClassName()}>
    <Field label="Input">
      <Input />
    </Field>
    <Field label="Textarea">
      <Textarea />
    </Field>
    <Field label="Combobox">
      <Combobox>
        <Option>Option 1</Option>
        <Option>Option 2</Option>
        <Option>Option 3</Option>
      </Combobox>
    </Field>
    <Field label="SpinButton">
      <SpinButton />
    </Field>
    <Field hint="Checkboxes use their own label instead of the Field label.">
      <Checkbox label="Checkbox" />
    </Field>
    <Field label="Slider">
      <Slider defaultValue={25} />
    </Field>
    <Field label="Switch">
      <Switch />
    </Field>
    <Field label="RadioGroup">
      <RadioGroup>
        <Radio label="Option 1" />
        <Radio label="Option 2" />
        <Radio label="Option 3" />
      </RadioGroup>
    </Field>
  </div>;

export default ComponentExamples;
