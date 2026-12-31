import React from "react";
"use client";
import { RadioGroup, Radio } from "../../_shared/react-aria-starter/RadioGroup.jsx";
import { Button } from "../../_shared/react-aria-starter/Button.jsx";
import { Form } from "../../_shared/react-aria-starter/Form.jsx";
;
export default function Example(){return (<Form>
  <RadioGroup
  label="Favorite pet"
  name="pet"
  isRequired
>

    <Radio value="dog">Dog</Radio>
    <Radio value="cat">Cat</Radio>
    <Radio value="dragon">Dragon</Radio>
  </RadioGroup>
  <Button type="submit" style={{ marginTop: 8 }}>Submit</Button>
</Form>);}
