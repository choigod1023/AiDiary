import type { ReactNode } from "react";

export default function HomeDesktop({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-[1.2fr_1fr] gap-6 [&>*:first-child]:row-span-2">{children}</div>;
}
