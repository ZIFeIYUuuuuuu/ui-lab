import React from "react";
import { useState } from "react";
import { Form } from "@patternfly/react-core/dist/esm/components/Form/Form.js";
import { FormGroup } from "@patternfly/react-core/dist/esm/components/Form/FormGroup.js";
import { TextInput } from "@patternfly/react-core/dist/esm/components/TextInput/TextInput.js";
import { HelperText } from "@patternfly/react-core/dist/esm/components/HelperText/HelperText.js";
import { HelperTextItem } from "@patternfly/react-core/dist/esm/components/HelperText/HelperTextItem.js";
import { FormHelperText } from "@patternfly/react-core/dist/esm/components/Form/FormHelperText.js";
import RhUiErrorFillIcon from "@patternfly/react-icons/dist/esm/icons/rh-ui-error-fill-icon";
export const FormInvalid = () => {
  const [age, setAge] = useState("Five");
  const [validated, setValidated] = useState("error");
  const handleAgeChange = (_event, age2) => {
    setAge(age2);
    if (age2 === "") {
      setValidated("default");
    } else if (/^\d+$/.test(age2)) {
      setValidated("success");
    } else {
      setValidated("error");
    }
  };
  return <Form>
      <FormGroup label="Age" type="number" fieldId="age-1">
        <TextInput
    validated={validated}
    value={age}
    id="age-1"
    aria-describedby="age-1-helper"
    onChange={handleAgeChange}
  />
        {validated !== "success" && <FormHelperText>
            <HelperText>
              <HelperTextItem icon={<RhUiErrorFillIcon />} variant={validated}>
                {validated === "error" ? "Must be a number" : "Please enter your age"}
              </HelperTextItem>
            </HelperText>
          </FormHelperText>}
      </FormGroup>
    </Form>;
};

export default FormInvalid;
