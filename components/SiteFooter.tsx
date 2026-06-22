/** Simple footer with product name and MVP disclaimer. */
export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="container-page flex flex-col items-center justify-between gap-3 py-8 text-sm text-slate-500 sm:flex-row">
        <p>
          &copy; {new Date().getFullYear()} ClearedPath AI. All rights reserved.
        </p>
        <p className="text-slate-400">
          Reports are AI-generated guidance, not a guarantee of employment.
        </p>
      </div>
    </footer>
  );
}
