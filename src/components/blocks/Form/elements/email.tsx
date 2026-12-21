import { useTranslations } from "next-intl";

import Input from "@/components/ui/input";
import Field, { fieldAria } from "./field";

import type { FormField, RegisteredFieldProps } from "./types";

export default function Email({
  name,
  errors,
  label,
  register,
  required,
  width,
}: FormField<"email"> & RegisteredFieldProps) {
  const t = useTranslations("blocks.form");

  return (
    <Field {...{ errors, label, name, required, width }}>
      {/* An address is Latin text: it reads left to right, aligned with the other fields. */}
      <Input
        id={name}
        type="email"
        dir="ltr"
        className="text-end"
        autoComplete="email"
        spellCheck={false}
        {...fieldAria(name, errors)}
        {...register(name, {
          pattern: { value: /^\S[^\s@]*@\S+$/, message: t("invalidEmail") },
          required: required ?? false,
        })}
      />
    </Field>
  );
}
