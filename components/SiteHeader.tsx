import Link from "next/link";

/** Top navigation bar shown on every page. */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy-900 text-sm font-bold text-white">
            CP
          </span>
          <span className="text-lg font-semibold tracking-tight text-navy-900">
            ClearedPath <span className="text-accent-600">AI</span>
          </span>
        </Link>

        <nav className="flex items-center gap-6">
          <Link
            href="/#pricing"
            className="hidden text-sm font-medium text-slate-600 transition hover:text-navy-900 sm:block"
          >
            Pricing
          </Link>
          <Link href="/analyze" className="btn-primary px-4 py-2">
            Analyze a Job
          </Link>
        </nav>
      </div>
    </header>
  );
}
