# JapiKit — 100% Client-Side Browser Tools Hub

**JapiKit** is a standalone, zero-dependency static web platform offering **49+ fast browser-based tools** across Business Documents, Financial & Tax Calculators, PDF & Image Utilities, QR & Barcode Makers, Text Utilities, Education Calculators, and an interactive Deal / Receipt / Quotation / Handover Summary Card Builder with Auto-QR.

Everything executes **100% locally inside the user’s browser**—no mandatory logins, no backend database, and zero server file uploads.

---

## Key Features

- **49+ Client-Side Browser Tools (6 Categories):**
  - **Business Tools (10 + Deal Card Builder):** Invoice, Proforma Invoice, Quotation, Payment Receipt, Estimate, Purchase Order, Delivery Challan, Salary Slip, Freelance Contract, Rent Receipt, and the homepage Deal Card Builder (Deal, Receipt, Quotation, and Handover modes with UPI Auto-QR).
  - **Financial & Tax Calculators (10 — 100% Free Forever):** GST (Exclusive/Inclusive + CGST/SGST vs. IGST), EMI, Percentage, Profit Margin, Discount, Salary (CTC to In-Hand), Age, Loan Prepayment, Compound Interest, and India Income Tax Regime comparison.
  - **PDF & Image Tools (9 — Zero Server Uploads):** JPG to PDF, PDF Merger, PDF Compressor, PDF Splitter, Image Compressor, Image Resizer, Passport Photo Maker (35×45mm, 2×2in, A4 & 4×6 print sheets), PNG to JPG, and Image to JPG.
  - **QR & Utility Tools (7):** Static QR, NPCI UPI Payment QR, WiFi QR, Code 128/EAN-13 Barcodes, plus 100% free Web Crypto Password Generator, Random Number Generator, and RFC 4122 v4 UUID Generator.
  - **Text Tools (8 — 100% Free Forever):** Word Counter, Character Counter, Case Converter, Text Repeater, Duplicate Line Remover, Fancy Text Generator, Lorem Ipsum Generator, and Text Sorter.
  - **Education Tools (4 — 100% Free Forever):** CGPA Calculator, 4.0 GPA Calculator, Marks Calculator, and Study Time Calculator.
- **14 Built-In Languages (with Automatic `EN` Fallback):**
  - `EN`, `HI`, `ES`, `FR`, `DE`, `PT`, `JA`, `RU`, `IT`, `ID`, `ZH`, `KO`, `BN`, `TA` — synced across pages via `localStorage` (`japikit_lang`).
- **Two-Tier One-Time Pro Architecture (No Subscriptions):**
  - **Free Forever:** All Calculators, Education Tools, Text Tools, and Random/Code Generators remain 100% free with zero paywalls, alongside free previews and standard exports on Business, QR, and PDF/Image tools.
  - **Solo Pro (\$7 / ₹499 One-Time):** 1 Brand Profile (custom logo, authorized signature/stamp, brand accent), watermark-free exports, high-res logo QR & printable standees, A4/4×6 passport sheets, exact target-KB / 300 DPI presets, 25-file batch queue, and ad-free workspace.
  - **Agency / Team Pack (\$19 / ₹1,299 One-Time; \$12 / ₹800 upgrade from Solo Pro):** Everything in Solo Pro + Multi-Brand Switcher (up to 15 client/business profiles), Saved Client & Vendor Directory (up to 200 contacts), custom document numbering & payment terms presets, 1-click portable `.json` workspace export/import, and 50-file batch queue.
- **SEO, GEO & Legal Ready:**
  - Complete `robots.txt`, `sitemap.xml` (73 canonical URLs), `llms.txt`, `favicon.svg`, `site.webmanifest`, custom `404.html`, structured JSON-LD (`WebApplication`, `Organization`, `Article`, `FAQPage`, `BreadcrumbList`), 10 SEO/GEO guides, and complete `/about`, `/faq`, `/blog`, `/privacy`, `/terms`, `/refund-policy`, and `/contact` pages.

---

## Quick Start (Local Development)

Requires **Node.js 18+** (zero `npm install` packages needed).

```bash
# Start local clean-URL dev server (http://127.0.0.1:8080)
npm start

# Run full repository QA & production readiness validation
npm run check
```

---

## Configuring Your Production Domain

Before deploying to production, replace the placeholder domain (`https://japikit.com`) and support email (`japikitconverter@gmail.com`) across all HTML, JSON-LD, `sitemap.xml`, `robots.txt`, and `llms.txt` files in one command:

```bash
npm run set-domain -- https://your-production-domain.com japikitconverter@gmail.com
npm run check
```

---

## Deployment

JapiKit is a pure static site with clean folder-based URLs (`/invoice-generator/index.html`, `/privacy/index.html`, etc.) and works out of the box on any static host:

- **GitHub Pages:** Push to `main` and enable **Settings → Pages → Source: GitHub Actions**. The included `.github/workflows/deploy-pages.yml` and `.nojekyll` handle publishing automatically.
- **Netlify:** Connect the GitHub repository—`netlify.toml` configures security headers, immutable asset caching, and `404.html`.
- **Vercel:** Import the GitHub repository—`vercel.json` configures `cleanUrls`, headers, and static routing.
- **Cloudflare Pages:** Connect the repo with build command *(none)* and output directory `.`—`_headers` applies production security and cache headers automatically.

---

## Repository Structure

```text
.
├── index.html                  # Homepage, Hero & Deal Card Builder
├── tool.html                   # All Tools Directory
├── 404.html                    # Custom branded 404 fallback
├── favicon.svg                 # Brand SVG favicon
├── site.webmanifest            # PWA web manifest
├── robots.txt                  # Search & AI crawler rules
├── sitemap.xml                 # Canonical XML sitemap (73 URLs)
├── llms.txt                    # AI/LLM platform index
├── assets/                     # Shared CSS, 14-language i18n, Pro/Agency & tool engines
├── <tool-slug>/index.html      # 48 dedicated tool pages
├── blog/                       # Blog hub + 6 in-depth guides
├── guides/                     # 10 high-intent SEO & GEO guides
├── about/ faq/ contact/        # Platform info & support pages
├── privacy/ terms/ refund-policy/ # Legal & payment-gateway compliance pages
├── scripts/                    # Zero-dependency dev server, repo verifier & domain updater
├── .github/                    # GitHub Actions CI, Pages deploy & issue/PR templates
├── netlify.toml / vercel.json / _headers
```

---

## Non-Advisory Notice

JapiKit provides browser-based calculators, document generators, and utility tools for general informational and operational convenience only. Outputs do not constitute legal, tax, accounting, financial, or professional advice; please verify all calculations, tax rules, and documents independently before use.

## License

Released under the [MIT License](LICENSE).
