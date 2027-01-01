import React from "react";
"use client";
import { SheetTrigger } from "react-aria-components/Sheet";
import { Sheet, Heading } from "../../_shared/react-aria-starter/Sheet.jsx";
import { Button } from "../../_shared/react-aria-starter/Button.jsx";
import { Form } from "../../_shared/react-aria-starter/Form.jsx";
import { TextField } from "../../_shared/react-aria-starter/TextField.jsx";
import { RadioGroup, Radio } from "../../_shared/react-aria-starter/RadioGroup.jsx";
import { CheckboxGroup } from "../../_shared/react-aria-starter/CheckboxGroup.jsx";
import { Checkbox } from "../../_shared/react-aria-starter/Checkbox.jsx";
import { ChevronRight } from "lucide-react";
function Example() {
  return <SheetTrigger>
      <Button>Settings</Button>
      <Sheet style={{ height: 550 }}>
        <Heading slot="title">Settings</Heading>
        <p style={{ marginTop: 0, marginBottom: 32 }}>Manage your account and preferences.</p>
        <Form>
          <TextField label="Homepage" defaultValue="react-aria.adobe.com" />
          <RadioGroup label="Theme" defaultValue="auto">
            <Radio value="auto">Auto</Radio>
            <Radio value="light">Light</Radio>
            <Radio value="dark">Dark</Radio>
          </RadioGroup>

          <SheetTrigger>
            <Button variant="secondary">
              <span>Account</span>
              <ChevronRight size={18} />
            </Button>
            <Sheet style={{ height: 550 }}>

              <Heading slot="title">Account</Heading>
              <p style={{ marginTop: 0, marginBottom: 32 }}>Swipe this sheet away to return to Settings.</p>
              <Form>
                <TextField label="Name" defaultValue="Devon Govett" />
                <TextField label="Username" defaultValue="@devongovett" />
                <TextField label="Email" defaultValue="devon@example.com" />
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <Button slot="close">Save</Button>
                  <SheetTrigger>
                    <Button variant="secondary">
                      <span>Advanced</span>
                      <ChevronRight size={18} />
                    </Button>
                    <Sheet style={{ height: 550 }}>
                      <Heading slot="title">Advanced</Heading>
                      <p style={{ marginTop: 0, marginBottom: 32 }}>Swipe this sheet away to return to Account.</p>
                      <Form>
                        <CheckboxGroup label="Notification settings" defaultValue={["account", "dms"]}>
                          <Checkbox value="account">Account activity</Checkbox>
                          <Checkbox value="mentions">Mentions</Checkbox>
                          <Checkbox value="dms">Direct message</Checkbox>
                          <Checkbox value="marketing">Marketing emails</Checkbox>
                        </CheckboxGroup>
                        <Button slot="close">Save</Button>
                      </Form>
                    </Sheet>
                  </SheetTrigger>
                </div>
              </Form>
            </Sheet>
          </SheetTrigger>
        </Form>
      </Sheet>
    </SheetTrigger>;
}

export default Example;
