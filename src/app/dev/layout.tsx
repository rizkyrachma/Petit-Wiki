import type { ReactNode } from "react";
import { Footer } from "@/components/game/Footer";

export default function DevLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
