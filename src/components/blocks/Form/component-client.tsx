import { CircleAlert, CircleCheck, LoaderCircle } from "lucide-react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";

import Button from "@/components/ui/button";
import { postJson } from "@/lib/core/utilities";
import Checkbox from "./elements/checkbox";
import Email from "./elements/email";
import Number from "./elements/number";
import Text from "./elements/text";
import Textarea from "./elements/textarea";

import type { ClientForm, ClientFormField } from "./elements/types";
import type { ReactNode } from "react";
import type { FieldValues } from "react-hook-form";

// The dropdown is the heaviest field and most forms have none: the browser gets it only with a form that does.
const Select = dynamic(() => import("./elements/select"));

type FormBlockClientProps = {
  form: ClientForm;
  /** Shown above the fields until the form is sent. */
  intro?: ReactNode;
  /** Rendered on the server, shown after a successful send. */
  confirmation?: ReactNode;
  submitUrl?: string;
  submitData?: Record<string, unknown>;
  refreshOnSubmit?: boolean;
};

export default function FormBlockClient({
  form,
  intro,
  confirmation,
  submitUrl,
  submitData,
  refreshOnSubmit,
}: FormBlockClientProps) {
  const {
    control,
    formState: { errors },
    handleSubmit,
    register,
  } = useForm();
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle",
  );
  const successRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const t = useTranslations("blocks.form");

  // The form is gone after sending: move focus to the message that replaced it.
  useEffect(() => {
    if (status === "sent") successRef.current?.focus();
  }, [status]);

  const onSubmit = async (data: FieldValues) => {
    setStatus("sending");

    try {
      await postJson(
        submitUrl ?? "form-submissions",
        submitUrl
          ? { ...submitData, ...data }
          : {
              form: form.id,
              submissionData: Object.entries(data).map(([field, value]) => ({
                field,
                value,
              })),
            },
      );

      if (form.confirmationType === "redirect" && form.redirectUrl) {
        router.push(form.redirectUrl);
        return;
      }

      setStatus("sent");
      if (refreshOnSubmit) setTimeout(() => router.refresh(), 900);
    } catch (err) {
      // The server's message is technical and in English; the visitor gets the translated one.
      console.warn(err);
      setStatus("error");
    }
  };

  const renderField = (field: ClientFormField) => {
    switch (field.blockType) {
      case "checkbox":
        return <Checkbox {...field} control={control} errors={errors} />;
      case "country":
      case "select":
      case "state":
        return <Select {...field} control={control} errors={errors} />;
      case "email":
        return <Email {...field} register={register} errors={errors} />;
      case "message":
        return <div className="my-8">{field.content}</div>;
      case "number":
        return <Number {...field} register={register} errors={errors} />;
      case "text":
        return <Text {...field} register={register} errors={errors} />;
      case "textarea":
        return <Textarea {...field} register={register} errors={errors} />;
    }
  };

  if (status === "sent") {
    return (
      <div
        ref={successRef}
        tabIndex={-1}
        role="status"
        className="flex items-start gap-4 rounded-2xl border border-border bg-card p-5 outline-none sm:p-7 lg:p-8"
      >
        <CircleCheck aria-hidden className="mt-1 size-7 shrink-0 text-brand" />
        <div className="[&_:is(h1,h2,h3)]:my-0 [&_:is(h1,h2,h3)]:text-xl">
          {confirmation}
        </div>
      </div>
    );
  }

  const isSending = status === "sending";

  return (
    <div>
      {intro}

      <form
        id={String(form.id)}
        noValidate
        aria-busy={isSending}
        onSubmit={handleSubmit(onSubmit)}
        className="rounded-2xl border border-border bg-card p-5 sm:p-7 lg:p-8"
      >
        <div className="mb-8 space-y-5">
          {form.fields.map((field, index) => (
            <div key={field.id ?? index}>{renderField(field)}</div>
          ))}
        </div>

        {status === "error" && (
          <p
            role="alert"
            className="mb-5 flex items-center gap-2 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-destructive"
          >
            <CircleAlert aria-hidden className="size-5 shrink-0" />
            {t("submitError")}
          </p>
        )}

        <Button
          eventName={form.title}
          type="submit"
          size="lg"
          disabled={isSending}
          aria-busy={isSending}
          className="w-full sm:w-auto sm:min-w-40"
        >
          {isSending && (
            <LoaderCircle
              aria-hidden
              className="size-5 motion-safe:animate-spin"
            />
          )}
          {form.submitButtonLabel}
        </Button>
      </form>
    </div>
  );
}
