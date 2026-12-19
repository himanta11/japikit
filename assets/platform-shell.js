/* ==========================================================================
   JapiKit Phase 1 — Shared Tools Catalog, Dropdown Navigation,
   Live Search Filter & 5-Language Platform i18n (EN / HI / ES / FR / DE)
   ========================================================================== */
(function () {
  "use strict";

  // =========================================================================
  // CENTRALIZED FRONTEND INPUT SANITIZER & SAFE STORAGE HELPER (XSS DEFENSE)
  // =========================================================================
  const JK_SANITIZE = {
    escapeHtml(str) {
      return String(str == null ? "" : str)
        .replace(/\0/g, "")
        .replace(/[&<>"'`]/g, (m) => ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
          "`": "&#96;"
        }[m]));
    },
    stripScripts(str, maxLen = 4000) {
      return String(str == null ? "" : str)
        .replace(/\0/g, "")
        .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
        .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "")
        .replace(/<\/?(?:iframe|object|embed|svg|math|form|input|button|meta|link|base)\b[^>]*>/gi, "")
        .replace(/\bon[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
        .replace(/\b(?:javascript|vbscript)\s*:/gi, "")
        .replace(/\bdata\s*:\s*(?:text\/html|image\/svg\+xml)/gi, "")
        .slice(0, maxLen);
    },
    sanitizeUrl(rawUrl, fallback = "") {
      const cleaned = String(rawUrl == null ? "" : rawUrl).replace(/[\u0000-\u001F\u007F]/g, "").trim();
      if (!cleaned) return fallback;
      const compact = cleaned.replace(/\s+/g, "").toLowerCase();
      if (/^(?:javascript|vbscript|file|blob):/.test(compact)) return fallback;
      if (/^data:(?:text\/html|image\/svg\+xml|application\/javascript)/.test(compact)) return fallback;
      if (/^(?:https?:\/\/|mailto:|tel:|upi:\/\/|wifi:)/i.test(cleaned)) {
        return cleaned.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "").slice(0, 2048);
      }
      if (/^[a-z0-9.-]+\.[a-z]{2,}(?:\/.*)?$/i.test(cleaned)) {
        return ("https://" + cleaned).slice(0, 2048);
      }
      return fallback;
    },
    sanitizeColor(hex, fallback = "#0284c7") {
      const s = String(hex || "").trim();
      return /^#[0-9a-fA-F]{6}$/.test(s) ? s : fallback;
    },
    sanitizeImageDataUrl(url, maxLen = 1500000) {
      const s = String(url || "").trim();
      if (!s || s.length > maxLen) return "";
      return /^data:image\/(?:png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(s) ? s : "";
    },
    safeStorageGet(key, fallback = "") {
      try { const v = localStorage.getItem(key); return v == null ? fallback : v; } catch { return fallback; }
    },
    safeStorageSet(key, val) {
      try { localStorage.setItem(key, String(val)); return true; } catch { return false; }
    },
    safeStorageRemove(key) {
      try { localStorage.removeItem(key); return true; } catch { return false; }
    }
  };
  window.JK_SANITIZE = JK_SANITIZE;

  const TOOLS_CATALOG = [
    // ---- 1. Business Tools (10 Dedicated Live Pages) ----
    { id: "invoice-generator", name: "Invoice Generator", category: "Business Tools", catKey: "business", icon: "🧾", desc: "Create crisp client invoices with tax, discount & UPI QR.", href: "/invoice-generator/", isLive: true, keywords: "bill billing invoice gst tax freelance client payment", popular: true, featured: true },
    { id: "proforma-invoice-generator", name: "Proforma Invoice Generator", category: "Business Tools", catKey: "business", icon: "📄", desc: "Issue preliminary proforma bills with shipping & tax.", href: "/proforma-invoice-generator/", isLive: true, keywords: "proforma preliminary invoice export estimate advance" },
    { id: "quotation-generator", name: "Quotation Generator", category: "Business Tools", catKey: "business", icon: "💼", desc: "Send itemized quotations & convert to Invoice in 1 click.", href: "/quotation-generator/", isLive: true, keywords: "quote quotation proposal pricing estimate upi qr", popular: true, featured: true },
    { id: "payment-receipt-generator", name: "Payment Receipt Generator", category: "Business Tools", catKey: "business", icon: "✅", desc: "Generate instant fee & payment receipts with auto balance.", href: "/payment-receipt-generator/", isLive: true, keywords: "receipt fee tuition paid balance utr upi acknowledgement", popular: true, featured: true },
    { id: "estimate-generator", name: "Estimate Generator", category: "Business Tools", catKey: "business", icon: "📊", desc: "Draft itemized labor, material & contingency estimates.", href: "/estimate-generator/", isLive: true, keywords: "estimate cost project budget quotation labor material" },
    { id: "purchase-order-generator", name: "Purchase Order Generator", category: "Business Tools", catKey: "business", icon: "📦", desc: "Create structured vendor POs with SKUs & sign-off.", href: "/purchase-order-generator/", isLive: true, keywords: "po purchase order supplier vendor procurement sku" },
    { id: "delivery-challan-generator", name: "Delivery Challan Generator", category: "Business Tools", catKey: "business", icon: "🚚", desc: "Document dispatched goods, vehicle info & sign-off.", href: "/delivery-challan-generator/", isLive: true, keywords: "delivery challan dispatch goods transport handover", recent: true },
    { id: "salary-slip-generator", name: "Salary Slip Generator", category: "Business Tools", catKey: "business", icon: "💳", desc: "Produce monthly payslips with Gross, Deductions & Net Pay.", href: "/salary-slip-generator/", isLive: true, keywords: "salary slip payslip payroll hr employee wage", recent: true },
    { id: "freelance-contract-generator", name: "Freelance Contract Generator", category: "Business Tools", catKey: "business", icon: "🤝", desc: "Lock deliverables, revisions, IP & NDA clauses cleanly.", href: "/freelance-contract-generator/", isLive: true, keywords: "freelance contract scope agreement deliverables revisions nda ip", featured: true },
    { id: "rent-receipt-generator", name: "Rent Receipt Generator", category: "Business Tools", catKey: "business", icon: "🏠", desc: "Generate HRA rent receipts with revenue stamp box.", href: "/rent-receipt-generator/", isLive: true, keywords: "rent receipt hra landlord tenant house pan stamp" },
    { id: "letterhead-offer-letter-maker", name: "Letterhead & Offer Letter Maker", category: "Business Tools", catKey: "business", icon: "📄", desc: "Create Offer Letters, Experience Certs & Letterheads in A4 PDF.", href: "/letterhead-offer-letter-maker/", isLive: true, keywords: "letterhead offer letter experience certificate relieving hr" },
    { id: "visiting-card-maker", name: "Visiting Card & ID Card Maker", category: "Business Tools", catKey: "business", icon: "🪪", desc: "Design 3.5×2in business cards with QR & 10-up A4 sheet PDF.", href: "/visiting-card-maker/", isLive: true, keywords: "visiting card business card id badge a4 sheet qr" },
    { id: "gstin-validator", name: "GSTIN Validator & State Codes", category: "Business Tools", catKey: "business", icon: "🏛️", desc: "Validate 15-digit Indian GSTIN checksum & 38 state codes.", href: "/gstin-validator/", isLive: true, keywords: "gstin validator checksum indian state code pan" },

    // ---- 2. Calculators (10 Dedicated Live Pages) ----
    { id: "gst-calculator", name: "GST Calculator", category: "Calculators", catKey: "calculators", icon: "🧮", desc: "Add or remove GST (5%, 12%, 18%, 28%) with CGST/SGST & IGST.", href: "/gst-calculator/", isLive: true, keywords: "gst tax cgst sgst igst india billing calculator", popular: true, featured: true },
    { id: "emi-calculator", name: "EMI Calculator", category: "Calculators", catKey: "calculators", icon: "🏦", desc: "Calculate monthly loan EMIs, interest & amortization schedule.", href: "/emi-calculator/", isLive: true, keywords: "emi home loan car loan monthly installment interest", popular: true },
    { id: "percentage-calculator", name: "Percentage Calculator", category: "Calculators", catKey: "calculators", icon: "％", desc: "Solve X% of Y, ratios & percentage increase/decrease fast.", href: "/percentage-calculator/", isLive: true, keywords: "percent percentage increase decrease ratio math" },
    { id: "profit-margin-calculator", name: "Profit Margin Calculator", category: "Calculators", catKey: "calculators", icon: "📈", desc: "Find gross profit, margin %, markup % & target selling price.", href: "/profit-margin-calculator/", isLive: true, keywords: "profit margin markup pricing business ecommerce", featured: true },
    { id: "discount-calculator", name: "Discount Calculator", category: "Calculators", catKey: "calculators", icon: "🏷️", desc: "Compute final sale price, stacked discounts & instant savings.", href: "/discount-calculator/", isLive: true, keywords: "discount sale off price savings coupon" },
    { id: "salary-calculator", name: "Salary Calculator", category: "Calculators", catKey: "calculators", icon: "💰", desc: "Convert Annual CTC to Monthly In-Hand pay with PF & tax.", href: "/salary-calculator/", isLive: true, keywords: "salary ctc in-hand take home pay breakdown" },
    { id: "age-calculator", name: "Age Calculator", category: "Calculators", catKey: "calculators", icon: "🎂", desc: "Calculate exact age in years, months, days & birthday countdown.", href: "/age-calculator/", isLive: true, keywords: "age dob birthday years months days" },
    { id: "loan-calculator", name: "Loan Calculator", category: "Calculators", catKey: "calculators", icon: "📋", desc: "Compare loan schedules & extra monthly prepayment savings.", href: "/loan-calculator/", isLive: true, keywords: "loan personal business interest amortization prepayment" },
    { id: "compound-interest-calculator", name: "Compound Interest Calculator", category: "Calculators", catKey: "calculators", icon: "🌱", desc: "Project compound growth with frequency, SIP & yearly table.", href: "/compound-interest-calculator/", isLive: true, keywords: "compound interest sip investment wealth growth", recent: true },
    { id: "income-tax-calculator", name: "Income Tax Calculator", category: "Calculators", catKey: "calculators", icon: "🏛️", desc: "Compare New vs. Old Tax Regime with slabs, 80C/HRA & 4% cess.", href: "/income-tax-calculator/", isLive: true, keywords: "income tax slab deduction regime fy 80c hra nps" },
    { id: "sip-calculator", name: "SIP & Mutual Fund Calculator", category: "Calculators", catKey: "calculators", icon: "📈", desc: "Calculate Monthly SIP, Step-Up SIP & Lumpsum wealth growth.", href: "/sip-calculator/", isLive: true, keywords: "sip mutual fund step up lumpsum return calculator india" },

    // ---- 3. PDF & Image Tools (9 Dedicated Live Pages) ----
    { id: "jpg-to-pdf-converter", name: "JPG to PDF Converter", category: "PDF & Image Tools", catKey: "pdf-image", icon: "🖼️", desc: "Combine JPG images into a clean A4 PDF locally in browser.", href: "/jpg-to-pdf-converter/", isLive: true, keywords: "jpg jpeg image to pdf convert document", popular: true },
    { id: "pdf-merger", name: "PDF Merger", category: "PDF & Image Tools", catKey: "pdf-image", icon: "📎", desc: "Merge and reorder multiple PDF files into one locally.", href: "/pdf-merger/", isLive: true, keywords: "pdf merge combine join files" },
    { id: "pdf-compressor", name: "PDF Compressor", category: "PDF & Image Tools", catKey: "pdf-image", icon: "🗜️", desc: "Compress PDF file size locally with before/after stats.", href: "/pdf-compressor/", isLive: true, keywords: "pdf compress shrink reduce size optimize", popular: true },
    { id: "pdf-splitter", name: "PDF Splitter", category: "PDF & Image Tools", catKey: "pdf-image", icon: "✂️", desc: "Extract exact pages or custom ranges from any PDF.", href: "/pdf-splitter/", isLive: true, keywords: "pdf split extract pages separate" },
    { id: "image-compressor", name: "Image Compressor", category: "PDF & Image Tools", catKey: "pdf-image", icon: "⚡", desc: "Shrink JPG, PNG & WebP weight with live quality preview.", href: "/image-compressor/", isLive: true, keywords: "image compress photo optimize web kb mb", featured: true },
    { id: "image-resizer", name: "Image Resizer", category: "PDF & Image Tools", catKey: "pdf-image", icon: "📐", desc: "Resize images by pixels or % with aspect-ratio lock.", href: "/image-resizer/", isLive: true, keywords: "image resize dimensions width height crop" },
    { id: "passport-photo-maker", name: "Passport Photo Maker", category: "PDF & Image Tools", catKey: "pdf-image", icon: "🪪", desc: "Format 35×45mm & 2×2in passport photos + 4×6 sheets.", href: "/passport-photo-maker/", isLive: true, keywords: "passport photo visa id print sheet", recent: true },
    { id: "png-to-jpg-converter", name: "PNG to JPG Converter", category: "PDF & Image Tools", catKey: "pdf-image", icon: "🔄", desc: "Convert transparent PNGs to JPG with custom fill color.", href: "/png-to-jpg-converter/", isLive: true, keywords: "png to jpg jpeg convert image" },
    { id: "image-to-jpg-converter", name: "Image to JPG Converter", category: "PDF & Image Tools", catKey: "pdf-image", icon: "🖼️", desc: "Turn WebP, PNG, BMP or GIF images into standard JPG.", href: "/image-to-jpg-converter/", isLive: true, keywords: "image to jpg webp bmp convert" },
    { id: "pdf-to-jpg-converter", name: "PDF to JPG / PNG Converter", category: "PDF & Image Tools", catKey: "pdf-image", icon: "🖼️", desc: "Render PDF pages to JPG or PNG locally at 150 or 300 DPI.", href: "/pdf-to-jpg-converter/", isLive: true, keywords: "pdf to jpg png image converter offline 150 300 dpi" },
    { id: "exam-photo-signature-resizer", name: "Exam Photo & Signature Resizer", category: "PDF & Image Tools", catKey: "pdf-image", icon: "🪪", desc: "Resize photos (20KB/50KB) & signatures (10-20KB) for SSC/UPSC.", href: "/exam-photo-signature-resizer/", isLive: true, keywords: "exam photo signature resizer 20kb 50kb ssc upsc banking" },
    { id: "name-date-on-photo", name: "Name & Date on Photo", category: "PDF & Image Tools", catKey: "pdf-image", icon: "🪪", desc: "Add Name & Date of Photo (DOP) strip onto passport/exam photos.", href: "/name-date-on-photo/", isLive: true, keywords: "name date dop passport photo ssc dsssb strip", recent: true },
    { id: "signature-background-cleaner", name: "Signature Background Cleaner", category: "PDF & Image Tools", catKey: "pdf-image", icon: "✍️", desc: "Convert dim paper signatures into crisp white or transparent PNGs.", href: "/signature-background-cleaner/", isLive: true, keywords: "signature background cleaner transparent white png scan", recent: true },
    { id: "id-card-a4-print", name: "ID Card A4 Print Sheet", category: "PDF & Image Tools", catKey: "pdf-image", icon: "📄", desc: "Arrange front & back ID cards at real size on an A4 PDF with watermark.", href: "/id-card-a4-print/", isLive: true, keywords: "id card a4 print front back kyc watermark pdf", recent: true },
    { id: "pdf-page-organizer", name: "PDF Page Organizer", category: "PDF & Image Tools", catKey: "pdf-image", icon: "📑", desc: "Rotate, delete, reorder & stamp page numbers on PDFs locally.", href: "/pdf-page-organizer/", isLive: true, keywords: "pdf rotate delete reorder page numbers organizer offline" },

    // ---- 4. Text Tools (8 Dedicated Live Pages) ----
    { id: "word-counter", name: "Word Counter", category: "Text Tools", catKey: "text", icon: "📝", desc: "Count words, sentences, paragraphs & reading time.", href: "/word-counter/", isLive: true, keywords: "word counter words count essay seo reading time", popular: true },
    { id: "character-counter", name: "Character Counter", category: "Text Tools", catKey: "text", icon: "🔤", desc: "Track exact character limits for bios, ads & meta tags.", href: "/character-counter/", isLive: true, keywords: "character counter length twitter meta limit" },
    { id: "case-converter", name: "Case Converter", category: "Text Tools", catKey: "text", icon: "Aa", desc: "Switch text between UPPERCASE, lowercase & Title Case.", href: "/case-converter/", isLive: true, keywords: "case converter uppercase lowercase title camel" },
    { id: "text-repeater", name: "Text Repeater", category: "Text Tools", catKey: "text", icon: "🔁", desc: "Repeat any phrase or line cleanly with custom separators.", href: "/text-repeater/", isLive: true, keywords: "text repeater repeat duplicate multiply string" },
    { id: "duplicate-line-remover", name: "Duplicate Line Remover", category: "Text Tools", catKey: "text", icon: "🧹", desc: "Deduplicate pasted lists and clean blank lines fast.", href: "/duplicate-line-remover/", isLive: true, keywords: "duplicate line remover dedupe unique list clean", recent: true },
    { id: "fancy-text-generator", name: "Fancy Text Generator", category: "Text Tools", catKey: "text", icon: "✨", desc: "Generate stylized Unicode fonts for social profiles.", href: "/fancy-text-generator/", isLive: true, keywords: "fancy text stylish font unicode bio instagram" },
    { id: "lorem-ipsum-generator", name: "Lorem Ipsum Generator", category: "Text Tools", catKey: "text", icon: "¶", desc: "Create clean placeholder paragraphs for UI mockups.", href: "/lorem-ipsum-generator/", isLive: true, keywords: "lorem ipsum dummy placeholder text design" },
    { id: "text-sorter", name: "Text Sorter", category: "Text Tools", catKey: "text", icon: "⇅", desc: "Sort text lines alphabetically A–Z, Z–A or by length.", href: "/text-sorter/", isLive: true, keywords: "text sorter alphabetize sort lines order" },

    // ---- 5. QR & Utility Tools (7 Dedicated Live Pages) ----
    { id: "qr-code-generator", name: "QR Code Generator", category: "QR & Utility Tools", catKey: "qr-utility", icon: "📱", desc: "Generate static QR codes for URLs, text, email & phone PNGs.", href: "/qr-code-generator/", isLive: true, keywords: "qr code generator scan url link png", popular: true, featured: true },
    { id: "upi-qr-generator", name: "UPI QR Generator", category: "QR & Utility Tools", catKey: "qr-utility", icon: "🇮🇳", desc: "Create instant UPI payment QR cards with preset ₹ amount.", href: "/upi-qr-generator/", isLive: true, keywords: "upi qr gpay phonepe paytm payment code", recent: true, featured: true },
    { id: "wifi-qr-generator", name: "WiFi QR Generator", category: "QR & Utility Tools", catKey: "qr-utility", icon: "📶", desc: "Let guests join WiFi with one quick camera scan (PNG).", href: "/wifi-qr-generator/", isLive: true, keywords: "wifi qr network ssid password scan", recent: true },
    { id: "barcode-generator", name: "Barcode Generator", category: "QR & Utility Tools", catKey: "qr-utility", icon: "║", desc: "Generate crisp Code128 and EAN-13 retail barcodes (PNG).", href: "/barcode-generator/", isLive: true, keywords: "barcode code128 ean sku inventory label" },
    { id: "password-generator", name: "Password Generator", category: "QR & Utility Tools", catKey: "qr-utility", icon: "🔐", desc: "Create strong cryptographic passwords with strength meter.", href: "/password-generator/", isLive: true, keywords: "password generator strong secure random key", recent: true },
    { id: "random-number-generator", name: "Random Number Generator", category: "QR & Utility Tools", catKey: "qr-utility", icon: "🎲", desc: "Pick unbiased random numbers within any custom range.", href: "/random-number-generator/", isLive: true, keywords: "random number rng lottery range picker" },
    { id: "uuid-generator", name: "UUID Generator", category: "QR & Utility Tools", catKey: "qr-utility", icon: "🆔", desc: "Generate single or bulk RFC-compliant v4 UUIDs instantly.", href: "/uuid-generator/", isLive: true, keywords: "uuid guid v4 developer unique id" },

    // ---- 6. Education Tools (6 Dedicated Live Pages) ----
    { id: "typing-speed-test", name: "Typing Speed Test", category: "Education Tools", catKey: "education", icon: "⌨️", desc: "5-level Govt exam typing test in 13 languages with live WPM, KDPH & sound.", href: "/typing-speed-test/", isLive: true, keywords: "typing speed test wpm kdph hindi assamese ssc exam mock", popular: true, recent: true, featured: true },
    { id: "cgpa-calculator", name: "CGPA Calculator", category: "Education Tools", catKey: "education", icon: "🎓", desc: "Convert semester grades and CGPA to percentage.", href: "/cgpa-calculator/", isLive: true, keywords: "cgpa sgpa college university grade percentage", recent: true, featured: true },
    { id: "gpa-calculator", name: "GPA Calculator", category: "Education Tools", catKey: "education", icon: "📚", desc: "Compute weighted 4.0 and 10.0 scale GPA accurately.", href: "/gpa-calculator/", isLive: true, keywords: "gpa credit hours academic grade point" },
    { id: "marks-calculator", name: "Marks Calculator", category: "Education Tools", catKey: "education", icon: "✏️", desc: "Total exam subject marks and overall division fast.", href: "/marks-calculator/", isLive: true, keywords: "marks exam score total student school" },
    { id: "study-time-calculator", name: "Study Time Calculator", category: "Education Tools", catKey: "education", icon: "⏱️", desc: "Plan daily study blocks and revision milestones.", href: "/study-time-calculator/", isLive: true, keywords: "study time schedule pomodoro exam planner" },
    { id: "edu-percentage-calculator", name: "Percentage Calculator", category: "Education Tools", catKey: "education", icon: "📊", desc: "Calculate exam marks percentage from obtained vs total.", href: "/percentage-calculator/", isLive: true, keywords: "education percentage marks exam score result" }
  ];

  window.JAPIKIT_TOOLS_CATALOG = TOOLS_CATALOG;

  const PLATFORM_I18N = {
    en: {
      navHome: "Home",
      navAllTools: "All Tools",
      navBusiness: "Business & GST",
      navCalculators: "Calculators",
      navPdfImage: "PDF & Image",
      navText: "Text Tools",
      navQrUtility: "QR & Utility Tools",
      navEducation: "Education Tools",
      navBlog: "Blog",
      navFaq: "FAQ",
      heroTitle: "Your All-in-One Privacy-First Browser Toolkit",
      heroDesc: "Fast, client-side PDF, image, document, and calculator utilities with zero sign-ups, zero server uploads, and seamless support for 14 global languages.",
      searchPlaceholder: "Search 56+ free tools (PDF, Invoice, GST, SIP, QR)...",
      secPopularTitle: "Popular Tools",
      secPopularSub: "Most-used free browser tools for freelancers, small businesses, and daily tasks.",
      secBusinessTitle: "Business Tools",
      secBusinessSub: "Generate clean invoices, quotations, receipts, salary slips, and freelance agreements in seconds.",
      secCalcTitle: "Calculator Tools",
      secCalcSub: "Fast, accurate calculators for GST, EMI, profit margins, discounts, loans, and tax planning.",
      secPdfTitle: "PDF & Image Tools",
      secPdfSub: "Convert, merge, compress, and resize PDFs and images cleanly inside your browser.",
      secRecentTitle: "Recently Added Tools",
      secRecentSub: "Fresh utilities across Text, QR & Utility, Business, and Education workflows.",
      secFeaturedTitle: "Featured Tools",
      secFeaturedSub: "Handpicked tools built for instant clarity, zero signup, and 1-click sharing.",
      secWhyTitle: "Why Choose JapiKit?",
      secWhySub: "Built for speed, privacy, and everyday simplicity — zero accounts or bloated subscriptions.",
      why1Title: "100% Browser-Based Privacy",
      why1Desc: "Your PDFs, invoices, images, and calculations stay 100% inside your browser with zero server uploads.",
      why2Title: "No Login Required",
      why2Desc: "Open any tool and get your output in seconds — no email verification walls or waiting.",
      why3Title: "Instant WhatsApp, QR & PDF",
      why3Desc: "Export crisp 1-page Print PDFs, high-res PNGs, UPI QR codes, and shareable links in one tap.",
      why4Title: "14 Built-In Languages",
      why4Desc: "Switch seamlessly across 14 global languages (EN, HI, ES, FR, DE, PT, JA, RU, IT, ID, ZH, KO, BN, TA) anytime.",
      secFaqTitle: "Frequently Asked Questions",
      secFaqSub: "Everything you need to know about JapiKit tools, privacy, and exports.",
      footerColPlatform: "Platform",
      footerColBusiness: "Business & Calculators",
      footerColUtility: "PDF, Text & QR Tools",
      footerColLegal: "Info & Legal",
      blogHeroKicker: "📚 Practical Guides & Playbooks",
      blogHeroTitle: "JapiKit Blog & Tool Guides",
      blogHeroSub: "Clear, actionable tutorials for freelancers, small businesses, students, and everyday workflows—linked straight to our free browser tools.",
      blogFilterAll: "All Guides",
      blogReadGuide: "Read Guide →",
      blogClassicGuidesTitle: "Scope & Deal Card Templates",
      blogRelatedTools: "Try These Free Tools",
      blogMoreGuides: "More Practical Guides",
      faqHeroKicker: "❓ Help & Answers",
      adSlotLabel: "Advertisement",
      adSlotNote: "Responsive AdSense-ready slot (reserved space • zero layout shift)",
      footerDisclaimer: "JapiKit provides client-side estimation and formatting utilities. Please verify all generated invoices, tax figures, and calculations before official or commercial use.",
      proBrandTitle: "Pro Brand Kit, Signature & Saved Profiles",
      proBrandHint: "Preview live for free • Export unbranded with Pro ($7 / ₹499)",
      proLogoLabel: "Company Logo",
      proSigLabel: "Authorized Signature / Stamp",
      proAccentLabel: "Brand Accent Color",
      proSaveDefaultsBtn: "💾 Save Business Defaults",
      proApplyDefaultsBtn: "⚡ Load Defaults",
      proSavedProfilesTitle: "Reusable Client / Vendor Profiles",
      proSaveProfileBtn: "+ Save Client Profile",
      proExportBackupBtn: "⬇ Export JSON",
      proImportBackupBtn: "⬆ Import JSON",
      proQrStudioTitle: "Pro Branding, Logo & Print Resolution",
      proQrColorsLabel: "Custom Foreground & Background Colors",
      proQrLogoLabel: "Center Brand / Shop Logo (Auto ECC-H)",
      proQrResLabel: "Export Resolution & Standee Layout",
      proContrastWarn: "Low contrast detected — scanners may fail. Use a dark foreground on a light background.",
      proStandeeLabel: "Printable 1-Page Standee Card",
      proPdfTargetTitle: "Pro Exact Target Size (KB / 300 DPI) & Batch",
      proPdfSheetTitle: "Multi-Copy Print Sheet (A4 / 4×6)",
      proFreePromoTitle: "100% Free Forever — Zero Paywalls or Watermarks",
      proFreePromoDesc: "Need branded invoices, custom UPI QR standees, or A4 passport photo sheets? Explore JapiKit Business & Pro tools.",
      proFreePromoBtn: "Explore Business & Pro Tools →"
    },
    hi: {
      navHome: "होम",
      navAllTools: "सभी टूल्स",
      navBusiness: "बिज़नेस टूल्स",
      navCalculators: "कैलकुलेटर",
      navPdfImage: "PDF और इमेज टूल्स",
      navText: "टेक्स्ट टूल्स",
      navQrUtility: "QR और यूटिलिटी टूल्स",
      navEducation: "एजुकेशन टूल्स",
      navBlog: "ब्लॉग",
      navFaq: "सवाल-जवाब",
      heroTitle: "बिज़नेस और रोज़मर्रा के काम के लिए मुफ़्त ऑनलाइन टूल्स",
      heroDesc: "इनवॉइस बनाएं, GST कैलकुलेट करें, QR कोड जनरेट करें, PDF कन्वर्ट करें और अपना दैनिक काम आसान बनाएं। सभी टूल्स एक जगह — बिना लॉगिन।",
      searchPlaceholder: "56+ मुफ़्त टूल्स खोजें (जैसे Invoice, GST, UPI QR, PDF, Word Counter)...",
      secPopularTitle: "लोकप्रिय टूल्स",
      secPopularSub: "फ़्रीलांसरों, छोटे बिज़नेस और रोज़ाना के काम के लिए सबसे ज़्यादा उपयोग किए जाने वाले टूल्स।",
      secBusinessTitle: "बिज़नेस टूल्स",
      secBusinessSub: "कुछ ही सेकंड में इनवॉइस, कोटेशन, रसीद, सैलरी स्लिप और फ़्रीलांस कॉन्ट्रैक्ट तैयार करें।",
      secCalcTitle: "कैलकुलेटर टूल्स",
      secCalcSub: "GST, EMI, प्रॉफ़िट मार्जिन, डिस्काउंट, लोन और टैक्स के लिए तेज़ व सटीक कैलकुलेटर।",
      secPdfTitle: "PDF और इमेज टूल्स",
      secPdfSub: "अपने ब्राउज़र में ही PDF और इमेज को कन्वर्ट, मर्ज, कंप्रेस और रीसाइज़ करें।",
      secRecentTitle: "हाल ही में जोड़े गए टूल्स",
      secRecentSub: "टेक्स्ट, QR, यूटिलिटी, बिज़नेस और एजुकेशन के नए स्मार्ट टूल्स।",
      secFeaturedTitle: "फ़ीचर्ड टूल्स",
      secFeaturedSub: "तुरंत स्पष्टता, बिना साइनअप और 1-क्लिक शेयरिंग के लिए चुनिंदा टूल्स।",
      secWhyTitle: "JapiKit क्यों चुनें?",
      secWhySub: "तेज़ी, गोपनीयता और रोज़मर्रा की सरलता के लिए डिज़ाइन किया गया।",
      why1Title: "100% ब्राउज़र-आधारित गोपनीयता",
      why1Desc: "आपका डेटा और रसीदें आपके ब्राउज़र में ही सुरक्षित रहती हैं — कोई अनिवार्य लॉगिन नहीं।",
      why2Title: "लॉगिन की ज़रूरत नहीं",
      why2Desc: "कोई भी टूल खोलें और तुरंत परिणाम पाएं — बिना किसी झंझट के।",
      why3Title: "तुरंत WhatsApp, QR और PDF",
      why3Desc: "1-पेज Print PDF, हाई-रेज़ PNG, UPI QR और शेयर लिंक एक क्लिक में तैयार।",
      why4Title: "14 भाषाओं का समर्थन",
      why4Desc: "अंग्रेज़ी, हिंदी, स्पैनिश, जापानी, चीनी, बंगाली और तमिल सहित 14 भाषाओं में काम करें।",
      secFaqTitle: "अक्सर पूछे जाने वाले सवाल",
      secFaqSub: "JapiKit टूल्स, प्राइवेसी और एक्सपोर्ट से जुड़े सभी ज़रूरी उत्तर।",
      footerColPlatform: "प्लेटफ़ॉर्म",
      footerColBusiness: "बिज़नेस और कैलकुलेटर",
      footerColUtility: "PDF, टेक्स्ट और QR टूल्स",
      footerColLegal: "जानकारी और नीतियाँ",
      blogHeroKicker: "📚 व्यावहारिक गाइड और प्लेबुक",
      blogHeroTitle: "JapiKit ब्लॉग और टूल गाइड",
      blogHeroSub: "फ़्रीलांसरों, छोटे बिज़नेस और छात्रों के लिए सरल, उपयोगी ट्यूटोरियल — सीधे हमारे मुफ़्त टूल्स से जुड़े।",
      blogFilterAll: "सभी गाइड",
      blogReadGuide: "गाइड पढ़ें →",
      blogClassicGuidesTitle: "स्कोप और डील कार्ड टेम्पलेट्स",
      blogRelatedTools: "इन मुफ़्त टूल्स को आज़माएं",
      blogMoreGuides: "अन्य उपयोगी गाइड",
      faqHeroKicker: "❓ सहायता और उत्तर",
      adSlotLabel: "विज्ञापन",
      adSlotNote: "रिस्पॉन्सिव विज्ञापन स्थान (शून्य लेआउट शिफ्ट)",
      footerDisclaimer: "100% ब्राउज़र-आधारित • कोई सर्वर अपलोड नहीं • बिना लॉगिन। JapiKit के सभी टूल्स सामान्य जानकारी की सुविधा के लिए आपके ब्राउज़र में स्थानीय रूप से चलते हैं और यह औपचारिक कानूनी, अकाउंटिंग या टैक्स सलाह नहीं है।",
      proBrandTitle: "Pro ब्रांड किट, हस्ताक्षर और सेव प्रोफ़ाइल",
      proBrandHint: "मुफ़्त लाइव प्रीव्यू देखें • Pro ($7 / ₹499) से बिना वॉटरमार्क डाउनलोड करें",
      proLogoLabel: "कंपनी लोगो",
      proSigLabel: "अधिकृत हस्ताक्षर / स्टाम्प",
      proAccentLabel: "ब्रांड एक्सेंट रंग",
      proSaveDefaultsBtn: "💾 बिज़नेस डिफ़ॉल्ट सेव करें",
      proApplyDefaultsBtn: "⚡ डिफ़ॉल्ट लोड करें",
      proSavedProfilesTitle: "क्लाइंट / वेंडर प्रोफ़ाइल",
      proSaveProfileBtn: "+ प्रोफ़ाइल सेव करें",
      proExportBackupBtn: "⬇ JSON बैकअप",
      proImportBackupBtn: "⬆ JSON इम्पोर्ट",
      proQrStudioTitle: "Pro ब्रांडिंग, लोगो और प्रिंट रेज़ोल्यूशन",
      proQrColorsLabel: "कस्टम फ़ोरग्राउंड और बैकग्राउंड रंग",
      proQrLogoLabel: "सेंटर ब्रांड / शॉप लोगो (ऑटो ECC-H)",
      proQrResLabel: "एक्सपोर्ट रेज़ोल्यूशन और स्टैंडी कार्ड",
      proContrastWarn: "कम कॉन्ट्रास्ट — स्कैनर पढ़ने में विफल हो सकते हैं। हल्के बैकग्राउंड पर गहरा रंग चुनें।",
      proStandeeLabel: "प्रिंट-रेडी 1-पेज स्टैंडी कार्ड",
      proPdfTargetTitle: "Pro सटीक टारगेट साइज़ (KB / 300 DPI) और बैच",
      proPdfSheetTitle: "मल्टी-कॉपी प्रिंट शीट (A4 / 4×6)",
      proFreePromoTitle: "100% हमेशा मुफ़्त — कोई वॉटरमार्क या पेवॉल नहीं",
      proFreePromoDesc: "क्या आपको ब्रांडेड इनवॉइस, UPI QR स्टैंडी या A4 पासपोर्ट फ़ोटो शीट चाहिए? JapiKit बिज़नेस और Pro टूल्स देखें।",
      proFreePromoBtn: "बिज़नेस और Pro टूल्स देखें →"
    },
    es: {
      navHome: "Inicio",
      navAllTools: "Todas",
      navBusiness: "Negocios",
      navCalculators: "Calculadoras",
      navPdfImage: "PDF e Imagen",
      navText: "Texto",
      navQrUtility: "QR y Utilidades",
      navEducation: "Educación",
      navBlog: "Blog",
      navFaq: "FAQ",
      heroTitle: "Herramientas Online Gratis para Negocios y Trabajo Diario",
      heroDesc: "Crea facturas, calcula impuestos, genera códigos QR, convierte PDFs y simplifica tu trabajo diario. Todo en un solo lugar. Sin registro.",
      searchPlaceholder: "Buscar más de 56 herramientas (Factura, GST, QR UPI, PDF, Contador)...",
      secPopularTitle: "Herramientas Populares",
      secPopularSub: "Las herramientas gratuitas más usadas por freelancers, negocios y equipos diarios.",
      secBusinessTitle: "Herramientas de Negocio",
      secBusinessSub: "Genera facturas, presupuestos, recibos, nóminas y contratos freelance al instante.",
      secCalcTitle: "Calculadoras",
      secCalcSub: "Calculadoras rápidas para impuestos, cuotas EMI, márgenes, descuentos y préstamos.",
      secPdfTitle: "Herramientas PDF e Imagen",
      secPdfSub: "Convierte, une, comprime y redimensiona PDFs e imágenes directo en tu navegador.",
      secRecentTitle: "Agregadas Recientemente",
      secRecentSub: "Nuevas utilidades de texto, QR, negocio y educación listas para usar.",
      secFeaturedTitle: "Herramientas Destacadas",
      secFeaturedSub: "Selección curada para claridad instantánea, sin cuentas y compartir en 1 clic.",
      secWhyTitle: "¿Por qué elegir JapiKit?",
      secWhySub: "Diseñado para velocidad, privacidad y simplicidad diaria sin suscripciones.",
      why1Title: "100% Privacidad en el Navegador",
      why1Desc: "Tus documentos y datos permanecen en tu navegador sin registros obligatorios.",
      why2Title: "Sin Registro Requerido",
      why2Desc: "Abre cualquier herramienta y obtén resultados en segundos sin barreras.",
      why3Title: "WhatsApp, QR y PDF al Instante",
      why3Desc: "Exporta PDFs limpios de 1 página, PNGs HD, códigos QR y enlaces compartibles.",
      why4Title: "14 Idiomas Integrados",
      why4Desc: "Cambia entre 14 idiomas globales en un solo clic en cualquier momento.",
      secFaqTitle: "Preguntas Frecuentes",
      secFaqSub: "Todo lo que necesitas saber sobre JapiKit, sus herramientas y exportaciones.",
      footerColPlatform: "Plataforma",
      footerColBusiness: "Negocio y Calculadoras",
      footerColUtility: "PDF, Texto y QR",
      footerColLegal: "Información y Legal",
      blogHeroKicker: "📚 Guías Prácticas y Tutoriales",
      blogHeroTitle: "Blog y Guías de Herramientas JapiKit",
      blogHeroSub: "Tutoriales claros y prácticos para freelancers, pequeños negocios y estudiantes, conectados a nuestras herramientas gratuitas.",
      blogFilterAll: "Todas las Guías",
      blogReadGuide: "Leer Guía →",
      blogClassicGuidesTitle: "Plantillas de Tarjetas de Acuerdo",
      blogRelatedTools: "Prueba Estas Herramientas Gratis",
      blogMoreGuides: "Más Guías Prácticas",
      faqHeroKicker: "❓ Ayuda y Respuestas",
      adSlotLabel: "Publicidad",
      adSlotNote: "Espacio publicitario responsivo (sin saltos de diseño)",
      footerDisclaimer: "100% en el navegador • Sin subidas a servidores • Sin registro. Todas las herramientas de JapiKit funcionan localmente por conveniencia informativa y no constituyen asesoría legal, contable ni fiscal.",
      proBrandTitle: "Kit de Marca Pro, Firma y Perfiles Guardados",
      proBrandHint: "Vista previa gratis • Exporta sin marca de agua con Pro ($7 / ₹499)",
      proLogoLabel: "Logotipo de Empresa",
      proSigLabel: "Firma Autorizada / Sello",
      proAccentLabel: "Color de Acento",
      proSaveDefaultsBtn: "💾 Guardar Datos por Defecto",
      proApplyDefaultsBtn: "⚡ Cargar Datos",
      proSavedProfilesTitle: "Perfiles de Clientes / Proveedores",
      proSaveProfileBtn: "+ Guardar Perfil",
      proExportBackupBtn: "⬇ Exportar JSON",
      proImportBackupBtn: "⬆ Importar JSON",
      proQrStudioTitle: "Marca Pro, Logo y Resolución de Impresión",
      proQrColorsLabel: "Colores de Primer Plano y Fondo",
      proQrLogoLabel: "Logo Central (Auto ECC-H)",
      proQrResLabel: "Resolución de Exportación y Tarjeta",
      proContrastWarn: "Bajo contraste detectado: el escáner podría fallar. Usa color oscuro sobre fondo claro.",
      proStandeeLabel: "Tarjeta Imprimible de 1 Página",
      proPdfTargetTitle: "Tamaño Exacto Pro (KB / 300 DPI) y Lotes",
      proPdfSheetTitle: "Hoja de Impresión Multi-Copia (A4 / 4×6)",
      proFreePromoTitle: "100% Gratis Siempre — Sin Límites ni Marcas de Agua",
      proFreePromoDesc: "¿Necesitas facturas con logo, tarjetas QR UPI o hojas de fotos pasaporte A4? Explora las herramientas Pro.",
      proFreePromoBtn: "Explorar Herramientas Business y Pro →"
    },
    fr: {
      navHome: "Accueil",
      navAllTools: "Tous les Outils",
      navBusiness: "Outils Business",
      navCalculators: "Calculatrices",
      navPdfImage: "Outils PDF & Image",
      navText: "Outils Texte",
      navQrUtility: "QR & Utilitaires",
      navEducation: "Éducation",
      navBlog: "Blog",
      navFaq: "FAQ",
      heroTitle: "Outils en Ligne Gratuits pour le Business et le Quotidien",
      heroDesc: "Créez des factures, calculez la TVA, générez des codes QR, convertissez vos PDF et simplifiez votre travail quotidien. Tout au même endroit. Sans inscription.",
      searchPlaceholder: "Rechercher 56+ outils gratuits (Facture, GST, QR UPI, PDF, Mots)...",
      secPopularTitle: "Outils Populaires",
      secPopularSub: "Les outils gratuits les plus utilisés par les freelances et petites entreprises.",
      secBusinessTitle: "Outils Business",
      secBusinessSub: "Créez factures, devis, reçus, fiches de paie et contrats freelance en quelques secondes.",
      secCalcTitle: "Calculatrices",
      secCalcSub: "Calculs rapides pour taxes, mensualités, marges bénéficiaires, remises et prêts.",
      secPdfTitle: "Outils PDF & Image",
      secPdfSub: "Convertissez, fusionnez, compressez et redimensionnez PDF et images dans le navigateur.",
      secRecentTitle: "Ajoutés Récemment",
      secRecentSub: "Nouveaux outils texte, QR, utilitaires, business et éducation prêts à l'emploi.",
      secFeaturedTitle: "Outils en Vedette",
      secFeaturedSub: "Nos meilleurs outils pour une clarté immédiate et un partage en 1 clic.",
      secWhyTitle: "Pourquoi choisir JapiKit ?",
      secWhySub: "Conçu pour la rapidité, la confidentialité et la simplicité au quotidien.",
      why1Title: "100% Confidentiel dans le Navigateur",
      why1Desc: "Vos documents restent sur votre appareil sans création de compte obligatoire.",
      why2Title: "Aucune Inscription Requise",
      why2Desc: "Ouvrez un outil et obtenez votre résultat en quelques secondes.",
      why3Title: "WhatsApp, QR & PDF Instantanés",
      why3Desc: "Exportez en PDF 1 page, PNG haute résolution, QR code et lien partageable.",
      why4Title: "14 Langues Intégrées",
      why4Desc: "Passez facilement entre 14 langues internationales en un seul clic.",
      secFaqTitle: "Questions Fréquentes",
      secFaqSub: "Tout savoir sur les outils JapiKit, la confidentialité et les exports.",
      footerColPlatform: "Plateforme",
      footerColBusiness: "Business & Calculatrices",
      footerColUtility: "PDF, Texte & QR",
      footerColLegal: "Infos & Légal",
      blogHeroKicker: "📚 Guides Pratiques & Tutoriels",
      blogHeroTitle: "Blog & Guides d'Outils JapiKit",
      blogHeroSub: "Tutoriels clairs et concrets pour freelances, PME et étudiants, reliés directement à nos outils gratuits.",
      blogFilterAll: "Tous les Guides",
      blogReadGuide: "Lire le Guide →",
      blogClassicGuidesTitle: "Modèles de Cartes d'Accord",
      blogRelatedTools: "Essayer Ces Outils Gratuits",
      blogMoreGuides: "Autres Guides Pratiques",
      faqHeroKicker: "❓ Aide & Réponses",
      adSlotLabel: "Publicité",
      adSlotNote: "Emplacement publicitaire adaptatif (sans décalage de mise en page)",
      footerDisclaimer: "100% dans le navigateur • Aucun envoi serveur • Sans inscription. Tous les outils JapiKit fonctionnent localement à titre informatif et ne constituent pas un avis juridique, comptable ou fiscal.",
      proBrandTitle: "Kit Marque Pro, Signature & Profils Enregistrés",
      proBrandHint: "Aperçu gratuit en direct • Export sans filigrane avec Pro ($7 / ₹499)",
      proLogoLabel: "Logo d'Entreprise",
      proSigLabel: "Signature Autorisée / Tampon",
      proAccentLabel: "Couleur d'Accent",
      proSaveDefaultsBtn: "💾 Enregistrer par Défaut",
      proApplyDefaultsBtn: "⚡ Charger Défauts",
      proSavedProfilesTitle: "Profils Clients / Fournisseurs",
      proSaveProfileBtn: "+ Sauvegarder Profil",
      proExportBackupBtn: "⬇ Exporter JSON",
      proImportBackupBtn: "⬆ Importer JSON",
      proQrStudioTitle: "Marque Pro, Logo & Haute Résolution",
      proQrColorsLabel: "Couleurs Personnalisées (Avant / Arrière)",
      proQrLogoLabel: "Logo Central (Auto ECC-H)",
      proQrResLabel: "Résolution d'Export & Chevalet",
      proContrastWarn: "Contraste faible détecté — le scan peut échouer. Utilisez un premier plan sombre sur fond clair.",
      proStandeeLabel: "Chevalet Imprimable 1 Page",
      proPdfTargetTitle: "Taille Cible Pro (Ko / 300 DPI) & Lot",
      proPdfSheetTitle: "Planche Photo Multi-Copies (A4 / 4×6)",
      proFreePromoTitle: "100% Gratuit Pour Toujours — Sans Filigrane",
      proFreePromoDesc: "Besoin de factures personnalisées, QR de paiement ou planches photo A4 ? Découvrez JapiKit Business & Pro.",
      proFreePromoBtn: "Découvrir les Outils Business & Pro →"
    },
    de: {
      navHome: "Startseite",
      navAllTools: "Alle Tools",
      navBusiness: "Business-Tools",
      navCalculators: "Rechner",
      navPdfImage: "PDF- & Bild-Tools",
      navText: "Text-Tools",
      navQrUtility: "QR- & Hilfs-Tools",
      navEducation: "Bildungs-Tools",
      navBlog: "Blog",
      navFaq: "FAQ",
      heroTitle: "Kostenlose Online-Tools für Business & Alltag",
      heroDesc: "Erstellen Sie Rechnungen, berechnen Sie Steuern, generieren Sie QR-Codes, konvertieren Sie PDFs und vereinfachen Sie Ihren Alltag. Alles an einem Ort. Ohne Anmeldung.",
      searchPlaceholder: "56+ kostenlose Tools suchen (Rechnung, GST, UPI QR, PDF, Wörter)...",
      secPopularTitle: "Beliebte Tools",
      secPopularSub: "Die meistgenutzten kostenlosen Browser-Tools für Freelancer und kleine Unternehmen.",
      secBusinessTitle: "Business-Tools",
      secBusinessSub: "Erstellen Sie Rechnungen, Angebote, Belege, Gehaltsabrechnungen und Verträge in Sekunden.",
      secCalcTitle: "Rechner-Tools",
      secCalcSub: "Schnelle Rechner für Steuern, Raten, Gewinnmargen, Rabatte und Kredite.",
      secPdfTitle: "PDF- & Bild-Tools",
      secPdfSub: "PDFs und Bilder direkt im Browser konvertieren, zusammenführen und komprimieren.",
      secRecentTitle: "Kürzlich hinzugefügt",
      secRecentSub: "Neue Werkzeuge für Text, QR, Business und Bildung sofort einsatzbereit.",
      secFeaturedTitle: "Empfohlene Tools",
      secFeaturedSub: "Ausgewählte Tools für sofortige Klarheit, ohne Login und 1-Klick-Teilen.",
      secWhyTitle: "Warum JapiKit?",
      secWhySub: "Entwickelt für Geschwindigkeit, Datenschutz und einfache tägliche Nutzung.",
      why1Title: "100% Browser-Datenschutz",
      why1Desc: "Ihre Daten und Belege bleiben direkt im Browser – ganz ohne Pflichtkonto.",
      why2Title: "Keine Anmeldung nötig",
      why2Desc: "Tool öffnen und in Sekunden fertige Ergebnisse exportieren.",
      why3Title: "Sofort WhatsApp, QR & PDF",
      why3Desc: "1-Seiten-Druck-PDF, scharfes PNG, UPI-QR-Code und teilbare Links mit einem Klick.",
      why4Title: "14 Sprachen integriert",
      why4Desc: "Wechseln Sie nahtlos zwischen 14 globalen Sprachen jederzeit.",
      secFaqTitle: "Häufig gestellte Fragen",
      secFaqSub: "Alles Wichtige zu JapiKit-Tools, Datenschutz und Exporten.",
      footerColPlatform: "Plattform",
      footerColBusiness: "Business & Rechner",
      footerColUtility: "PDF, Text & QR",
      footerColLegal: "Info & Rechtliches",
      blogHeroKicker: "📚 Praxis-Guides & Anleitungen",
      blogHeroTitle: "JapiKit Blog & Tool-Guides",
      blogHeroSub: "Verständliche Schritt-für-Schritt-Anleitungen für Freelancer, Unternehmen und Studierende – direkt mit unseren kostenlosen Tools verknüpft.",
      blogFilterAll: "Alle Guides",
      blogReadGuide: "Guide lesen →",
      blogClassicGuidesTitle: "Scope- & Deal-Card-Vorlagen",
      blogRelatedTools: "Kostenlose Tools testen",
      blogMoreGuides: "Weitere Praxis-Guides",
      faqHeroKicker: "❓ Hilfe & Antworten",
      adSlotLabel: "Anzeige",
      adSlotNote: "Responsiver Anzeigenplatz (kein Layout-Shift)",
      footerDisclaimer: "100% im Browser • Keine Server-Uploads • Ohne Anmeldung. Alle JapiKit-Tools laufen lokal zu allgemeinen Informationszwecken und stellen keine Rechts-, Buchhaltungs- oder Steuerberatung dar.",
      proBrandTitle: "Pro Marken-Kit, Signatur & Profile",
      proBrandHint: "Kostenlose Live-Vorschau • Ohne Wasserzeichen mit Pro ($7 / ₹499)",
      proLogoLabel: "Firmenlogo",
      proSigLabel: "Unterschrift / Stempel",
      proAccentLabel: "Marken-Akzentfarbe",
      proSaveDefaultsBtn: "💾 Firmendaten speichern",
      proApplyDefaultsBtn: "⚡ Daten laden",
      proSavedProfilesTitle: "Kunden- / Lieferanten-Profile",
      proSaveProfileBtn: "+ Profil speichern",
      proExportBackupBtn: "⬇ JSON Export",
      proImportBackupBtn: "⬆ JSON Import",
      proQrStudioTitle: "Pro Branding, Logo & Druckauflösung",
      proQrColorsLabel: "Vordergrund- & Hintergrundfarben",
      proQrLogoLabel: "Zentrales Logo (Auto ECC-H)",
      proQrResLabel: "Export-Auflösung & Tischaufsteller",
      proContrastWarn: "Geringer Kontrast erkannt — Scanner könnten fehlschlagen. Dunkle Farbe auf hellem Hintergrund wählen.",
      proStandeeLabel: "Druckbarer 1-Seiten-Aufsteller",
      proPdfTargetTitle: "Pro Zielgröße (KB / 300 DPI) & Stapel",
      proPdfSheetTitle: "Mehrfach-Druckbogen (A4 / 4×6)",
      proFreePromoTitle: "100% Dauerhaft Kostenlos — Ohne Wasserzeichen",
      proFreePromoDesc: "Benötigen Sie gebrandete Rechnungen, QR-Aufsteller oder A4-Passfotobögen? Entdecken Sie JapiKit Business & Pro.",
      proFreePromoBtn: "Business- & Pro-Tools entdecken →"
    }
  };

  if (window.SC_I18N_14 && window.SC_I18N_14.PLATFORM_EXTRA) {
    Object.assign(PLATFORM_I18N, window.SC_I18N_14.PLATFORM_EXTRA);
  }
  if (window.SC_I18N_14 && window.SC_I18N_14.FAQ_I18N) {
    Object.keys(window.SC_I18N_14.FAQ_I18N).forEach((lc) => {
      if (PLATFORM_I18N[lc]) Object.assign(PLATFORM_I18N[lc], window.SC_I18N_14.FAQ_I18N[lc]);
    });
  }
  if (window.SC_I18N_14 && window.SC_I18N_14.TERMS_I18N) {
    Object.keys(window.SC_I18N_14.TERMS_I18N).forEach((lc) => {
      if (PLATFORM_I18N[lc]) Object.assign(PLATFORM_I18N[lc], window.SC_I18N_14.TERMS_I18N[lc]);
    });
  }
  if (window.SC_I18N_14 && window.SC_I18N_14.REFUND_I18N) {
    Object.keys(window.SC_I18N_14.REFUND_I18N).forEach((lc) => {
      if (PLATFORM_I18N[lc]) Object.assign(PLATFORM_I18N[lc], window.SC_I18N_14.REFUND_I18N[lc]);
    });
  }
  if (window.SC_I18N_14 && window.SC_I18N_14.PRIVACY_I18N) {
    Object.keys(window.SC_I18N_14.PRIVACY_I18N).forEach((lc) => {
      if (PLATFORM_I18N[lc]) Object.assign(PLATFORM_I18N[lc], window.SC_I18N_14.PRIVACY_I18N[lc]);
    });
  }
  if (window.SC_I18N_14 && window.SC_I18N_14.CONTACT_I18N) {
    Object.keys(window.SC_I18N_14.CONTACT_I18N).forEach((lc) => {
      if (PLATFORM_I18N[lc]) Object.assign(PLATFORM_I18N[lc], window.SC_I18N_14.CONTACT_I18N[lc]);
    });
  }
  if (window.SC_I18N_14 && window.SC_I18N_14.DISCLAIMER_I18N) {
    Object.keys(window.SC_I18N_14.DISCLAIMER_I18N).forEach((lc) => {
      if (PLATFORM_I18N[lc]) Object.assign(PLATFORM_I18N[lc], window.SC_I18N_14.DISCLAIMER_I18N[lc]);
    });
  }
  if (window.SC_I18N_14 && window.SC_I18N_14.ABOUT_I18N) {
    Object.keys(window.SC_I18N_14.ABOUT_I18N).forEach((lc) => {
      if (PLATFORM_I18N[lc]) Object.assign(PLATFORM_I18N[lc], window.SC_I18N_14.ABOUT_I18N[lc]);
    });
  }
  window.JAPIKIT_PLATFORM_I18N = PLATFORM_I18N;

  const RTL_LANGS = new Set(["ar", "he", "fa", "ur"]);

  function getPathLang() {
    try {
      const pageLang = (document.documentElement.getAttribute("data-sc-page-lang") || "").toLowerCase();
      if (pageLang && PLATFORM_I18N[pageLang]) return pageLang;
      const seg = (window.location.pathname || "/").split("/").filter(Boolean)[0] || "";
      if (seg && PLATFORM_I18N[seg.toLowerCase()]) return seg.toLowerCase();
    } catch {}
    return "";
  }

  function getSavedJapiKitLang() {
    try {
      const params = new URLSearchParams(window.location.search);
      const q = (params.get("lang") || "").toLowerCase();
      if (q && PLATFORM_I18N[q]) return q;
      const pathLang = getPathLang();
      if (pathLang) return pathLang;
      const saved = (localStorage.getItem("japikit_lang") || "").toLowerCase();
      if (saved && PLATFORM_I18N[saved]) return saved;
    } catch {}
    return "en";
  }
  window.getSavedJapiKitLang = getSavedJapiKitLang;

  function applyPlatformI18n(lang) {
    const safeLang = PLATFORM_I18N[lang] ? lang : "en";
    try { localStorage.setItem("japikit_lang", safeLang); } catch {}
    const dict = { ...PLATFORM_I18N.en, ...(PLATFORM_I18N[safeLang] || {}) };
    document.documentElement.lang = safeLang;
    document.documentElement.dir = RTL_LANGS.has(safeLang) ? "rtl" : "ltr";
    if (window.SC_I18N_14 && typeof window.SC_I18N_14.populateLangSelector === "function") {
      window.SC_I18N_14.populateLangSelector();
    }
    const sel = document.getElementById("headerLangSelect");
    if (sel && sel.value !== safeLang) sel.value = safeLang;
    syncHeaderLangDropdownUI(safeLang);

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (key && Object.prototype.hasOwnProperty.call(dict, key)) {
        el.textContent = dict[key];
      }
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      if (key && Object.prototype.hasOwnProperty.call(dict, key)) {
        el.setAttribute("placeholder", dict[key]);
      }
    });
    document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
      const key = el.getAttribute("data-i18n-aria");
      if (key && Object.prototype.hasOwnProperty.call(dict, key)) {
        el.setAttribute("aria-label", dict[key]);
      }
    });
    if (dict.aiPrivacyTag) {
      document.querySelectorAll(".sc-ai-privacy-tag").forEach((el) => { el.textContent = dict.aiPrivacyTag; });
    }
    if (dict.aiGuidesLabel) {
      document.querySelectorAll(".sc-ai-guides-label").forEach((el) => { el.textContent = dict.aiGuidesLabel; });
    }
    if (window.SC_I18N_14 && typeof window.SC_I18N_14.applyNonDestructiveDefaults === "function") {
      window.SC_I18N_14.applyNonDestructiveDefaults(safeLang);
    }
    try {
      window.dispatchEvent(new CustomEvent("japikit:langchange", { detail: { lang: safeLang } }));
    } catch {}
  }
  window.applyPlatformI18n = applyPlatformI18n;

  const FAVORITES_KEY = "japikit_favorites_v1";
  const RECENTS_KEY = "japikit_recents_v1";
  const RECENT_CATS_KEY = "japikit_recent_cats_v1";
  const THEME_KEY = "japikit_theme_v1";

  function readJsonArr(key) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr.filter((x) => typeof x === "string") : [];
    } catch {
      return [];
    }
  }

  function writeJsonArr(key, arr) {
    try {
      localStorage.setItem(key, JSON.stringify(arr.slice(0, 20)));
    } catch {}
  }

  function isToolProOptional(tool) {
    if (!tool || tool.id === "gstin-validator") return false;
    return ["business", "pdf-image"].includes(tool.catKey) ||
      ["qr-code-generator", "upi-qr-generator", "wifi-qr-generator", "barcode-generator"].includes(tool.id);
  }

  function getFavorites() { return readJsonArr(FAVORITES_KEY); }
  function getRecents() { return readJsonArr(RECENTS_KEY); }
  function getRecentCategories() { return readJsonArr(RECENT_CATS_KEY); }

  function recordToolVisit(toolId) {
    if (!toolId) return;
    const tool = TOOLS_CATALOG.find((t) => t.id === toolId);
    const recents = [toolId, ...getRecents().filter((id) => id !== toolId)].slice(0, 8);
    writeJsonArr(RECENTS_KEY, recents);
    if (tool && tool.catKey) {
      const cats = [tool.catKey, ...getRecentCategories().filter((c) => c !== tool.catKey)].slice(0, 4);
      writeJsonArr(RECENT_CATS_KEY, cats);
    }
  }

  function toggleFavorite(toolId) {
    if (!toolId) return false;
    const favs = getFavorites();
    const exists = favs.includes(toolId);
    const next = exists ? favs.filter((id) => id !== toolId) : [toolId, ...favs].slice(0, 12);
    writeJsonArr(FAVORITES_KEY, next);
    document.querySelectorAll(`.sc-fav-btn[data-fav-id="${toolId}"]`).forEach((btn) => {
      const active = !exists;
      btn.classList.toggle("is-fav", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
      btn.textContent = active ? "★" : "☆";
    });
    renderPersonalWorkspaceBar();
    return !exists;
  }

  function applyTheme(theme) {
    const t = theme === "dark" ? "dark" : "light";
    if (t === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
      if (document.documentElement.classList) document.documentElement.classList.add("dark");
      if (document.body && document.body.classList) document.body.classList.add("dark-mode");
    } else {
      document.documentElement.removeAttribute("data-theme");
      if (document.documentElement.classList) document.documentElement.classList.remove("dark");
      if (document.body && document.body.classList) document.body.classList.remove("dark-mode");
    }
    try { localStorage.setItem(THEME_KEY, t); } catch {}
    const btn = document.getElementById("scThemeToggle");
    if (btn) {
      btn.textContent = t === "dark" ? "☀️" : "🌙";
      btn.setAttribute("aria-label", t === "dark" ? "Switch to light theme" : "Switch to dark theme");
      btn.setAttribute("title", t === "dark" ? "Light mode" : "Dark mode");
    }
  }

  function initThemeToggle() {
    let saved = "light";
    try { saved = localStorage.getItem(THEME_KEY) || "light"; } catch {}
    applyTheme(saved);
    const navRight = document.querySelector(".ag-nav-right");
    if (!navRight || document.getElementById("scThemeToggle")) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "scThemeToggle";
    btn.className = "sc-theme-toggle";
    btn.textContent = saved === "dark" ? "☀️" : "🌙";
    btn.setAttribute("aria-label", saved === "dark" ? "Switch to light theme" : "Switch to dark theme");
    btn.addEventListener("click", () => {
      const cur = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
      applyTheme(cur === "dark" ? "light" : "dark");
    });
    const langEl = document.getElementById("scHeaderLangDropdown") || document.getElementById("headerLangSelect");
    if (langEl && langEl.parentNode === navRight) navRight.insertBefore(btn, langEl);
    else navRight.prepend(btn);
  }

  function renderPersonalWorkspaceBar() {
    const anchor = document.getElementById("explore-tools") || document.getElementById("popular-tools") || document.getElementById("toolDirectory");
    if (!anchor) return;
    let bar = document.getElementById("scPersonalWorkspaceBar");
    const favIds = getFavorites();
    const recentIds = getRecents().filter((id) => !favIds.includes(id));
    if (!favIds.length && !recentIds.length) {
      if (bar) bar.remove();
      return;
    }
    if (!bar) {
      bar = document.createElement("section");
      bar.id = "scPersonalWorkspaceBar";
      bar.className = "sc-workspace-strip";
      bar.setAttribute("aria-label", "Bookmarked and Recently Used Tools");
      anchor.parentNode.insertBefore(bar, anchor);
    }
    bar.innerHTML = "";

    const head = document.createElement("div");
    head.className = "sc-workspace-strip-head";
    const title = document.createElement("div");
    title.className = "sc-workspace-strip-title";
    title.textContent = favIds.length ? "★ Bookmarked & Recently Used Tools" : "🕒 Recently Used Tools";
    const clearBtn = document.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "sc-cookie-footer-btn";
    clearBtn.style.fontSize = "12px";
    clearBtn.style.color = "#475569";
    clearBtn.textContent = "Clear History";
    clearBtn.addEventListener("click", () => {
      try {
        localStorage.removeItem(RECENTS_KEY);
        localStorage.removeItem(RECENT_CATS_KEY);
      } catch {}
      renderPersonalWorkspaceBar();
    });
    head.append(title, clearBtn);

    const pills = document.createElement("div");
    pills.className = "sc-workspace-pills";
    const combined = [...favIds.map((id) => ({ id, fav: true })), ...recentIds.slice(0, 4).map((id) => ({ id, fav: false }))].slice(0, favIds.length ? 8 : 4);
    combined.forEach(({ id, fav }) => {
      const t = TOOLS_CATALOG.find((x) => x.id === id);
      if (!t) return;
      const a = document.createElement("a");
      a.className = "sc-workspace-pill";
      a.href = t.href || "#builder";
      a.textContent = `${fav ? "★ " : ""}${t.name}`;
      a.addEventListener("click", (e) => activateToolLink(t, e));
      pills.appendChild(a);
    });
    bar.append(head, pills);
  }

  function clearTempData() {
    try {
      const keepKeys = new Set([
        "japikit_pro_tier_v1",
        "japikit_pro_unlocked",
        "japikit_pro_active",
        "japikit_lang",
        "japikit_cookie_consent_v1",
        THEME_KEY
      ]);
      const toDelete = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && !keepKeys.has(k)) toDelete.push(k);
      }
      toDelete.forEach((k) => localStorage.removeItem(k));
    } catch {}
    renderPersonalWorkspaceBar();
    const toast = document.getElementById("toolToast");
    if (toast) {
      toast.textContent = "✓ Temporary drafts, recents, and bookmarks cleared.";
      toast.classList.add("visible");
    }
  }

  function injectClearTempAndFeedback() {
    document.querySelectorAll(".sc-footer-bottom, .footer-bottom").forEach((bar) => {
      if (bar.querySelector("[data-clear-temp-trigger]")) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sc-cookie-footer-btn";
      btn.setAttribute("data-clear-temp-trigger", "true");
      btn.textContent = "Clear Temp Data";
      btn.addEventListener("click", clearTempData);
      bar.appendChild(btn);
    });

    if (window.SC_TOOL_ID) {
      recordToolVisit(window.SC_TOOL_ID);
      const heroBadges = document.querySelector(".tool-hero-badges");
      if (heroBadges && !document.querySelector(`.sc-fav-btn[data-fav-id="${window.SC_TOOL_ID}"]`)) {
        const isFav = getFavorites().includes(window.SC_TOOL_ID);
        const favBtn = document.createElement("button");
        favBtn.type = "button";
        favBtn.className = `sc-fav-btn${isFav ? " is-fav" : ""}`;
        favBtn.setAttribute("data-fav-id", window.SC_TOOL_ID);
        favBtn.setAttribute("aria-pressed", isFav ? "true" : "false");
        favBtn.setAttribute("aria-label", "Bookmark this tool");
        favBtn.textContent = isFav ? "★" : "☆";
        favBtn.addEventListener("click", () => toggleFavorite(window.SC_TOOL_ID));
        heroBadges.appendChild(favBtn);
      }

      const faqSec = document.getElementById("tool-faq");
      if (faqSec && !document.getElementById("scToolFeedbackBar")) {
        const fb = document.createElement("div");
        fb.id = "scToolFeedbackBar";
        fb.className = "sc-feedback-bar";
        const msg = document.createElement("span");
        msg.style.fontSize = "13px";
        msg.style.fontWeight = "600";
        msg.textContent = "Was this browser tool helpful?";
        const acts = document.createElement("div");
        acts.className = "sc-feedback-actions";
        const yesBtn = document.createElement("button");
        yesBtn.type = "button";
        yesBtn.className = "sc-feedback-btn";
        yesBtn.textContent = "👍 Yes, helpful";
        yesBtn.addEventListener("click", () => {
          yesBtn.classList.add("voted");
          yesBtn.textContent = "✓ Thanks for your feedback!";
          if (window.SC_SEO && typeof window.SC_SEO.trackEvent === "function") {
            window.SC_SEO.trackEvent("tool_feedback_helpful", { tool_id: window.SC_TOOL_ID });
          }
        });
        const reportLink = document.createElement("a");
        reportLink.className = "sc-feedback-btn";
        reportLink.href = "/contact";
        reportLink.textContent = "💬 Report Issue / Suggest Feature";
        acts.append(yesBtn, reportLink);
        fb.append(msg, acts);
        faqSec.parentNode.insertBefore(fb, faqSec);
      }
    }
  }

  function registerServiceWorker() {
    if ("serviceWorker" in navigator && /^https?:$/.test(window.location.protocol)) {
      window.addEventListener("load", () => {
        const prefix = document.documentElement.getAttribute("data-sc-root-prefix") || "./";
        navigator.serviceWorker.register(`${prefix}sw.js`).catch(() => {});
      });
    }
  }

  function activateToolLink(tool, e) {
    if (!tool) return;
    recordToolVisit(tool.id);
    if (tool.builderMode && typeof window.switchMode === "function") {
      if (e) e.preventDefault();
      window.switchMode(tool.builderMode);
      const builderEl = document.getElementById("builder") || document.getElementById("card-modes");
      if (builderEl) builderEl.scrollIntoView({ behavior: "smooth", block: "start" });
      if (typeof window.showToast === "function") {
        window.showToast(`✓ Opened ${tool.name} in JapiKit Builder`);
      }
    }
  }

  const SVG_SHAPES = {
    doc: '<rect x="5" y="2.5" width="14" height="19" rx="2"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="9" y1="12" x2="15" y2="12"/><line x1="9" y1="16" x2="13" y2="16"/>',
    receipt: '<path d="M5 3v18l2.5-1.5L10 21l2.5-1.5L15 21l2.5-1.5L20 21V3l-2.5 1.5L15 3l-2.5 1.5L10 3 7.5 4.5Z"/><line x1="9" y1="9" x2="15" y2="9"/><line x1="9" y1="13" x2="15" y2="13"/>',
    calc: '<rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="11" x2="9.5" y2="11"/><line x1="12" y1="11" x2="13.5" y2="11"/><line x1="16" y1="11" x2="16" y2="11"/><line x1="8" y1="15" x2="9.5" y2="15"/><line x1="12" y1="15" x2="13.5" y2="15"/><line x1="16" y1="15" x2="16" y2="18.5"/>',
    pdf: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M8 14h8"/><path d="M8 18h5"/>',
    compress: '<polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="3" y1="21" x2="10" y2="14"/>',
    merge: '<rect x="3" y="4" width="7" height="7" rx="1.5"/><rect x="14" y="4" width="7" height="7" rx="1.5"/><rect x="8.5" y="13" width="7" height="7" rx="1.5"/>',
    split: '<path d="M16 3h5v5"/><path d="M8 3H3v5"/><path d="M12 22v-8.3a4 4 0 0 0-1.17-2.83L3 3"/><path d="m15 9 6-6"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21"/>',
    qr: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3z"/><path d="M18 18h3v3h-3z"/><path d="M14 21h2"/><path d="M21 14v2"/>',
    wifi: '<path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><circle cx="12" cy="19.5" r="1"/>',
    chat: '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>',
    text: '<polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/>',
    edu: '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5"/>',
    chart: '<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    tag: '<path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z"/><circle cx="7" cy="7" r="1"/>'
  };

  function getToolSvg(tool) {
    const id = (tool && tool.id) || "";
    const cat = (tool && tool.catKey) || "";
    let key = "doc";
    if (id.includes("compress")) key = "compress";
    else if (id.includes("merge")) key = "merge";
    else if (id.includes("split")) key = "split";
    else if (id.includes("wifi")) key = "wifi";
    else if (id.includes("whatsapp")) key = "chat";
    else if (id.includes("qr") || id.includes("barcode")) key = "qr";
    else if (id.includes("password") || id.includes("hash")) key = "lock";
    else if (id.includes("discount") || id.includes("margin") || id.includes("profit")) key = "chart";
    else if (id.includes("receipt") || id.includes("challan") || id.includes("slip")) key = "receipt";
    else if (id.includes("pdf")) key = "pdf";
    else if (id.includes("image") || id.includes("photo") || id.includes("webp") || id.includes("jpg") || id.includes("png") || id.includes("resize") || id.includes("crop") || id.includes("passport") || id.includes("signature")) key = "image";
    else if (cat === "calculators") key = "calc";
    else if (cat === "text") key = "text";
    else if (cat === "education") key = "edu";
    else if (cat === "qr-utility") key = "tag";
    const body = SVG_SHAPES[key] || SVG_SHAPES.doc;
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  }

  function normalizeStaticIcons() {
    document.querySelectorAll(".sc-dropdown-ico").forEach((el) => {
      const link = el.closest("a");
      const href = (link && link.getAttribute("href")) || "";
      const txt = (link && link.textContent) || "";
      let key = "doc";
      if (/compress/i.test(href) || /compress/i.test(txt)) key = "compress";
      else if (/merge/i.test(href) || /merge/i.test(txt)) key = "merge";
      else if (/split/i.test(href) || /split/i.test(txt)) key = "split";
      else if (/pdf/i.test(href) || /pdf/i.test(txt)) key = "pdf";
      else if (/image|photo|webp|jpg|resize/i.test(href) || /image|photo/i.test(txt)) key = "image";
      else if (/qr|barcode/i.test(href) || /qr|barcode/i.test(txt)) key = "qr";
      else if (/calc|gst|emi|margin|interest/i.test(href) || /calculator|emi|gst/i.test(txt)) key = "calc";
      else if (/text|word|case/i.test(href) || /word|text/i.test(txt)) key = "text";
      else if (/cgpa|marks|edu/i.test(href) || /cgpa|education/i.test(txt)) key = "edu";
      else if (/receipt/i.test(href) || /receipt/i.test(txt)) key = "receipt";
      el.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SVG_SHAPES[key] || SVG_SHAPES.doc}</svg>`;
    });
  }

  const POPULAR_8_IDS = [
    "invoice-generator",
    "pdf-compressor",
    "pdf-merger",
    "jpg-to-pdf-converter",
    "gst-calculator",
    "emi-calculator",
    "upi-qr-generator",
    "image-compressor"
  ];

  function initExploreTabs() {
    const grid = document.getElementById("exploreToolsGrid");
    const tabsWrap = document.getElementById("exploreToolTabs");
    if (!grid || !tabsWrap) return;

    function getFilteredList(tabKey) {
      if (tabKey === "popular") {
        return POPULAR_8_IDS.map((id) => TOOLS_CATALOG.find((t) => t.id === id)).filter(Boolean);
      }
      if (tabKey === "text-edu") {
        return TOOLS_CATALOG.filter((t) => t.catKey === "text" || t.catKey === "education");
      }
      return TOOLS_CATALOG.filter((t) => t.catKey === tabKey);
    }

    function activateTab(tabKey) {
      tabsWrap.querySelectorAll(".sc-explore-tab").forEach((btn) => {
        const active = btn.dataset.tab === tabKey;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-selected", active ? "true" : "false");
      });
      renderToolCardsInto("exploreToolsGrid", getFilteredList(tabKey));
    }

    tabsWrap.querySelectorAll(".sc-explore-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        activateTab(btn.dataset.tab || "popular");
      });
    });

    activateTab("popular");
  }

  function renderToolCardsInto(containerId, list) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = "";
    const favs = getFavorites();
    list.forEach((tool) => {
      const a = document.createElement("a");
      a.className = "tool-card";
      a.href = tool.href || "#builder";
      a.dataset.toolId = tool.id;
      a.dataset.toolCat = tool.catKey;
      const isProOpt = isToolProOptional(tool);
      const isFav = favs.includes(tool.id);
      a.innerHTML = `
        <div>
          <div class="tool-card-top">
            <span class="tool-card-ico" aria-hidden="true">${getToolSvg(tool)}</span>
            <div style="display:flex;align-items:center;gap:6px;">
              <span class="sc-tier-tag ${isProOpt ? "pro-opt" : ""}">${isProOpt ? "Free + Pro" : "100% Free"}</span>
              <button type="button" class="sc-fav-btn${isFav ? " is-fav" : ""}" data-fav-id="${tool.id}" aria-pressed="${isFav ? "true" : "false"}" aria-label="Bookmark ${tool.name}">${isFav ? "★" : "☆"}</button>
            </div>
          </div>
          <h3 style="margin-top:12px;">${tool.name}</h3>
          <p>${tool.desc}</p>
        </div>
        <span class="tool-card-cta">${tool.isLive ? "Open Tool →" : (tool.builderMode ? "Open Builder →" : "Explore Tool →")}</span>
      `;
      const favBtn = a.querySelector(".sc-fav-btn");
      favBtn?.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        toggleFavorite(tool.id);
      });
      a.addEventListener("click", (e) => activateToolLink(tool, e));
      el.appendChild(a);
    });
  }

  function initPlatformSections() {
    initExploreTabs();
    renderToolCardsInto("popularToolsGrid", TOOLS_CATALOG.filter((t) => t.popular));
    renderToolCardsInto("businessToolsGrid", TOOLS_CATALOG.filter((t) => t.catKey === "business"));
    renderToolCardsInto("calculatorToolsGrid", TOOLS_CATALOG.filter((t) => t.catKey === "calculators"));
    renderToolCardsInto("pdfImageToolsGrid", TOOLS_CATALOG.filter((t) => t.catKey === "pdf-image"));
    renderToolCardsInto("recentToolsGrid", TOOLS_CATALOG.filter((t) => t.recent));
    renderToolCardsInto("featuredToolsGrid", TOOLS_CATALOG.filter((t) => t.featured));
  }

  const HEADER_LANG_LIST = [
    { code: "en", label: "English", short: "EN", href: "/" },
    { code: "hi", label: "हिन्दी", short: "HI", href: "/hi/" },
    { code: "es", label: "Español", short: "ES", href: "/es/" },
    { code: "fr", label: "Français", short: "FR", href: "/fr/" },
    { code: "de", label: "Deutsch", short: "DE", href: "/de/" },
    { code: "pt", label: "Português", short: "PT", href: "/pt/" },
    { code: "ja", label: "日本語", short: "JA", href: "/ja/" },
    { code: "ru", label: "Русский", short: "RU", href: "/ru/" },
    { code: "it", label: "Italiano", short: "IT", href: "/it/" },
    { code: "id", label: "Bahasa Indonesia", short: "ID", href: "/id/" },
    { code: "zh", label: "简体中文", short: "ZH", href: "/zh/" },
    { code: "ko", label: "한국어", short: "KO", href: "/ko/" },
    { code: "bn", label: "বাংলা", short: "BN", href: "/bn/" },
    { code: "ta", label: "தமிழ்", short: "TA", href: "/ta/" }
  ];

  function syncHeaderLangDropdownUI(activeCode) {
    const code = PLATFORM_I18N[activeCode] ? activeCode : "en";
    const info = HEADER_LANG_LIST.find((l) => l.code === code) || HEADER_LANG_LIST[0];
    const lbl = document.getElementById("scLangTriggerText");
    if (lbl) lbl.textContent = info.short;
    document.querySelectorAll(".sc-lang-option[data-lang-code]").forEach((opt) => {
      const isCur = opt.getAttribute("data-lang-code") === code;
      opt.classList.toggle("is-active", isCur);
      if (isCur) opt.setAttribute("aria-current", "true");
      else opt.removeAttribute("aria-current");
    });
  }

  function closeAllHeaderDropdowns(exceptEl) {
    document.querySelectorAll(".sc-nav-item.has-dropdown.open").forEach((item) => {
      if (item !== exceptEl) {
        item.classList.remove("open");
        const btn = item.querySelector(".sc-nav-trigger");
        if (btn) btn.setAttribute("aria-expanded", "false");
      }
    });
    const langDd = document.getElementById("scHeaderLangDropdown");
    if (langDd && langDd !== exceptEl && langDd.classList.contains("open")) {
      langDd.classList.remove("open");
      const btn = langDd.querySelector(".sc-lang-trigger");
      if (btn) btn.setAttribute("aria-expanded", "false");
    }
  }

  function initHeaderLanguageDropdown() {
    const sel = document.getElementById("headerLangSelect");
    if (!sel || document.getElementById("scHeaderLangDropdown")) return;

    const currentLang = getSavedJapiKitLang();
    const curInfo = HEADER_LANG_LIST.find((l) => l.code === currentLang) || HEADER_LANG_LIST[0];

    sel.classList.add("sc-sr-only-select");
    sel.setAttribute("tabindex", "-1");
    sel.setAttribute("aria-hidden", "true");

    const wrap = document.createElement("div");
    wrap.className = "sc-lang-dropdown";
    wrap.id = "scHeaderLangDropdown";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "sc-lang-trigger";
    btn.id = "scLangTriggerBtn";
    btn.setAttribute("aria-haspopup", "true");
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-label", "Select Language");

    const globe = document.createElement("span");
    globe.setAttribute("aria-hidden", "true");
    globe.textContent = "🌐";
    const lbl = document.createElement("span");
    lbl.id = "scLangTriggerText";
    lbl.textContent = curInfo.short;
    const caret = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    caret.setAttribute("class", "sc-nav-caret");
    caret.setAttribute("width", "12");
    caret.setAttribute("height", "12");
    caret.setAttribute("viewBox", "0 0 24 24");
    caret.setAttribute("aria-hidden", "true");
    const poly = document.createElementNS("http://www.w3.org/2000/svg", "polyline");
    poly.setAttribute("points", "6 9 12 15 18 9");
    caret.appendChild(poly);
    btn.append(globe, lbl, caret);

    const panel = document.createElement("div");
    panel.className = "sc-lang-dropdown-panel";
    panel.setAttribute("role", "menu");
    panel.setAttribute("aria-label", "14 Supported Languages");

    const pageLang = (document.documentElement.getAttribute("data-sc-page-lang") || "").toLowerCase();

    HEADER_LANG_LIST.forEach((item) => {
      const a = document.createElement("a");
      a.href = item.href;
      a.setAttribute("hreflang", item.code);
      a.setAttribute("role", "menuitem");
      a.setAttribute("data-lang-code", item.code);
      a.className = "sc-lang-option" + (item.code === currentLang ? " is-active" : "");
      if (item.code === currentLang) a.setAttribute("aria-current", "true");

      const nameSpan = document.createElement("span");
      nameSpan.textContent = item.label;
      const codeSpan = document.createElement("span");
      codeSpan.className = "sc-lang-code-tag";
      codeSpan.textContent = item.short;
      a.append(nameSpan, codeSpan);

      a.addEventListener("click", (e) => {
        try { localStorage.setItem("japikit_lang", item.code); } catch {}
        closeAllHeaderDropdowns(null);
        // On homepage language routes (/ or /[code]/), allow direct navigation to the crawlable localized URL
        if (pageLang && window.location.protocol !== "file:") {
          if (item.code === pageLang) {
            e.preventDefault();
            return;
          }
          return;
        }
        // On inner tool / legal pages, switch language live without losing user-typed inputs
        e.preventDefault();
        sel.value = item.code;
        sel.dispatchEvent(new Event("change", { bubbles: true }));
        applyPlatformI18n(item.code);
        if (typeof window.applyLanguage === "function") {
          try { window.applyLanguage(item.code); } catch {}
        }
        if (window.SC_PRO_MGR && typeof window.SC_PRO_MGR.syncUI === "function") {
          window.SC_PRO_MGR.syncUI();
        }
      });
      panel.appendChild(a);
    });

    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const willOpen = !wrap.classList.contains("open");
      closeAllHeaderDropdowns(willOpen ? wrap : null);
      wrap.classList.toggle("open", willOpen);
      btn.setAttribute("aria-expanded", willOpen ? "true" : "false");
    });

    btn.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        closeAllHeaderDropdowns(wrap);
        wrap.classList.add("open");
        btn.setAttribute("aria-expanded", "true");
        const firstOpt = panel.querySelector(".sc-lang-option");
        if (firstOpt) firstOpt.focus();
      } else if (e.key === "Escape") {
        closeAllHeaderDropdowns(null);
        btn.focus();
      }
    });

    panel.addEventListener("click", (e) => {
      e.stopPropagation();
    });

    wrap.append(btn, panel);
    sel.parentNode.insertBefore(wrap, sel.nextSibling);
  }

  function initDropdownNavigation() {
    if (document.body.dataset.scDropdownsBound === "1") return;
    document.body.dataset.scDropdownsBound = "1";

    initHeaderLanguageDropdown();

    const items = Array.from(document.querySelectorAll(".sc-nav-item.has-dropdown"));

    items.forEach((item) => {
      const trigger = item.querySelector(".sc-nav-trigger");
      const panel = item.querySelector(".sc-dropdown-panel");
      const links = Array.from(item.querySelectorAll(".sc-dropdown-link"));

      trigger?.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const willOpen = !item.classList.contains("open");
        closeAllHeaderDropdowns(willOpen ? item : null);
        item.classList.toggle("open", willOpen);
        trigger.setAttribute("aria-expanded", willOpen ? "true" : "false");
      });

      panel?.addEventListener("click", (e) => {
        e.stopPropagation();
      });

      trigger?.addEventListener("keydown", (e) => {
        if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          closeAllHeaderDropdowns(item);
          item.classList.add("open");
          trigger.setAttribute("aria-expanded", "true");
          if (links[0]) links[0].focus();
        } else if (e.key === "Escape") {
          closeAllHeaderDropdowns(null);
          trigger.focus();
        }
      });

      links.forEach((lnk, idx) => {
        lnk.addEventListener("click", (e) => {
          const tool = TOOLS_CATALOG.find((t) => t.id === lnk.dataset.toolId);
          closeAllHeaderDropdowns(null);
          activateToolLink(tool, e);
        });
        lnk.addEventListener("keydown", (e) => {
          if (e.key === "Escape") {
            closeAllHeaderDropdowns(null);
            trigger?.focus();
          } else if (e.key === "ArrowDown") {
            e.preventDefault();
            links[(idx + 1) % links.length]?.focus();
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            if (idx === 0) trigger?.focus();
            else links[idx - 1]?.focus();
          }
        });
      });
    });

    document.addEventListener("click", (e) => {
      if (!e.target.closest(".sc-nav-item.has-dropdown, #scHeaderLangDropdown")) {
        closeAllHeaderDropdowns(null);
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeAllHeaderDropdowns(null);
    });

    // Also close any open desktop dropdown when opening the mobile hamburger drawer
    const mobToggle = document.getElementById("mobileNavToggle");
    if (mobToggle && !mobToggle.dataset.scCloseDdBound) {
      mobToggle.dataset.scCloseDdBound = "1";
      mobToggle.addEventListener("click", () => {
        closeAllHeaderDropdowns(null);
      });
    }

    // Also wire mobile drawer tool links to live builder when applicable
    document.querySelectorAll("#mobileNavDrawer a[data-tool-id]").forEach((lnk) => {
      lnk.addEventListener("click", (e) => {
        const tool = TOOLS_CATALOG.find((t) => t.id === lnk.dataset.toolId);
        activateToolLink(tool, e);
      });
    });
  }

  function initLiveSearch() {
    const input = document.getElementById("toolSearchInput");
    const resultsBox = document.getElementById("toolSearchResults");
    const clearBtn = document.getElementById("toolSearchClear");
    const countBadge = document.getElementById("toolSearchCount");
    if (!input || !resultsBox) return;

    let activeIndex = -1;
    let currentMatches = [];

    function renderMatches(queryRaw) {
      const q = (queryRaw || "").trim().toLowerCase();
      if (clearBtn) clearBtn.classList.toggle("visible", q.length > 0);

      if (!q) {
        currentMatches = [];
        activeIndex = -1;
        resultsBox.classList.remove("open");
        resultsBox.innerHTML = "";
        if (countBadge) countBadge.textContent = `${TOOLS_CATALOG.length} Tools`;
        return;
      }

      const tokens = q.split(/\s+/).filter(Boolean);
      currentMatches = TOOLS_CATALOG.filter((tool) => {
        const hay = `${tool.name} ${tool.category} ${tool.keywords} ${tool.desc}`.toLowerCase();
        return tokens.every((tok) => hay.includes(tok));
      });

      if (countBadge) {
        countBadge.textContent = `${currentMatches.length} found`;
      }

      resultsBox.innerHTML = "";
      activeIndex = -1;

      if (!currentMatches.length) {
        resultsBox.innerHTML = `<div class="hero-search-empty">No matching tools found for "${queryRaw.replace(/</g, "&lt;")}". Try Invoice, GST, PDF, QR, or Word Counter.</div>`;
        resultsBox.classList.add("open");
        return;
      }

      currentMatches.slice(0, 12).forEach((tool, idx) => {
        const a = document.createElement("a");
        a.className = "hero-search-result-item";
        a.href = tool.href || "#builder";
        a.dataset.idx = String(idx);
        a.innerHTML = `
          <div class="hero-search-result-left">
            <span class="hero-search-result-ico" aria-hidden="true">${getToolSvg(tool)}</span>
            <div style="min-width:0;">
              <div class="hero-search-result-name">${tool.name}</div>
              <div class="hero-search-result-desc">${tool.desc}</div>
            </div>
          </div>
          <span class="hero-search-result-cat">${tool.category}</span>
        `;
        a.addEventListener("click", (e) => {
          resultsBox.classList.remove("open");
          activateToolLink(tool, e);
        });
        resultsBox.appendChild(a);
      });
      resultsBox.classList.add("open");
    }

    input.addEventListener("input", () => renderMatches(input.value));
    input.addEventListener("focus", () => {
      if (input.value.trim()) renderMatches(input.value);
    });

    input.addEventListener("keydown", (e) => {
      const rows = Array.from(resultsBox.querySelectorAll(".hero-search-result-item"));
      if (e.key === "Escape") {
        resultsBox.classList.remove("open");
        input.blur();
        return;
      }
      if (!rows.length) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        activeIndex = (activeIndex + 1) % rows.length;
        rows.forEach((r, i) => r.classList.toggle("is-active", i === activeIndex));
        rows[activeIndex]?.scrollIntoView({ block: "nearest" });
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        activeIndex = (activeIndex - 1 + rows.length) % rows.length;
        rows.forEach((r, i) => r.classList.toggle("is-active", i === activeIndex));
        rows[activeIndex]?.scrollIntoView({ block: "nearest" });
      } else if (e.key === "Enter" && activeIndex >= 0 && rows[activeIndex]) {
        e.preventDefault();
        rows[activeIndex].click();
      }
    });

    clearBtn?.addEventListener("click", () => {
      input.value = "";
      renderMatches("");
      input.focus();
    });

    document.querySelectorAll(".hero-quick-tag").forEach((tagBtn) => {
      tagBtn.addEventListener("click", () => {
        input.value = tagBtn.dataset.searchTerm || tagBtn.textContent.trim();
        renderMatches(input.value);
        input.focus();
      });
    });

    document.addEventListener("click", (e) => {
      if (!e.target.closest(".hero-search-wrap")) {
        resultsBox.classList.remove("open");
      }
    });
  }

  // Universal local-folder (file://) & subfolder-host link resolver
  // Keeps clean SEO /slug URLs on root domains while making every link work seamlessly under file:/// or /subfolder/ servers!
  function initUniversalLocalLinkResolver() {
    if (window.__SC_LOCAL_LINK_BOUND) return;
    window.__SC_LOCAL_LINK_BOUND = true;

    const rootPrefix = document.documentElement.getAttribute("data-sc-root-prefix") || "./";
    const isFile = window.location.protocol === "file:";
    const pathParts = window.location.pathname.split("/").filter(Boolean);
    // Detect subfolder HTTP host (e.g., http://127.0.0.1:5500/scope%20card/percentage-calculator/index.html)
    const isSubfolderHttp = !isFile && window.location.pathname.endsWith("/index.html") && (
      (rootPrefix === "./" && pathParts.length > 1) ||
      (rootPrefix === "../" && pathParts.length > 2) ||
      (rootPrefix === "../../" && pathParts.length > 3)
    );
    if (!isFile && !isSubfolderHttp) return;

    function resolveLocalHref(rawHref) {
      if (!rawHref || !rawHref.startsWith("/") || rawHref.startsWith("//")) return null;
      const hashIdx = rawHref.indexOf("#");
      const hash = hashIdx >= 0 ? rawHref.slice(hashIdx) : "";
      const beforeHash = hashIdx >= 0 ? rawHref.slice(0, hashIdx) : rawHref;
      const qIdx = beforeHash.indexOf("?");
      const query = qIdx >= 0 ? beforeHash.slice(qIdx) : "";
      const cleanPath = (qIdx >= 0 ? beforeHash.slice(0, qIdx) : beforeHash).replace(/^\/+|\/+$/g, "");
      const base = rootPrefix === "./" ? "" : rootPrefix;
      if (!cleanPath) return `${base}index.html${query}${hash}`;
      if (cleanPath.endsWith(".html")) return `${base}${cleanPath}${query}${hash}`;
      return `${base}${cleanPath}/index.html${query}${hash}`;
    }

    document.addEventListener("click", (e) => {
      const a = e.target.closest("a[href]");
      if (!a) return;
      const raw = a.getAttribute("href");
      const target = resolveLocalHref(raw);
      if (target) {
        e.preventDefault();
        window.location.href = target;
      }
    });
  }

  function syncToolRegistryCount() {
    const count = TOOLS_CATALOG.length;
    document.querySelectorAll("[data-tool-count]").forEach((el) => {
      el.textContent = el.getAttribute("data-tool-count") === "plus" ? `${count}+` : String(count);
    });
  }

  function injectAccuracyCallout() {
    const id = window.SC_TOOL_ID || "";
    const slug = window.location && window.location.pathname ? window.location.pathname.replace(/^\/+|\/+$/g, "") : "";
    const key = id || slug;
    if (!key) return;

    const TAX_IDS = new Set(["income-tax-calculator", "salary-calculator", "rent-receipt-generator"]);
    const GST_IDS = new Set([
      "gst-calculator", "gst-inclusive-exclusive-calculator", "gstin-validator",
      "invoice-generator", "proforma-invoice-generator", "proforma-invoice-generator-free",
      "quotation-generator", "free-quotation-maker-pdf", "estimate-generator",
      "purchase-order-generator", "freelance-invoice-generator-india", "gst-bill-format-with-upi-qr"
    ]);
    const FIN_IDS = new Set([
      "emi-calculator", "emi-loan-calculator-india", "loan-calculator",
      "sip-calculator", "compound-interest-calculator", "profit-margin-calculator",
      "profit-margin-calculator-online", "discount-calculator"
    ]);

    let title = "";
    let body = "";
    if (TAX_IDS.has(key)) {
      title = "FY 2026–27 / Tax Year 2026–27 Estimation Notice";
      body = "Calculations follow standard Indian slab assumptions (excluding special-rate capital gains or surcharges on specific incomes) and run 100% locally in your browser with zero server uploads. Please verify final tax liability with a Chartered Accountant or the official Income Tax e-Filing portal before filing.";
    } else if (GST_IDS.has(key)) {
      title = "GST & Billing Accuracy Disclaimer";
      body = "Supports 2026 Indian GST slab presets (0%, 3%, 5%, 18%, 40%) and custom rates with exact 2-decimal rounding. You are responsible for verifying HSN/SAC codes, place-of-supply rules, and active GSTIN status on gst.gov.in before issuing invoices or filing GSTR-1/3B.";
    } else if (FIN_IDS.has(key)) {
      title = "Financial Estimation Notice";
      body = "Results are mathematical projections based solely on your entered rates and tenure. Actual bank EMIs, processing fees, floating interest rate resets, and mutual fund market returns may vary.";
    } else {
      return;
    }

    const sticky = document.querySelector(".tool-preview-sticky");
    if (!sticky || document.getElementById("scAccuracyCallout")) return;
    const box = document.createElement("div");
    box.id = "scAccuracyCallout";
    box.className = "sc-accuracy-callout";
    box.innerHTML = `<strong>${title}</strong><span>${body}</span>`;
    const existingMicro = sticky.querySelector(".sc-tool-micro-disclaimer");
    if (existingMicro) {
      existingMicro.replaceWith(box);
    } else {
      sticky.appendChild(box);
    }
  }

  function injectTypingNavLink() {
    const desktopMenu = document.querySelector(".sc-nav-menu");
    if (desktopMenu && !desktopMenu.querySelector('[data-nav-typing="true"]')) {
      const li = document.createElement("li");
      li.className = "sc-nav-item";
      li.setAttribute("role", "none");
      const a = document.createElement("a");
      a.href = "/typing-speed-test/";
      a.className = "sc-nav-typing-pill";
      a.setAttribute("data-nav-typing", "true");
      a.textContent = "⌨️ Typing Test";
      li.appendChild(a);
      desktopMenu.appendChild(li);
    }

    const mobileInner = document.querySelector("#mobileNavDrawer .ag-mobile-drawer-inner");
    if (mobileInner && !mobileInner.querySelector('[data-nav-typing="true"]')) {
      const a = document.createElement("a");
      a.href = "/typing-speed-test/";
      a.className = "mobile-direct-link mobile-typing-link";
      a.setAttribute("data-nav-typing", "true");
      a.textContent = "⌨️ Typing Test";
      const firstLink = mobileInner.firstElementChild;
      if (firstLink && firstLink.nextSibling) {
        mobileInner.insertBefore(a, firstLink.nextSibling);
      } else {
        mobileInner.prepend(a);
      }
    }
  }

  function bootPlatformShell() {
    syncToolRegistryCount();
    injectTypingNavLink();
    initThemeToggle();
    normalizeStaticIcons();
    injectAccuracyCallout();
    initUniversalLocalLinkResolver();
    initPlatformSections();
    renderPersonalWorkspaceBar();
    injectClearTempAndFeedback();
    initDropdownNavigation();
    initLiveSearch();
    registerServiceWorker();
    function showWhatsAppShare(container, toolLabel) {
      if (!container) return;
      const pageUrl = window.location.href.split("#")[0];
      const msg = `I just used ${toolLabel || "JapiKit"} (100% private in-browser tool, zero uploads): ${pageUrl}`;
      const href = `https://wa.me/?text=${encodeURIComponent(msg)}`;
      container.innerHTML = "";
      const wrap = document.createElement("div");
      wrap.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 12px;border-radius:10px;background:#f0fdf4;border:1px solid #bbf7d0;font-size:12.5px;color:#14532d;";
      const span = document.createElement("span");
      span.textContent = "Found this helpful? Share with a friend:";
      const a = document.createElement("a");
      a.href = href;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = "Share on WhatsApp →";
      a.style.cssText = "font-weight:700;color:#15803d;text-decoration:none;white-space:nowrap;";
      wrap.append(span, a);
      container.appendChild(wrap);
    }

    window.SC_UX = { toggleFavorite, getFavorites, getRecents, getRecentCategories, applyTheme, clearTempData, showWhatsAppShare };
    const saved = getSavedJapiKitLang();
    const sel = document.getElementById("headerLangSelect");
    if (sel && sel.value !== saved) {
      sel.value = saved;
    }
    applyPlatformI18n(saved);
    if (saved !== "en" && typeof window.applyLanguage === "function") {
      try { window.applyLanguage(saved); } catch {}
    }

    // Bind language switcher & mobile drawer automatically on standalone pages (About, Guides, Tool Router, etc.)
    if (sel && !window.SC_TOOL_ID && !document.body.dataset.scLangBound) {
      document.body.dataset.scLangBound = "1";
      sel.addEventListener("change", () => {
        applyPlatformI18n(sel.value);
        if (window.SC_PRO_MGR && typeof window.SC_PRO_MGR.syncUI === "function") window.SC_PRO_MGR.syncUI();
      });
    }

    const mobToggle = document.getElementById("mobileNavToggle");
    const mobDrawer = document.getElementById("mobileNavDrawer");
    if (mobToggle && mobDrawer && !mobToggle.dataset.scShellMobBound) {
      mobToggle.dataset.scShellMobBound = "1";
      const setMobileDrawer = (open) => {
        mobDrawer.classList.toggle("open", open);
        mobToggle.setAttribute("aria-expanded", open ? "true" : "false");
        mobDrawer.setAttribute("aria-hidden", open ? "false" : "true");
      };
      mobToggle.addEventListener("click", (e) => {
        e.stopPropagation();
        closeAllHeaderDropdowns(null);
        setMobileDrawer(!mobDrawer.classList.contains("open"));
      });
      mobDrawer.querySelectorAll("a").forEach((lnk) => {
        lnk.addEventListener("click", () => {
          setMobileDrawer(false);
        });
      });
      document.addEventListener("click", (e) => {
        if (!mobDrawer.classList.contains("open")) return;
        if (mobDrawer.contains(e.target) || mobToggle.contains(e.target)) return;
        setMobileDrawer(false);
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && mobDrawer.classList.contains("open")) {
          setMobileDrawer(false);
          mobToggle.focus();
        }
      });
    }

    // Persist preferred language when clicking crawlable footer language links (zero auto-redirects)
    document.querySelectorAll(".sc-footer-lang-bar a[data-lang-code]").forEach((lnk) => {
      lnk.addEventListener("click", () => {
        const lc = (lnk.getAttribute("data-lang-code") || "").toLowerCase();
        if (lc && PLATFORM_I18N[lc]) {
          try { localStorage.setItem("japikit_lang", lc); } catch {}
        }
      });
    });

    // Subtle, dismissible browser-language suggestion bar on homepage routes (NEVER auto-redirects bots or users)
    initLangSuggestionBar();
  }

  function initLangSuggestionBar() {
    const pageLang = (document.documentElement.getAttribute("data-sc-page-lang") || "").toLowerCase();
    if (!pageLang) return;
    try {
      if (sessionStorage.getItem("japikit_lang_bar_dismissed") === "1") return;
    } catch {}

    const navLangs = Array.isArray(navigator.languages) && navigator.languages.length
      ? navigator.languages
      : [navigator.language || ""];
    let matched = "";
    for (const raw of navLangs) {
      const code = String(raw || "").toLowerCase().split("-")[0];
      if (code && PLATFORM_I18N[code]) {
        matched = code;
        break;
      }
    }
    if (!matched || matched === pageLang) return;

    const LANG_LABELS = {
      en: "English", hi: "हिन्दी", es: "Español", fr: "Français", de: "Deutsch",
      pt: "Português", ja: "日本語", ru: "Русский", it: "Italiano", id: "Bahasa Indonesia",
      zh: "简体中文", ko: "한국어", bn: "বাংলা", ta: "தமிழ்"
    };
    const label = LANG_LABELS[matched] || matched.toUpperCase();
    const targetHref = matched === "en" ? "/" : `/${matched}/`;

    const bar = document.createElement("div");
    bar.className = "sc-lang-suggest-bar";
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", "Language suggestion");

    const text = document.createElement("span");
    text.textContent = `JapiKit is available in ${label}.`;

    const link = document.createElement("a");
    link.href = targetHref;
    link.className = "sc-lang-suggest-link";
    link.textContent = `Switch to ${label} →`;
    link.addEventListener("click", () => {
      try { localStorage.setItem("japikit_lang", matched); } catch {}
    });

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "sc-lang-suggest-close";
    closeBtn.setAttribute("aria-label", "Dismiss language suggestion");
    closeBtn.textContent = "×";
    closeBtn.addEventListener("click", () => {
      bar.remove();
      try { sessionStorage.setItem("japikit_lang_bar_dismissed", "1"); } catch {}
    });

    bar.append(text, link, closeBtn);
    document.body.insertBefore(bar, document.body.firstChild);
  }

  // Script is loaded at the bottom of <body> so all DOM nodes exist; boot immediately without waiting on slow CDN fonts
  bootPlatformShell();
})();
