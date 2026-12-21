import type { ReactNode } from "react";

type WidthProps = {
  children: ReactNode;
  width?: number | null;
};

export default function Width({ children, width }: WidthProps) {
  return (
    <div style={{ maxWidth: width ? `${width}%` : undefined }}>{children}</div>
  );
}
