import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ComponentsShowcase } from "./ComponentsShowcase";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pratinjau Komponen: Petit Wiki",
  description: "Halaman pratinjau komponen bergaya game khusus pengembangan.",
  robots: { index: false, follow: false },
};

export default function DevComponentsPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return <ComponentsShowcase />;
}
