import React from "react";
import { Field } from "@fluentui/react-field";
import { Radio, RadioGroup } from "@fluentui/react-radio";
import { Text } from "@fluentui/react-text";
export const LabelSubtext = () => <Field label="Favorite Fruit">
    <RadioGroup>
      <Radio
  value="A"
  label={<>
            Banana
            <br />
            <Text size={200}>This is an example subtext of the first option</Text>
          </>}
/>
      <Radio
  value="B"
  label={<>
            Pear
            <br />
            <Text size={200}>This is some more example subtext</Text>
          </>}
/>
    </RadioGroup>
  </Field>;

export default LabelSubtext;
