import React from "react";
"use client";
import { CheckboxGroup } from "../../_shared/react-aria-starter/CheckboxGroup.jsx";
import { Checkbox } from "../../_shared/react-aria-starter/Checkbox.jsx";
import { Button } from "../../_shared/react-aria-starter/Button.jsx";
import { Form } from "../../_shared/react-aria-starter/Form.jsx";
;
export default function Example(){return (<Form>
  <div style={{ display: "flex", gap: 32, flexWrap: "wrap" }}>
    <CheckboxGroup
  label="Sandwich condiments"
  name="condiments"
  isRequired
>

      <Checkbox value="lettuce">Lettuce</Checkbox>
      <Checkbox value="tomato">Tomato</Checkbox>
      <Checkbox value="onion">Onion</Checkbox>
      <Checkbox value="sprouts">Sprouts</Checkbox>
    </CheckboxGroup>
    <CheckboxGroup label="Agree to the following" name="terms">

      <Checkbox value="terms" isRequired>Terms and conditions</Checkbox>
      <Checkbox value="privacy" isRequired>Privacy policy</Checkbox>
      <Checkbox value="cookies" isRequired>Cookie policy</Checkbox>

    </CheckboxGroup>
  </div>
  <Button type="submit" style={{ marginTop: 8 }}>Submit</Button>
</Form>);}
