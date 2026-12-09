# Mahadevweb SEO Audit

A fast, production-ready SEO Audit web application built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and **Cheerio**, designed for deployment on Vercel under **Mahadevweb** (`https://mahadevweb.space`).

## Features

- **22+ On-Page & Technical SEO Checks**:
  - **Meta & Content**: Title tag length, meta description length, canonical link, HTML `lang` attribute, mobile viewport meta tag, and word count.
  - **Headings**: Single `<h1>` check and heading hierarchy order.
  - **Images**: Missing `alt` attributes (with count and first 5 `src` previews) and missing dimensions / lazy-loading.
  - **Links**: Internal/external link counts, empty or `#` links, and broken internal link checks (up to 20 internal links via parallel `HEAD` requests, max concurrency 5).
  - **Technical**: HTTPS usage, `/robots.txt`, `/sitemap.xml` (or robots.txt reference), `noindex` detection, server response time, and redirect chain length.
  - **Social & Icons**: Open Graph (`og:title`, `og:description`, `og:image`), Twitter/X card, and favicon.
  - **Optional PageSpeed Insights**: Mobile Performance, SEO, Accessibility, and Best Practices scores when `PAGESPEED_API_KEY` is configured.
- **Weighted 0–100 Score & Category Subtotals**: Color-coded radial gauge (green 80+, amber 50–79, red <50) with plain-English "How to fix" guidance.
- **Export & Share**: Copy a plain-text summary to clipboard or download the full JSON report.
- **Dark-Mode Friendly & Accessible**: System theme detection + manual toggle, keyboard focus states, and responsive layout.
- **SSRF & Abuse Protection**:
  - Allows only `http://` and `https://` URLs.
  - Resolves DNS and blocks private, loopback, link-local, and reserved IP ranges (initial request and every redirect target).
  - Manual redirect following (max 5 hops), 10s main page timeout, 5s subrequest timeout, 2 MB response size cap, and `text/html` enforcement.
  - In-memory rate limiter (10 requests/minute/IP) and 1-hour in-memory URL cache.

## Local Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables** (optional):
   Copy `.env.example` to `.env.local` and set values as needed:
   ```bash
   cp .env.example .env.local
   ```
   - `PAGESPEED_API_KEY`: Optional Google PageSpeed Insights API key.
   - `NEXT_PUBLIC_CONTACT_EMAIL`: Contact email for the footer CTA (defaults to `contact@mahadevweb.space`).

3. **Run the development server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

4. **Production build check**:
   ```bash
   npm run build
   npm run start
   ```

## Deploy to Vercel

1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Import the project in the [Vercel Dashboard](https://vercel.com/new).
3. Add optional environment variables (`PAGESPEED_API_KEY`, `NEXT_PUBLIC_CONTACT_EMAIL`) in **Project Settings → Environment Variables**.
4. Deploy. Point your custom domain (`mahadevweb.space`) in **Project Settings → Domains**.

## Known Limitations

- **In-memory cache and rate limiter**: Both the 1-hour result cache (`lib/cache.ts`) and the 10 req/min rate limiter (`lib/rateLimit.ts`) are stored in process memory. They **reset on server restart** and are **not shared across multiple serverless instances** on Vercel. For multi-instance persistence, replace them with Redis (e.g., Upstash Redis).
- **Static HTML parsing**: Audits use `fetch` + `cheerio`, so content injected purely via client-side JavaScript after initial page load is not executed.
- **Link checking cap**: Broken internal link checks are capped at the first 20 unique internal URLs per page to keep audits fast.
- **Bot protection**: Websites behind strict WAFs or bot challenges (such as Cloudflare Turnstile) may block automated `fetch` requests and return an unreachable error.
