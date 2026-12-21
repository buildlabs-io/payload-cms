import TextareaUi from "@/components/ui/textarea";
import Field, { fieldAria } from "./field";

import type { FormField, RegisteredFieldProps } from "./types";

export default function Textarea({
  name,
  defaultValue,
  errors,
  label,
  register,
  required,
  width,
}: FormField<"textarea"> & RegisteredFieldProps) {
  return (
    <Field {...{ errors, label, name, required, width }}>
      <TextareaUi
        defaultValue={defaultValue ?? undefined}
        id={name}
        rows={3}
        {...fieldAria(name, errors)}
        {...register(name, { required: required ?? false })}
      />
    </Field>
  );
}
