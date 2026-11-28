import { Suspense } from "react";
import type { Metadata } from "next";
import SpaceShell from "@/components/b2b/SpaceShell";

export const metadata: Metadata = { title: "Expert console" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <SpaceShell space="expert">
      <Suspense fallback={null}>{children}</Suspense>
    </SpaceShell>
  );
}
