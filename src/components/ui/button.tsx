import { cn, trackPixelEvent } from "@/lib/core/utilities";
import type { ButtonHTMLAttributes, MouseEvent } from "react";

type ButtonVariant = "default" | "outline";

type ButtonSize = "default" | "lg";

export type ButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "size"
> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  eventName?: string;
};

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-bold whitespace-nowrap transition-[background-color,border-color,color,scale] duration-150 ease-(--ease-out-strong) motion-safe:active:scale-[0.98] cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-busy:cursor-progress [&_svg]:pointer-events-none [&_svg:not([class*=size-])]:size-4 [&_svg]:shrink-0";

const sizeClass: Record<ButtonSize, string> = {
  default: "h-11 px-6",
  lg: "h-12 px-8",
};

const variantClass: Record<ButtonVariant, string> = {
  default:
    "bg-primary text-primary-foreground hover:bg-primary/85 active:bg-primary/75 disabled:hover:bg-primary",
  outline:
    "border border-input hover:border-foreground hover:bg-accent hover:text-accent-foreground active:bg-accent",
};

export const buttonVariants = ({
  className,
  variant = "default",
  size = "default",
}: Pick<ButtonProps, "className" | "size" | "variant">) =>
  cn(base, sizeClass[size], variantClass[variant], className);

export default function Button({
  className,
  variant,
  size,
  type = "button",
  eventName,
  onClick,
  ...props
}: ButtonProps) {
  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    if (eventName)
      trackPixelEvent(eventName.trim().toLowerCase().replace(/\s+/g, "_"));
    onClick?.(e);
  };

  return (
    <button
      type={type}
      onClick={handleClick}
      className={buttonVariants({ className, variant, size })}
      {...props}
    />
  );
}
