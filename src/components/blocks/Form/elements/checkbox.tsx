import { Controller } from "react-hook-form";

import CheckboxUi from "@/components/ui/checkbox";
import { FieldError, fieldAria, RequiredMark } from "./field";
import Width from "./width";

import type { ControlledFieldProps, FormField } from "./types";

export default function Checkbox({
  name,
  defaultValue,
  errors,
  label,
  control,
  required,
  width,
}: FormField<"checkbox"> & ControlledFieldProps) {
  return (
    <Width width={width}>
      {/* The whole row is the tap target, not only the small box. */}
      <div className="flex min-h-11 items-center gap-3">
        <Controller
          name={name}
          control={control}
          defaultValue={defaultValue ?? false}
          rules={{ required: required ?? false }}
          render={({ field }) => (
            <CheckboxUi
              checked={field.value === true}
              id={name}
              name={field.name}
              onBlur={field.onBlur}
              onCheckedChange={(checked) => field.onChange(checked === true)}
              ref={field.ref}
              {...fieldAria(name, errors)}
            />
          )}
        />
        <label
          htmlFor={name}
          className="cursor-pointer text-sm leading-snug font-bold"
        >
          {label} <RequiredMark required={required} />
        </label>
      </div>
      <FieldError errors={errors} name={name} />
    </Width>
  );
}
