import type { SelectOption } from "@/components/ui/select";
import type { Form } from "@/payload-types";
import type { ReactNode } from "react";
import type {
  Control,
  FieldErrors,
  FieldValues,
  UseFormRegister,
} from "react-hook-form";

type PayloadFormField = NonNullable<Form["fields"]>[number];

export type FormField<Type extends PayloadFormField["blockType"]> = Extract<
  PayloadFormField,
  { blockType: Type }
>;

/** A field as the browser gets it: message text and long option lists are prepared on the server. */
export type ClientFormField = PayloadFormField & {
  content?: ReactNode;
  options?: SelectOption[] | null;
};

export type ClientForm = {
  id: number | string;
  title: string;
  fields: ClientFormField[];
  submitButtonLabel?: string | null;
  confirmationType?: "message" | "redirect" | null;
  redirectUrl?: string | null;
};

export type RegisteredFieldProps = {
  errors: FieldErrors<FieldValues>;
  register: UseFormRegister<FieldValues>;
};

export type ControlledFieldProps = {
  control: Control<FieldValues>;
  errors: FieldErrors<FieldValues>;
};
