# Contributing to JapiKit

Thank you for contributing to JapiKit! Because JapiKit is a 100% client-side, zero-upload static web platform, please follow these conventions so every change stays fast, private, and production-ready.

## Core Principles

1. **100% Client-Side Privacy:** Never add backend file uploads, remote storage of user documents, or mandatory login walls. All calculations, document previews, PDF/image operations, and QR generation must run locally in the browser.
2. **Standalone JapiKit Branding:** Keep all copy, URLs, and metadata strictly scoped to JapiKit.
3. **14-Language Support (`EN` Fallback):** Whenever adding UI labels, wire `data-i18n` attributes and add translations across all 14 languages (`en`, `hi`, `es`, `fr`, `de`, `pt`, `ja`, `ru`, `it`, `id`, `zh`, `ko`, `bn`, `ta`) in `assets/i18n-14.js` and merge them into `PLATFORM_I18N` in `assets/platform-shell.js`.
4. **Depth-Matched Relative Asset Paths:**
   - Root pages (`index.html`, `tool.html`): `assets/...`
   - 1-level subfolders (`invoice-generator/index.html`, `privacy/index.html`): `../assets/...`
   - 2-level subfolders (`guides/<slug>/index.html`, `blog/<slug>/index.html`): `../../assets/...`
5. **Keep Free Tools Free:** All Calculators, Education Tools, Text Tools, and Random/Code Generators remain 100% free forever with zero paywalls.
6. **Responsive & Accessible:** Ensure zero horizontal overflow at `375px–430px` mobile and `1280px+` desktop viewports.

## Local Workflow

```bash
# 1. Start the local dev server
npm start

# 2. Make your edits and test in the browser (mobile + desktop)

# 3. Run automated verification before committing
npm run check
```

## Adding a New Tool or Guide Page

1. Create `<slug>/index.html` (or `guides/<slug>/index.html`) using the shared `platform-shell.css` + `tool-page.css` + `i18n-14.js` + `platform-shell.js` + `pro-manager.js` shell.
2. Include unique `<title>`, `<meta name="description">`, `<link rel="canonical">`, valid JSON-LD (`WebApplication` or `Article` + `FAQPage` + `BreadcrumbList`), `<link rel="icon" type="image/svg+xml" ...>`, and the global footer disclaimer (`data-i18n="footerDisclaimer"`).
3. Add the canonical URL to `sitemap.xml` and `llms.txt`.
4. Run `npm run check` and confirm zero errors before opening a Pull Request.
