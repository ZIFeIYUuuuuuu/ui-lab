import React from "react";
import { useState } from "react";
import { Form } from "@patternfly/react-core/dist/esm/components/Form/Form.js";
import { FormGroup } from "@patternfly/react-core/dist/esm/components/Form/FormGroup.js";
import { FormSection } from "@patternfly/react-core/dist/esm/components/Form/FormSection.js";
import { TextInput } from "@patternfly/react-core/dist/esm/components/TextInput/TextInput.js";
export const FormSections = () => {
  const [input1, setInput1] = useState("");
  const [input2, setInput2] = useState("");
  const handleInputChange1 = (_event, input12) => {
    setInput1(input12);
  };
  const handleInputChange2 = (_event, input22) => {
    setInput2(input22);
  };
  return <Form>
      <FormSection>
        <FormGroup label="Form section 1 input" isRequired fieldId="simple-form-section-1-input">
          <TextInput
    isRequired
    type="text"
    id="simple-form-section-1-input"
    name="simple-form-section-1-input"
    value={input1}
    onChange={handleInputChange1}
  />
        </FormGroup>
      </FormSection>
      <FormSection title="Form section 2 (optional title)" titleElement="h2">
        <FormGroup label="Form section 2 input" isRequired fieldId="simple-form-section-2-input">
          <TextInput
    isRequired
    type="text"
    id="simple-form-section-2-input"
    name="simple-form-section-2-input"
    value={input2}
    onChange={handleInputChange2}
  />
        </FormGroup>
      </FormSection>
    </Form>;
};

export default FormSections;
