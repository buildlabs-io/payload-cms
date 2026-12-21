import { CircleAlert } from "lucide-react";
import { useTranslations } from "next-intl";

import Width from "./width";

import type { ReactNode } from "react";
import type { FieldErrors, FieldValues } from "react-hook-form";

type FieldProps = {
  children: ReactNode;
  errors: FieldErrors<FieldValues>;
  label?: string | null;
  name: string;
  required?: boolean | null;
  width?: number | null;
};

/** Phone numbers are digits read left to right, also inside Hebrew. */
export const PHONE_INPUT = {
  type: "tel",
  autoComplete: "tel",
  dir: "ltr",
  className: "text-end tabular-nums",
} as const;

/** Ties an input to its error message. */
export const fieldAria = (name: string, errors: FieldErrors<FieldValues>) => ({
  "aria-describedby": errors[name] ? `${name}-error` : undefined,
  "aria-invalid": Boolean(errors[name]),
});

/** The asterisk is for the eye; screen readers hear the word, in the site's language. */
export const RequiredMark = ({ required }: { required?: boolean | null }) => {
  const t = useTranslations("blocks.form");

  if (!required) return null;

  return (
    <>
      <span aria-hidden className="text-brand">
        *
      </span>
      <span className="sr-only"> ({t("required")})</span>
    </>
  );
};

/** Shown under the field. On submit the first invalid field gets focus and reads it. */
export const FieldError = ({
  errors,
  name,
}: {
  errors: FieldErrors<FieldValues>;
  name: string;
}) => {
  const t = useTranslations("blocks.form");
  const error = errors[name];

  if (!error) return null;

  return (
    <p
      id={`${name}-error`}
      className="mt-2 flex items-center gap-1.5 text-sm text-destructive"
    >
      <CircleAlert aria-hidden className="size-4 shrink-0" />
      {(error.message as string) || t("required")}
    </p>
  );
};

/** Label, input and error for one form field. */
export default function Field({
  children,
  errors,
  label,
  name,
  required,
  width,
}: FieldProps) {
  return (
    <Width width={width}>
      <label
        htmlFor={name}
        className="mb-2 flex items-center gap-1 text-sm leading-none font-bold"
      >
        {label}
        <RequiredMark required={required} />
      </label>
      {children}
      <FieldError errors={errors} name={name} />
    </Width>
  );
}
