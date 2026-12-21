import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown, ChevronUp } from "lucide-react";

import appConfig from "@/lib/core/config";
import { cn } from "@/lib/core/utilities";
import type { ComponentProps } from "react";

export type SelectOption = { label: string; value: string };

type SelectProps = Omit<
  ComponentProps<typeof SelectPrimitive.Trigger>,
  "children" | "onChange" | "value"
> & {
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  value: string;
};

const scrollButtonClass =
  "flex cursor-default items-center justify-center py-1";

/** A dropdown. A value that is not one of the options shows the placeholder. */
export default function Select({
  className,
  onChange,
  options,
  placeholder,
  value,
  ...triggerProps
}: SelectProps) {
  const isOption = options.some((option) => option.value === value);

  return (
    <SelectPrimitive.Root
      dir={appConfig.LOCAL.dir}
      onValueChange={onChange}
      value={isOption ? value : ""}
    >
      <SelectPrimitive.Trigger
        className={cn(
          "flex h-12 w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-input bg-background px-4 py-2 text-start text-base transition-colors hover:border-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive data-placeholder:text-muted-foreground [&>span]:line-clamp-1",
          className,
        )}
        {...triggerProps}
      >
        <SelectPrimitive.Value placeholder={placeholder} />
        <SelectPrimitive.Icon asChild>
          <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>

      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          className="z-50 max-h-96 min-w-32 origin-(--radix-select-content-transform-origin) overflow-hidden rounded-lg border bg-popover text-popover-foreground shadow-lg ease-(--ease-out-strong) data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2 data-[state=closed]:duration-120 data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:duration-200 data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 motion-safe:data-[state=closed]:animate-out motion-safe:data-[state=open]:animate-in"
          position="popper"
          sideOffset={4}
        >
          <SelectPrimitive.ScrollUpButton className={scrollButtonClass}>
            <ChevronUp className="size-4" />
          </SelectPrimitive.ScrollUpButton>

          <SelectPrimitive.Viewport className="min-w-(--radix-select-trigger-width) scroll-my-1 p-1">
            {options.map((option) => (
              <SelectPrimitive.Item
                key={option.value}
                className="relative flex min-h-11 cursor-pointer items-center rounded-md py-2 ps-3 pe-9 text-base outline-hidden select-none focus:bg-accent focus:text-accent-foreground"
                value={option.value}
              >
                <SelectPrimitive.ItemText>
                  {option.label}
                </SelectPrimitive.ItemText>
                <SelectPrimitive.ItemIndicator className="absolute end-2">
                  <Check className="size-3.5 text-muted-foreground" />
                </SelectPrimitive.ItemIndicator>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>

          <SelectPrimitive.ScrollDownButton className={scrollButtonClass}>
            <ChevronDown className="size-4" />
          </SelectPrimitive.ScrollDownButton>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}
