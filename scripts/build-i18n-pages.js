#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const RTL_LANGS = new Set(["ar", "he", "fa", "ur"]);

const LANG_META = {
  en: {
    locale: "en_US",
    title: "JapiKit — Free Privacy-First Browser Tools, PDF & Invoices",
    description: "Free client-side browser tools for PDFs, images, GST invoices, QR codes, and calculators. 100% private with zero file uploads, available in 14 languages."
  },
  hi: {
    locale: "hi_IN",
    title: "JapiKit — मुफ़्त प्राइवेसी-फर्स्ट ब्राउज़र टूल्स, PDF, GST इनवॉइस और QR कोड",
    description: "PDF, इमेज, GST इनवॉइस, UPI QR कोड और कैलकुलेटर के लिए 100% प्राइवेट मुफ़्त क्लाइंट-साइड ब्राउज़र टूल्स—बिना फ़ाइल अपलोड और बिना लॉगिन, 14 भाषाओं में।"
  },
  es: {
    locale: "es_ES",
    title: "JapiKit — Herramientas de Navegador Gratis y Privadas: PDF, Facturas y QR",
    description: "Herramientas gratuitas 100% en tu navegador para PDF, imágenes, facturas, códigos QR y calculadoras. Privacidad total sin subir archivos, en 14 idiomas."
  },
  fr: {
    locale: "fr_FR",
    title: "JapiKit — Outils Navigateur Gratuits et Privés : PDF, Factures, QR & Calculs",
    description: "Outils gratuits 100 % côté client pour PDF, images, factures, QR codes et calculateurs. Confidentialité totale sans envoi de fichiers, en 14 langues."
  },
  de: {
    locale: "de_DE",
    title: "JapiKit — Kostenlose Datenschutz-Browser-Tools für PDF, Rechnungen & QR",
    description: "Kostenlose clientseitige Browser-Tools für PDFs, Bilder, Rechnungen, QR-Codes und Rechner. 100 % privat ohne Datei-Uploads in 14 Sprachen."
  },
  pt: {
    locale: "pt_BR",
    title: "JapiKit — Ferramentas de Navegador Grátis e Privadas: PDF, Faturas e QR",
    description: "Ferramentas gratuitas 100% no navegador para PDFs, imagens, faturas, códigos QR e calculadoras. Privacidade total sem upload de arquivos em 14 idiomas."
  },
  ja: {
    locale: "ja_JP",
    title: "JapiKit — プライバシー重視の無料ブラウザツール（PDF・請求書・QR・計算機）",
    description: "PDF・画像圧縮・請求書・QRコード・計算ツールをサーバー送信なしで100%ブラウザ内処理。登録不要・無料で14言語に対応。"
  },
  ru: {
    locale: "ru_RU",
    title: "JapiKit — Бесплатные приватные браузерные инструменты: PDF, счета и QR",
    description: "Бесплатные клиентские инструменты в браузере для PDF, изображений, счетов, QR-кодов и калькуляторов. 100% приватность без загрузки файлов на сервер на 14 языках."
  },
  it: {
    locale: "it_IT",
    title: "JapiKit — Strumenti Browser Gratuiti e Privati per PDF, Fatture e QR",
    description: "Strumenti gratuiti 100% nel browser per PDF, immagini, fatture, codici QR e calcolatori. Privacy totale senza caricamento di file su server, in 14 lingue."
  },
  id: {
    locale: "id_ID",
    title: "JapiKit — Alat Browser Gratis & Privat untuk PDF, Faktur, QR & Kalkulator",
    description: "Alat browser gratis 100% sisi klien untuk PDF, gambar, faktur, kode QR, dan kalkulator. Privasi penuh tanpa unggah file ke server dalam 14 bahasa."
  },
  zh: {
    locale: "zh_CN",
    title: "JapiKit — 免费隐私优先浏览器工具箱：PDF、发票、二维码与计算器",
    description: "100% 浏览器本地运行的免费 PDF、图片、发票、二维码和计算器工具，零服务器文件上传，免登录，支持 14 种语言。"
  },
  ko: {
    locale: "ko_KR",
    title: "JapiKit — 무료 개인정보 보호 브라우저 도구 (PDF, 인보이스, QR, 계산기)",
    description: "서버 업로드 없이 브라우저에서 100% 로컬 처리되는 무료 PDF, 이미지, 인보이스, QR 코드 및 계산기 도구 — 로그인 불필요, 14개 언어 지원."
  },
  bn: {
    locale: "bn_IN",
    title: "JapiKit — বিনামূল্যে প্রাইভেসি-ফার্স্ট ব্রাউজার টুলস: PDF, ইনভয়েস ও QR",
    description: "PDF, ছবি, GST ইনভয়েস, QR কোড এবং ক্যালকুলেটরের জন্য ১০০% প্রাইভেট ফ্রি ব্রাউজার টুলস—কোনো ফাইল আপলোড বা লগইন ছাড়াই ১৪টি ভাষায়।"
  },
  ta: {
    locale: "ta_IN",
    title: "JapiKit — இலவச தனியுரிமை உலாவி கருவிகள்: PDF, இன்வாய்ஸ் & QR",
    description: "PDF, படங்கள், GST இன்வாய்ஸ்கள், QR குறியீடுகள் மற்றும் கணக்கீட்டாளர்களுக்கான 100% தனியுரிமை இலவச உலாவி கருவிகள்—பதிவேற்றம் இன்றி 14 மொழிகளில்."
  }
};

const ALL_LANGS = Object.keys(LANG_META);

function escHtml(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function loadPlatformDictionaries() {
  const noop = () => {};
  const fakeDoc = {
    documentElement: { lang: "en", dir: "ltr", getAttribute: () => "", setAttribute: noop, removeAttribute: noop },
    body: { dataset: {}, classList: { toggle: noop, add: noop, remove: noop }, insertBefore: noop, firstChild: null },
    head: { appendChild: noop },
    readyState: "loading",
    addEventListener: noop,
    getElementById: () => null,
    querySelector: () => null,
    querySelectorAll: () => [],
    createElement: () => ({ setAttribute: noop, appendChild: noop, append: noop, addEventListener: noop, classList: { add: noop } })
  };
  const sandbox = {
    window: {},
    document: fakeDoc,
    navigator: { language: "en", languages: ["en"] },
    location: { pathname: "/", search: "", protocol: "https:" },
    localStorage: { getItem: () => null, setItem: noop, removeItem: noop },
    sessionStorage: { getItem: () => null, setItem: noop },
    URLSearchParams,
    console
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(ROOT, "assets", "i18n-14.js"), "utf8"), sandbox, { filename: "i18n-14.js" });
  vm.runInContext(fs.readFileSync(path.join(ROOT, "assets", "platform-shell.js"), "utf8"), sandbox, { filename: "platform-shell.js" });
  return sandbox.JAPIKIT_PLATFORM_I18N || {};
}

function preTranslateHtml(html, dict) {
  // Replace text inside elements that have data-i18n="key" (only leaf/text elements without nested tags)
  let out = html.replace(
    /(<[a-z0-9-]+\b[^>]*\bdata-i18n="([^"]+)"[^>]*>)([^<]*)(<\/[a-z0-9-]+>)/gi,
    (full, openTag, key, innerText, closeTag) => {
      if (Object.prototype.hasOwnProperty.call(dict, key) && dict[key]) {
        return openTag + escHtml(dict[key]) + closeTag;
      }
      return full;
    }
  );
  // Replace placeholder="..." on elements with data-i18n-placeholder="key"
  out = out.replace(
    /(<input\b[^>]*\bplaceholder=")([^"]*)("[^>]*\bdata-i18n-placeholder="([^"]+)"[^>]*>)/gi,
    (full, pre, oldPh, post, key) => {
      if (Object.prototype.hasOwnProperty.call(dict, key) && dict[key]) {
        return pre + escHtml(dict[key]) + post;
      }
      return full;
    }
  );
  return out;
}

function generateLocalizedHome(baseHtml, lang, dict) {
  const meta = LANG_META[lang];
  const dir = RTL_LANGS.has(lang) ? "rtl" : "ltr";
  const canonical = `https://japikit.com/${lang}/`;
  let html = baseHtml;

  // 1. Update <html> attributes
  html = html.replace(
    /<html\s+lang="en"\s+dir="ltr"\s+data-sc-root-prefix="\.\/"\s+data-sc-page-lang="en">/i,
    `<html lang="${lang}" dir="${dir}" data-sc-root-prefix="../" data-sc-page-lang="${lang}">`
  );

  // 2. Update <title>, <meta description>, canonical, OG, Twitter
  const tEsc = escHtml(meta.title);
  const dEsc = escHtml(meta.description);
  html = html.replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${tEsc}</title>`);
  html = html.replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i, () => `<meta name="description" content="${dEsc}" />`);
  html = html.replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i, () => `<link rel="canonical" href="${canonical}" />`);
  html = html.replace(/<meta\s+property="og:locale"\s+content="[^"]*"\s*\/?>/i, () => `<meta property="og:locale" content="${meta.locale}" />`);
  html = html.replace(/<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i, () => `<meta property="og:title" content="${tEsc}" />`);
  html = html.replace(/<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i, () => `<meta property="og:description" content="${dEsc}" />`);
  html = html.replace(/<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i, () => `<meta property="og:url" content="${canonical}" />`);
  html = html.replace(/<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i, () => `<meta name="twitter:title" content="${tEsc}" />`);
  html = html.replace(/<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i, () => `<meta name="twitter:description" content="${dEsc}" />`);

  // 3. Localize JSON-LD description & URL for the WebSite / WebApplication entries
  html = html.replace(
    /<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/i,
    (full, rawJson) => {
      try {
        const parsed = JSON.parse(rawJson);
        if (parsed && Array.isArray(parsed["@graph"])) {
          parsed["@graph"].forEach((node) => {
            if (node["@type"] === "Organization" || node["@type"] === "WebSite" || node["@type"] === "WebApplication" || node["@type"] === "SoftwareApplication") {
              node.description = meta.description;
            }
            if (node["@type"] === "WebApplication" || node["@type"] === "SoftwareApplication") {
              node.url = canonical;
              node.inLanguage = lang;
            }
            if (node["@type"] === "BreadcrumbList" && Array.isArray(node.itemListElement) && node.itemListElement[0]) {
              node.itemListElement[0].item = canonical;
            }
          });
        }
        return `<script type="application/ld+json">\n${JSON.stringify(parsed, null, 2)}\n  </script>`;
      } catch {
        return full;
      }
    }
  );

  // 4. Depth-match relative root asset paths (1 level deep: ../assets/..., ../favicon.svg, etc.)
  html = html
    .replace(/href="(favicon\.ico(?:\?[^"]*)?)"/g, 'href="../$1"')
    .replace(/href="(favicon\.svg(?:\?[^"]*)?)"/g, 'href="../$1"')
    .replace(/href="(favicon-32x32\.png(?:\?[^"]*)?)"/g, 'href="../$1"')
    .replace(/href="(favicon-16x16\.png(?:\?[^"]*)?)"/g, 'href="../$1"')
    .replace(/href="(apple-touch-icon\.png(?:\?[^"]*)?)"/g, 'href="../$1"')
    .replace(/href="(site\.webmanifest(?:\?[^"]*)?)"/g, 'href="../$1"')
    .replace(/(href|src)="assets\//g, '$1="../assets/');

  // 5. Mark active language in header <select> and footer crawlable switcher
  html = html.replace(
    new RegExp(`(<option\\s+value="${lang}")>`, "i"),
    `$1 selected>`
  );
  html = html
    .replace('href="/" hreflang="en" data-lang-code="en" aria-current="page"', 'href="/" hreflang="en" data-lang-code="en"')
    .replace(
      `href="/${lang}/" hreflang="${lang}" data-lang-code="${lang}"`,
      `href="/${lang}/" hreflang="${lang}" data-lang-code="${lang}" aria-current="page"`
    );

  // 6. Pre-translate static HTML text for every data-i18n & data-i18n-placeholder element
  const mergedDict = Object.assign({}, dict);
  html = preTranslateHtml(html, mergedDict);

  // 7. Localized Quick Tools links on /hi/, /de/, and /es/ homepages
  if (lang === "hi" || lang === "de" || lang === "es") {
    const LOCAL_QUICK_MAP = {
      hi: {
        "/compress-image-under-50kb": ["/hi/compress-image-under-50kb", "50KB से कम इमेज कंप्रेस"],
        "/compress-image-under-20kb": ["/hi/compress-image-under-20kb", "20KB से कम सिग्नेचर कंप्रेस"],
        "/jpg-to-webp-converter-offline": ["/hi/jpg-to-webp-converter-offline", "JPG से WebP कन्वर्टर"],
        "/resize-image-without-upload": ["/hi/resize-image-without-upload", "बिना अपलोड इमेज रीसाइज़"],
        "/jpg-to-pdf-without-upload": ["/hi/jpg-to-pdf-without-upload", "बिना अपलोड JPG से PDF"],
        "/split-pdf-pages-offline": ["/hi/split-pdf-pages-offline", "ऑफलाइन PDF पेज स्प्लिट"],
        "/free-quotation-maker-pdf": ["/hi/free-quotation-maker-pdf", "मुफ़्त कोटेशन मेकर PDF"],
        "/proforma-invoice-generator-free": ["/hi/proforma-invoice-generator-free", "प्रोफ़ॉर्मा इनवॉइस मेकर"],
        "/wifi-qr-code-generator-free": ["/hi/wifi-qr-code-generator-free", "मुफ़्त Wi-Fi QR कोड"],
        "/whatsapp-qr-code-generator": ["/hi/whatsapp-qr-code-generator", "WhatsApp QR कोड मेकर"],
        "/profit-margin-calculator-online": ["/hi/profit-margin-calculator-online", "प्रॉफिट मार्जिन कैलकुलेटर"],
        "/emi-loan-calculator-india": ["/hi/emi-loan-calculator-india", "EMI लोन कैलकुलेटर (INR)"]
      },
      de: {
        "/compress-image-under-50kb": ["/de/bild-unter-50kb-komprimieren", "Bild unter 50 KB komprimieren"],
        "/compress-image-under-20kb": ["/de/bild-unter-20kb-komprimieren", "Bild unter 20 KB komprimieren"],
        "/jpg-to-webp-converter-offline": ["/de/jpg-in-webp-umwandeln-offline", "JPG in WebP umwandeln"],
        "/resize-image-without-upload": ["/de/bild-groesse-aendern-ohne-upload", "Bildgröße ändern ohne Upload"],
        "/jpg-to-pdf-without-upload": ["/de/jpg-in-pdf-umwandeln-ohne-upload", "JPG in PDF umwandeln"],
        "/split-pdf-pages-offline": ["/de/pdf-seiten-trennen-offline", "PDF-Seiten trennen offline"],
        "/free-quotation-maker-pdf": ["/de/angebot-erstellen-kostenlos-pdf", "Angebot kostenlos erstellen"],
        "/proforma-invoice-generator-free": ["/de/proforma-rechnung-erstellen", "Proforma-Rechnung erstellen"],
        "/wifi-qr-code-generator-free": ["/de/wlan-qr-code-erstellen-kostenlos", "WLAN-QR-Code erstellen"],
        "/whatsapp-qr-code-generator": ["/de/whatsapp-qr-code-erstellen", "WhatsApp-QR-Code erstellen"],
        "/profit-margin-calculator-online": ["/de/gewinnmarge-berechnen", "Gewinnmarge berechnen"],
        "/emi-loan-calculator-india": ["/de/kreditrechner-raten-berechnen", "Kreditrechner Raten"]
      },
      es: {
        "/compress-image-under-50kb": ["/es/comprimir-imagen-menos-de-50kb", "Comprimir imagen menos de 50KB"],
        "/compress-image-under-20kb": ["/es/comprimir-imagen-menos-de-20kb", "Comprimir imagen menos de 20KB"],
        "/jpg-to-webp-converter-offline": ["/es/convertir-jpg-a-webp-sin-subir", "Convertir JPG a WebP offline"],
        "/resize-image-without-upload": ["/es/redimensionar-imagen-sin-subir", "Redimensionar imagen sin subir"],
        "/jpg-to-pdf-without-upload": ["/es/convertir-jpg-a-pdf-sin-subir", "Convertir JPG a PDF sin subir"],
        "/split-pdf-pages-offline": ["/es/dividir-pdf-sin-subir-archivos", "Dividir PDF sin subir archivos"],
        "/free-quotation-maker-pdf": ["/es/creador-de-presupuestos-gratis", "Creador de presupuestos gratis"],
        "/proforma-invoice-generator-free": ["/es/generador-factura-proforma-gratis", "Generador factura proforma"],
        "/wifi-qr-code-generator-free": ["/es/generador-qr-wifi-gratis", "Generador QR Wi-Fi gratis"],
        "/whatsapp-qr-code-generator": ["/es/generador-qr-whatsapp-gratis", "Generador QR WhatsApp"],
        "/profit-margin-calculator-online": ["/es/calculadora-margen-de-beneficio", "Calculadora margen beneficio"],
        "/emi-loan-calculator-india": ["/es/calculadora-cuota-prestamo", "Calculadora cuota préstamo"]
      }
    }[lang];

    for (const [enHref, [locHref, locLabel]] of Object.entries(LOCAL_QUICK_MAP)) {
      const linkRe = new RegExp(`<a href="${enHref}" class="quick-guide-chip"><span>[^<]*<\\/span>`, "g");
      html = html.replace(linkRe, () => `<a href="${locHref}" class="quick-guide-chip"><span>${escHtml(locLabel)}</span>`);
    }
  }

  return html;
}

function updateSitemapXml() {
  const sitemapPath = path.join(ROOT, "sitemap.xml");
  let xml = fs.readFileSync(sitemapPath, "utf8");

  // Ensure xmlns:xhtml namespace is declared on <urlset>
  if (!xml.includes("xmlns:xhtml=")) {
    xml = xml.replace(
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n        xmlns:xhtml="http://www.w3.org/1999/xhtml">'
    );
  }

  const xhtmlLinks = [
    ...ALL_LANGS.map((lc) => {
      const href = lc === "en" ? "https://japikit.com/" : `https://japikit.com/${lc}/`;
      return `    <xhtml:link rel="alternate" hreflang="${lc}" href="${href}" />`;
    }),
    `    <xhtml:link rel="alternate" hreflang="x-default" href="https://japikit.com/" />`
  ].join("\n");

  const homeAndLangEntries = ALL_LANGS.map((lc) => {
    const loc = lc === "en" ? "https://japikit.com/" : `https://japikit.com/${lc}/`;
    const prio = lc === "en" ? "1.0" : "0.9";
    return [
      "  <url>",
      `    <loc>${loc}</loc>`,
      "    <lastmod>2026-12-09</lastmod>",
      "    <changefreq>weekly</changefreq>",
      `    <priority>${prio}</priority>`,
      xhtmlLinks,
      "  </url>"
    ].join("\n");
  }).join("\n");

  // Replace existing Homepage block (and any previously generated localized homepage block) cleanly
  xml = xml.replace(
    /  <!-- Homepage & All Tools Directory -->[\s\S]*?(?=  <url>\s*<loc>https:\/\/japikit\.com\/tool\.html<\/loc>)/,
    `  <!-- Homepage (14 Languages with Bidirectional xhtml:link hreflang) & All Tools Directory -->\n${homeAndLangEntries}\n`
  );

  fs.writeFileSync(sitemapPath, xml, "utf8");
}

function main() {
  const allDicts = loadPlatformDictionaries();
  const baseHtml = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const generated = [];

  for (const lang of ALL_LANGS) {
    if (lang === "en") continue;
    const dict = Object.assign({}, allDicts.en || {}, allDicts[lang] || {});
    const localizedHtml = generateLocalizedHome(baseHtml, lang, dict);
    const dir = path.join(ROOT, lang);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "index.html"), localizedHtml, "utf8");
    generated.push(`${lang}/index.html`);
  }

  updateSitemapXml();

  console.log(JSON.stringify({
    status: "OK",
    languages: ALL_LANGS.length,
    generatedCount: generated.length,
    generated
  }, null, 2));
}

main();
