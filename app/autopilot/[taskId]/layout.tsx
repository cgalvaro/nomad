import { taskIds } from "@/lib/static-params";

// Static export (GitHub Pages): the pages are client components, so the params are declared in this server layout.


export function generateStaticParams() {
  return taskIds().map((taskId) => ({ taskId }));
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
