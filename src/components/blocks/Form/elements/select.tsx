import { Controller } from "react-hook-form";

import SelectUi from "@/components/ui/select";
import Field, { fieldAria } from "./field";

import type { ControlledFieldProps, FormField } from "./types";
import type { SelectOption } from "@/components/ui/select";

type SelectProps = Pick<
  FormField<"select">,
  "defaultValue" | "label" | "name" | "placeholder" | "required" | "width"
> & {
  options?: SelectOption[] | null;
} & ControlledFieldProps;

/** One dropdown for select, country and state fields; only the options differ. */
export default function Select({
  name,
  control,
  errors,
  label,
  options,
  placeholder,
  required,
  width,
  defaultValue,
}: SelectProps) {
  return (
    <Field {...{ errors, label, name, required, width }}>
      <Controller
        control={control}
        defaultValue={defaultValue ?? ""}
        name={name}
        render={({ field }) => (
          <SelectUi
            {...field}
            id={name}
            options={options ?? []}
            placeholder={placeholder || label || undefined}
            {...fieldAria(name, errors)}
          />
        )}
        rules={{ required: required ?? false }}
      />
    </Field>
  );
}
