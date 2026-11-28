import Link from "next/link";

/** Slim header for the public partner pages (/office, /employer). */
export default function PublicHeader({ current }: { current: "office" | "employer" }) {
  const item = (href: string, label: string, on: boolean) => (
    <Link href={href} className={`whitespace-nowrap rounded-md px-2.5 py-1.5 text-[13px] transition hover:text-ink ${on ? "font-semibold text-ink" : "text-ink-3"}`}>
      {label}
    </Link>
  );
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-card/85 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 lg:px-8">
        <Link href="/" className="text-[17px] font-semibold tracking-[-0.03em] text-ink" aria-label="Nomad home">
          Nomad
        </Link>
        <span className="chip border-line text-ink-3">Demo data</span>
        <nav className="ml-auto flex items-center gap-1" aria-label="Partner pages">
          {item("/office", "University panel", current === "office")}
          {item("/employer", "Employer workspace", current === "employer")}
          <Link href="/" className="ml-1 hidden whitespace-nowrap rounded-md px-2.5 py-1.5 text-[13px] text-ink-3 transition hover:text-ink sm:block">
            Back to Nomad
          </Link>
        </nav>
      </div>
    </header>
  );
}
