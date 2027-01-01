import React from "react";
"use client";
import { Switch } from "../../_shared/react-aria-starter/Switch.jsx";
import { Button } from "../../_shared/react-aria-starter/Button.jsx";
import { Form } from "../../_shared/react-aria-starter/Form.jsx";
export default function Example(){return (<Form>

  <Switch
  name="two-factor"
  isRequired
  description="Your organization requires two-factor authentication."
>
    Two-factor authentication
  </Switch>

  <Button type="submit" style={{ marginTop: 8 }}>Submit</Button>
</Form>);}
