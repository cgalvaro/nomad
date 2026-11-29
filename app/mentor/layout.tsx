import { Suspense } from "react";
import type { Metadata } from "next";
import SpaceShell from "@/components/b2b/SpaceShell";

export const metadata: Metadata = { title: "Mentor space" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <SpaceShell space="mentor">
      <Suspense fallback={null}>{children}</Suspense>
    </SpaceShell>
  );
}
