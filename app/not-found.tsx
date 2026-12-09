import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center px-6 py-16">
      <div className="mw-glass-card rounded-[28px] p-8 sm:p-10 max-w-md w-full text-center space-y-4">
        <span className="inline-block rounded-full bg-sky-500/10 px-3.5 py-1 text-xs font-bold text-sky-700 dark:text-sky-300">
          404 • Page Not Found
        </span>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
          Page not found
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          The page you are looking for does not exist or has been moved.
        </p>
        <div className="pt-2">
          <Link
            href="/"
            className="mw-shine inline-flex items-center justify-center rounded-full bg-sky-700 hover:bg-sky-800 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-sky-700/25 transition-colors"
          >
            Back to SEO Audit
          </Link>
        </div>
      </div>
    </main>
  );
}
