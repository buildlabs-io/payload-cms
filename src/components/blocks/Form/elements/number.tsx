import Input from "@/components/ui/input";
import Field, { fieldAria, PHONE_INPUT } from "./field";

import type { FormField, RegisteredFieldProps } from "./types";

// A phone saved as a number field would lose its leading 0 and refuse dashes or "+".
const isPhone = (name: string) => /phone|tel/i.test(name);

export default function Number({
  name,
  defaultValue,
  errors,
  label,
  register,
  required,
  width,
}: FormField<"number"> & RegisteredFieldProps) {
  const phone = isPhone(name);

  return (
    <Field {...{ errors, label, name, required, width }}>
      <Input
        defaultValue={defaultValue ?? undefined}
        id={name}
        {...(phone
          ? PHONE_INPUT
          : {
              type: "number",
              inputMode: "decimal",
              className: "tabular-nums",
            })}
        {...fieldAria(name, errors)}
        {...register(name, {
          required: required ?? false,
          valueAsNumber: !phone,
        })}
      />
    </Field>
  );
}
