"use client";

import Link from "next/link";
import {
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  Check,
  Rocket,
  ArrowUp,
} from "lucide-react";
import { Logo } from "./Logo";

const GUJARAT_CITIES = [
  "Bhavnagar",
  "Ahmedabad",
  "Surat",
  "Rajkot",
  "Vadodara",
  "Gandhinagar",
];

const CAPABILITIES = [
  "100/100 Speed Next.js Websites",
  "Full-Site Screaming Frog Audits",
  "Real Google & AI Keyword Research",
  "Technical & Local SEO (Bhavnagar)",
  "XML Sitemaps, Schema & Security",
];

const FOOTER_NAV = [
  { href: "/", label: "SEO Audit" },
  { href: "/keywords", label: "Keyword Research" },
  { href: "/tools", label: "24 SEO Tools" },
  { href: "https://mahadevweb.co.in/about", label: "About", external: true },
  { href: "https://mahadevweb.co.in/services", label: "Services", external: true },
  { href: "https://mahadevweb.co.in/contact", label: "Contact", external: true },
];

export function SiteFooter({ showAuditCta = false }: { showAuditCta?: boolean }) {
  const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "support@mahadevweb.co.in";
  const phone = "+91 82006 91999";
  const whatsappNumber = "918200691999";
  const mapsUrl = "https://maps.app.goo.gl/5awsRCrM3qDmKabV8";
  const fullAddress = "Bhagvati Circle, Kaliyabid Area, Bhavnagar, Gujarat 364001, India";

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="w-full relative mt-10 pt-10 pb-12 border-t border-sky-200/60 bg-[#f0f7fa] dark:border-sky-900/50 dark:bg-slate-950/85 print:hidden">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        {/* Top Callout Card matching original Mahadev Web */}
        <div className="mb-14">
          <div className="relative overflow-hidden bg-white dark:bg-slate-900/90 rounded-[32px] p-8 sm:p-10 border border-sky-100 dark:border-sky-900/50 shadow-lg shadow-sky-900/5 flex flex-col md:flex-row items-center justify-between gap-6">
            <div
              aria-hidden="true"
              className="mw-dot-grid absolute inset-0 opacity-35 pointer-events-none"
            />
            <div className="relative z-10 text-center md:text-left">
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-sky-500/10 text-sky-700 dark:text-sky-300 text-xs font-bold mb-2">
                <span className="w-2 h-2 rounded-full bg-sky-500 animate-ping" />
                <span>Bhagvati Circle Studio • Bhavnagar, Gujarat</span>
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white font-outfit">
                Ready to build something extraordinary?
              </h3>
            </div>
            <div className="relative z-10 flex flex-wrap justify-center gap-3">
              {showAuditCta ? (
                <Link
                  href="/"
                  className="mw-shine px-7 py-3.5 bg-sky-700 hover:bg-sky-800 text-white rounded-full font-bold text-xs shadow-lg shadow-sky-700/25 transition-colors inline-flex items-center gap-2"
                >
                  <span>Run Full Site Audit</span>
                  <Rocket className="w-3.5 h-3.5" />
                </Link>
              ) : (
                <a
                  href="https://mahadevweb.co.in/contact"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mw-shine px-7 py-3.5 bg-sky-700 hover:bg-sky-800 text-white rounded-full font-bold text-xs shadow-lg shadow-sky-700/25 transition-colors inline-flex items-center gap-2"
                >
                  <span>Start Project</span>
                  <Rocket className="w-3.5 h-3.5" />
                </a>
              )}
              <a
                href={`https://wa.me/${whatsappNumber}?text=Hello%20Mahadev%20Web,%20I%20want%20to%20discuss%20a%20website%20or%20SEO.`}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="px-6 py-3.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 rounded-full font-bold text-xs transition-colors flex items-center gap-2 dark:bg-emerald-950/50 dark:border-emerald-800 dark:text-emerald-300"
              >
                <MessageCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>WhatsApp Chat</span>
              </a>
            </div>
          </div>
        </div>

        {/* 4 Columns matching original Mahadev Web */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-sky-200/60 dark:border-sky-900/50">
          {/* Column 1: Brand & Studio */}
          <div className="lg:col-span-4 flex flex-col items-start">
            <Logo />
            <p className="text-gray-600 dark:text-slate-300 text-sm mt-4 leading-relaxed mb-5">
              High-performance Next.js web development, interactive UI/UX, and Local SEO studio led
              by <strong>Parth Chauhan</strong> in{" "}
              <strong>Bhagvati Circle, Bhavnagar, Gujarat</strong>.
            </p>
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="text-xs font-bold text-sky-700 dark:text-sky-300 bg-white dark:bg-slate-900 hover:bg-sky-50 px-4 py-2.5 rounded-xl border border-sky-200 dark:border-sky-800 shadow-sm flex items-center gap-2 transition-colors"
            >
              <MapPin className="w-3.5 h-3.5 text-sky-500 flex-shrink-0" />
              <span>{fullAddress}</span>
            </a>
            <div className="flex flex-wrap gap-1.5 mt-4">
              {GUJARAT_CITIES.map((city) => (
                <span
                  key={city}
                  className="text-[11px] font-semibold text-gray-600 dark:text-slate-300 bg-white/85 dark:bg-slate-900/80 px-2.5 py-1 rounded-full border border-sky-100 dark:border-sky-900/50"
                >
                  {city}
                </span>
              ))}
            </div>
          </div>

          {/* Column 2: Navigation */}
          <div className="lg:col-span-2">
            <h4 className="font-outfit font-extrabold text-xs text-sky-700 dark:text-sky-400 uppercase tracking-widest mb-4">
              Navigation
            </h4>
            <ul className="space-y-2.5 text-sm font-semibold">
              {FOOTER_NAV.map((l) => (
                <li key={l.href}>
                  {l.external ? (
                    <a
                      href={l.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-gray-600 dark:text-slate-300 hover:text-sky-700 dark:hover:text-sky-400 transition-colors inline-block"
                    >
                      {l.label}
                    </a>
                  ) : (
                    <Link
                      href={l.href}
                      className="text-gray-600 dark:text-slate-300 hover:text-sky-700 dark:hover:text-sky-400 transition-colors inline-block"
                    >
                      {l.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Capabilities */}
          <div className="lg:col-span-3">
            <h4 className="font-outfit font-extrabold text-xs text-sky-700 dark:text-sky-400 uppercase tracking-widest mb-4">
              Capabilities
            </h4>
            <ul className="space-y-2.5 text-xs text-gray-600 dark:text-slate-300 font-medium">
              {CAPABILITIES.map((cap) => (
                <li key={cap} className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-sky-500 flex-shrink-0" />
                  <span>{cap}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Direct Contact */}
          <div className="lg:col-span-3">
            <h4 className="font-outfit font-extrabold text-xs text-sky-700 dark:text-sky-400 uppercase tracking-widest mb-4">
              Direct Contact
            </h4>
            <ul className="space-y-2.5 text-xs text-gray-600 dark:text-slate-300 font-medium mb-5">
              <li className="font-bold text-gray-900 dark:text-white text-sm">
                Parth Chauhan • Founder
              </li>
              <li>
                <a
                  href={`tel:${phone.replace(/\s/g, "")}`}
                  className="hover:text-sky-700 transition-colors font-bold text-sm text-sky-700 dark:text-sky-400 flex items-center gap-2"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>{phone}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${email}`}
                  className="hover:text-sky-500 transition-colors break-all flex items-center gap-2"
                >
                  <Mail className="w-3.5 h-3.5 text-sky-500 flex-shrink-0" />
                  <span>{email}</span>
                </a>
              </li>
              <li className="text-[11px] text-gray-700 dark:text-slate-400">
                Mon – Sat: 9:00 AM – 8:00 PM IST
              </li>
            </ul>

            <div className="flex gap-2.5">
              <a
                href={`https://wa.me/${whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer nofollow"
                aria-label="WhatsApp"
                title="WhatsApp"
                className="w-9 h-9 rounded-xl bg-white dark:bg-slate-900 hover:bg-sky-50 border border-sky-200 dark:border-sky-800 text-emerald-500 flex items-center justify-center transition-all hover:-translate-y-0.5 shadow-sm"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
              <a
                href={`tel:${phone.replace(/\s/g, "")}`}
                aria-label="Call Us"
                title="Call Us"
                className="w-9 h-9 rounded-xl bg-white dark:bg-slate-900 hover:bg-sky-50 border border-sky-200 dark:border-sky-800 text-sky-600 flex items-center justify-center transition-all hover:-translate-y-0.5 shadow-sm"
              >
                <Phone className="w-3.5 h-3.5" />
              </a>
              <a
                href={`mailto:${email}`}
                aria-label="Email Us"
                title="Email Us"
                className="w-9 h-9 rounded-xl bg-white dark:bg-slate-900 hover:bg-sky-50 border border-sky-200 dark:border-sky-800 text-sky-600 flex items-center justify-center transition-all hover:-translate-y-0.5 shadow-sm"
              >
                <Mail className="w-3.5 h-3.5" />
              </a>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer nofollow"
                aria-label="Google Maps"
                title="Google Maps"
                className="w-9 h-9 rounded-xl bg-white dark:bg-slate-900 hover:bg-sky-50 border border-sky-200 dark:border-sky-800 text-rose-500 flex items-center justify-center transition-all hover:-translate-y-0.5 shadow-sm"
              >
                <MapPin className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs font-semibold text-gray-700 dark:text-slate-300">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1">
            <span>© {new Date().getFullYear()} Mahadev Web. Crafted by Parth Chauhan.</span>
            <span className="text-sky-700 dark:text-sky-400 font-bold">
              100% Code Ownership • Transparent Pricing
            </span>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-900 hover:bg-sky-500 hover:text-white border border-sky-200 dark:border-sky-800 rounded-full text-gray-700 dark:text-slate-200 transition-colors font-bold text-xs shadow-sm"
          >
            <span>Back to Top</span>
            <ArrowUp className="w-3 h-3" />
          </button>
        </div>
      </div>
    </footer>
  );
}
