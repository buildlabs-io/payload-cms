import Input from "@/components/ui/input";
import Field, { fieldAria, PHONE_INPUT } from "./field";

import type { FormField, RegisteredFieldProps } from "./types";
import type { InputHTMLAttributes } from "react";

// Lets phones show the right keyboard and browsers fill in known details.
const INPUT_HINTS: Record<string, InputHTMLAttributes<HTMLInputElement>> = {
  "full-name": { autoComplete: "name" },
  authorName: { autoComplete: "name" },
  phone: PHONE_INPUT,
};

export default function Text({
  name,
  defaultValue,
  errors,
  label,
  register,
  required,
  width,
}: FormField<"text"> & RegisteredFieldProps) {
  return (
    <Field {...{ errors, label, name, required, width }}>
      <Input
        defaultValue={defaultValue ?? undefined}
        id={name}
        type="text"
        {...fieldAria(name, errors)}
        {...INPUT_HINTS[name]}
        {...register(name, { required: required ?? false })}
      />
    </Field>
  );
}
