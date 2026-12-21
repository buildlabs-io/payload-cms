import { Moon, Sun } from "lucide-react";
import { useTranslations } from "next-intl";

/**
 * Rendered on the server; HeaderClient makes it switch the theme.
 * Both icons are in the page; CSS shows the one that matches the theme, so nothing waits for JavaScript.
 */
export default function ThemeToggle() {
  const t = useTranslations("general");

  return (
    <button
      type="button"
      data-theme-toggle
      aria-label={t("toggle_theme")}
      className="icon-button"
    >
      <Moon className="size-5 [html[data-theme=dark]_&]:hidden" />
      <Sun className="hidden size-5 [html[data-theme=dark]_&]:block" />
    </button>
  );
}
