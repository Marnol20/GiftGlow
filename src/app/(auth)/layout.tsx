import type { ReactNode } from "react";
import { Snowfall } from "@/components/effects/Snowfall";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-dvh overflow-x-hidden">
      <Snowfall />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
