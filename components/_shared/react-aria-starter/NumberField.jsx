import React from "react";
"use client";
import {
  Group,
  Input,
  NumberField as AriaNumberField
} from "react-aria-components/NumberField";
import { Button } from "./Button";
import { Plus, Minus } from "lucide-react";
import { Label, FieldError, Description } from "./Form";
import "./NumberField.css";
export function NumberField({ label, description, errorMessage, ...props }) {
  return <AriaNumberField {...props}>
      <Label>{label}</Label>
      <Group>
        <Input className="react-aria-Input inset" />
        <Button slot="decrement" variant="secondary">
          <Minus />
        </Button>
        <Button slot="increment" variant="secondary">
          <Plus />
        </Button>
      </Group>
      {description && <Description>{description}</Description>}
      <FieldError>{errorMessage}</FieldError>
    </AriaNumberField>;
}
