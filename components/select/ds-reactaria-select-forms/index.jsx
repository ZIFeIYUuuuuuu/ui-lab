import React from "react";
"use client";
import { Select, SelectItem } from "../../_shared/react-aria-starter/Select.jsx";
import { Button } from "../../_shared/react-aria-starter/Button.jsx";
import { Form } from "../../_shared/react-aria-starter/Form.jsx";
export default function Example(){return (<Form>
  <Select
  label="Animal"
  name="animal"
  isRequired
  description="Please select an animal."
>
    <SelectItem id="aardvark">Aardvark</SelectItem>
    <SelectItem id="cat">Cat</SelectItem>
    <SelectItem id="dog">Dog</SelectItem>
    <SelectItem id="kangaroo">Kangaroo</SelectItem>
    <SelectItem id="panda">Panda</SelectItem>
    <SelectItem id="snake">Snake</SelectItem>
  </Select>
  <Button type="submit">Submit</Button>
</Form>);}
