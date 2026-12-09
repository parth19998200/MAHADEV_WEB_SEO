import Image from "next/image";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <a
      href="https://mahadevweb.space"
      aria-label="Mahadev Web home"
      className={`flex items-center gap-3 transition-transform duration-300 hover:scale-[1.03] ${className}`}
    >
      <Image
        src="/logo-nav.jpg"
        alt="Mahadev Web logo"
        title="Mahadev Web — SEO Audit"
        width={42}
        height={42}
        unoptimized
        className="w-10 h-10 object-contain rounded-xl mix-blend-multiply dark:mix-blend-normal dark:bg-white/95 dark:p-0.5"
        priority
      />
      <span className="font-outfit font-extrabold text-xl sm:text-2xl tracking-tight text-slate-900 dark:text-white">
        Mahadev <span className="text-sky-700 dark:text-sky-400">Web</span>
      </span>
    </a>
  );
}
