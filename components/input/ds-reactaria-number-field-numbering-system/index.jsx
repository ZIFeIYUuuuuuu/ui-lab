import React from "react";
"use client";
import { I18nProvider } from "react-aria-components/I18nProvider";
import { NumberField } from "../../_shared/react-aria-starter/NumberField.jsx";
export default function Example(){return (<I18nProvider {...{ locale: "hi-IN-u-nu-deva" }}>
  <NumberField label="Value" defaultValue={1024} />
</I18nProvider>);}
