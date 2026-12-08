# Security Policy

## Client-Side Security Architecture

JapiKit is engineered as a **100% client-side static web platform**:

- **Zero Server File Uploads:** All invoices, contracts, PDFs, images, passport photos, QR codes, passwords, and calculator entries execute locally inside the user’s browser tab.
- **No Remote User Database:** Optional preferences, unlock tier state (`japikit_pro_tier_v1`), Agency brand profiles (`japikit_agency_brands_v1`), and Client & Vendor Directory records (`japikit_clients_v1`) are stored strictly in browser `localStorage` and can be exported/imported locally as `.json` files or cleared anytime.
- **Strict DOM Escaping:** User-supplied text rendered into document previews, dropdowns, and saved directory chips must be escaped (using `textContent` or HTML entity escaping) to prevent cross-site scripting (XSS).
- **Safe LocalStorage Access:** All `localStorage` reads/writes are wrapped in `try...catch` with schema validation so corrupted storage or restricted browsing modes fail gracefully.

## Reporting a Vulnerability

If you discover a security vulnerability (such as an XSS vector, unsafe HTML injection, open redirect, or broken CSP/header rule):

1. **Do not** open a public GitHub issue containing exploit details.
2. Email **japikitconverter@gmail.com** with the subject `[Security] JapiKit Vulnerability Report`.
3. Include the affected route/file, reproduction steps, and browser version.

We aim to acknowledge reports within **24–48 hours** and coordinate a timely fix.
