import { useState } from "react";
import { Field, FieldLabel } from "@ui-sdk/react/field";
import { Mail } from "lucide-react";
import { GlassInput, GlassInputError } from "./glass-input";
import { GlassButton } from "../../_shared/liquid-glass/glass-button";

export default function Preview() {
  const [valid, setValid] = useState(false);
  return (
    <form
      className="flex w-[min(88vw,380px)] flex-col items-start gap-12"
      onSubmit={(event) => {
        event.preventDefault();
        setValid(event.currentTarget.checkValidity());
      }}
    >
      <Field name="address" className="relative w-full">
        <FieldLabel className="mb-2 block pl-3 text-sm font-medium">Email format</FieldLabel>
        <GlassInput
          size="lg"
          className="w-full"
          autoComplete="off"
          type="email"
          required
          clearable
          start={<Mail size={18} />}
          placeholder="name@example.com"
          onValueChange={() => setValid(false)}
        />
        <div className="absolute top-full mt-2">
          <GlassInputError match="valueMissing">Enter an address.</GlassInputError>
          <GlassInputError match="typeMismatch">Check the email format.</GlassInputError>
        </div>
      </Field>
      <div className="flex items-center gap-4">
        <GlassButton type="submit" material="tinted" className="bg-blue-600 text-white">
          Check format
        </GlassButton>
        <output className="text-sm text-green-800">{valid && "Valid format"}</output>
      </div>
    </form>
  );
}
