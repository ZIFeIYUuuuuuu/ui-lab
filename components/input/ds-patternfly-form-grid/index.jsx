import React from "react";
import { useState } from "react";
import { Form } from "@patternfly/react-core/dist/esm/components/Form/Form.js";
import { FormGroup } from "@patternfly/react-core/dist/esm/components/Form/FormGroup.js";
import { TextInput } from "@patternfly/react-core/dist/esm/components/TextInput/TextInput.js";
import { Grid } from "@patternfly/react-core/dist/esm/layouts/Grid/Grid.js";
import { GridItem } from "@patternfly/react-core/dist/esm/layouts/Grid/GridItem.js";
import { HelperText } from "@patternfly/react-core/dist/esm/components/HelperText/HelperText.js";
import { HelperTextItem } from "@patternfly/react-core/dist/esm/components/HelperText/HelperTextItem.js";
import { FormHelperText } from "@patternfly/react-core/dist/esm/components/Form/FormHelperText.js";
export const FormGrid = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const handleNameChange = (_event, name2) => {
    setName(name2);
  };
  const handleEmailChange = (_event, email2) => {
    setEmail(email2);
  };
  const handlePhoneChange = (_event, phone2) => {
    setPhone(phone2);
  };
  return <Form>
      <Grid hasGutter md={6}>
        <GridItem span={12}>
          <FormGroup label="Full name" isRequired fieldId="grid-form-name-01">
            <TextInput
    isRequired
    type="text"
    id="grid-form-name-01"
    name="grid-form-name-01"
    aria-describedby="grid-form-name-01-helper"
    value={name}
    onChange={handleNameChange}
  />
            <FormHelperText>
              <HelperText>
                <HelperTextItem>Include your middle name if you have one.</HelperTextItem>
              </HelperText>
            </FormHelperText>
          </FormGroup>
        </GridItem>
        <FormGroup label="Email" isRequired fieldId="grid-form-email-01">
          <TextInput
    isRequired
    type="email"
    id="grid-form-email-01"
    name="grid-form-email-01"
    value={email}
    onChange={handleEmailChange}
  />
        </FormGroup>
        <FormGroup label="Phone number" isRequired fieldId="grid-form-number-01">
          <TextInput
    isRequired
    type="tel"
    id="grid-form-number-01"
    placeholder="555-555-5555"
    name="grid-form-number-01"
    value={phone}
    onChange={handlePhoneChange}
  />
        </FormGroup>
      </Grid>
    </Form>;
};

export default FormGrid;
