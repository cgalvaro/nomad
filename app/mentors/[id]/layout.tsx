import { mentorIds } from "@/lib/static-params";

// Static export (GitHub Pages): the pages are client components, so the params are declared in this server layout.


export function generateStaticParams() {
  return mentorIds().map((id) => ({ id }));
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
