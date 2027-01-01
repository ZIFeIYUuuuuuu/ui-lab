import React from "react";
"use client";
import {
  Button,
  Input,
  SearchField as AriaSearchField
} from "react-aria-components/SearchField";
import { Label, FieldError, Description } from "./Form";
import { Search, X } from "lucide-react";
import "./SearchField.css";
export function SearchField({
  label,
  description,
  errorMessage,
  placeholder,
  ...props
}) {
  return <AriaSearchField {...props}>
      {label && <Label>{label}</Label>}
      <Search size={18} />
      <Input placeholder={placeholder} className="react-aria-Input inset" />
      <Button className="clear-button">
        <X size={14} />
      </Button>
      {description && <Description>{description}</Description>}
      <FieldError>{errorMessage}</FieldError>
    </AriaSearchField>;
}
