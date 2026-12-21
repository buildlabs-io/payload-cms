import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, type ReactNode } from "react";

import { AppConst } from "@/lib/core/types/types";
import type { SiteSetting } from "@/payload-types";

const DAY_MS = 1000 * 60 * 60 * 24;

export type PopupProps = Pick<
  NonNullable<SiteSetting["popup"]>,
  "delaySeconds" | "repeatDays"
> & { content: ReactNode };

/** A native dialog: it keeps focus inside, closes on Escape and returns focus when it closes. */
export default function Popup({
  content,
  delaySeconds,
  repeatDays,
}: PopupProps) {
  const t = useTranslations("general");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const close = () => dialogRef.current?.close();

  useEffect(() => {
    if (delaySeconds < 1) return;

    const lastShown = localStorage.getItem(AppConst.POPUP_LAST_SHOWN_KEY);
    if (
      lastShown &&
      (Date.now() - new Date(lastShown).getTime()) / DAY_MS < repeatDays
    )
      return;

    const timeout = setTimeout(() => {
      dialogRef.current?.showModal();
      localStorage.setItem(
        AppConst.POPUP_LAST_SHOWN_KEY,
        new Date().toISOString(),
      );
    }, delaySeconds * 1000);

    return () => clearTimeout(timeout);
  }, [delaySeconds, repeatDays]);

  return (
    <dialog
      ref={dialogRef}
      aria-label={t("popup")}
      className="popup"
      onClick={({ target }) => {
        // A click on the dialog itself is a click on its backdrop.
        if (target === dialogRef.current) close();
      }}
    >
      <button
        aria-label={t("close")}
        autoFocus
        className="icon-button absolute end-3 top-3 z-10 bg-popover"
        onClick={close}
        type="button"
      >
        <X className="size-5" />
      </button>

      <div className="-my-4">{content}</div>
    </dialog>
  );
}
