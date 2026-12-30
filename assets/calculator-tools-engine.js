/* ==========================================================================
   JapiKit Phase 2B — Shared 10 Calculator Tools Engine
   Instant real-time math, step-by-step formulas, visual bars, 5-language i18n
   (EN/HI/ES/FR/DE), PDF/PNG export, Copy/WhatsApp Share, Reset & Pro Unlock
   ========================================================================== */
(function () {
  "use strict";

  const TOOL_ID = window.SC_TOOL_ID || "";
  if (!TOOL_ID) return;

  const PRO_KEY_STORAGE = "japikit_pro_unlocked";
  const VALID_PRO_KEYS = ["SCOPEPRO2026", "SCOPE-PRO-2026", "JAPIKITPRO", "JAPIKITPRO2026", "JAPIKIT-PRO-2026"];

  const CALC_I18N = {
    en: {
      btnGenerate: "⚡ Calculate",
      btnPdf: "📄 Print / PDF",
      btnPng: "🖼 Download PNG",
      btnCopy: "📋 Copy Result",
      btnCopied: "✓ Result Copied!",
      btnWhatsApp: "📲 Share Result",
      btnReset: "↺ Reset",
      toastCalculated: "✓ Calculation updated!",
      toastCopied: "✓ Result copied to clipboard!",
      toastReset: "↺ Calculator reset to defaults",
      secInstructions: "How to Use This Calculator",
      secFaq: "Frequently Asked Questions",
      secRelated: "Related Calculator Tools",
      proUnlock: "✦ Activate Pro",
      proActive: "✓ Pro Active",
      proMobile: "✦ Pro",
      proMobileActive: "✓ Pro",
      formulaTitle: "Step-by-Step Mathematical Breakdown",
      footerNote: "Calculated with JapiKit • 100% Browser-Based",
      resultHeaders: {
        "gst-calculator": "GST CALCULATION SUMMARY",
        "emi-calculator": "EMI & LOAN BREAKDOWN",
        "percentage-calculator": "PERCENTAGE RESULT",
        "profit-margin-calculator": "PROFIT MARGIN & MARKUP",
        "discount-calculator": "DISCOUNT & SAVINGS SUMMARY",
        "salary-calculator": "SALARY & IN-HAND PAY BREAKDOWN",
        "age-calculator": "EXACT AGE & BIRTHDAY SUMMARY",
        "loan-calculator": "LOAN & PREPAYMENT SUMMARY",
        "compound-interest-calculator": "COMPOUND INTEREST PROJECTION",
        "income-tax-calculator": "INCOME TAX REGIME COMPARISON"
      },
      lbl: {
        baseAmount: "Base Amount",
        totalGst: "Total GST",
        finalAmount: "Final Net Amount",
        cgst: "CGST",
        sgst: "SGST",
        igst: "IGST",
        monthlyEmi: "Monthly EMI",
        totalInterest: "Total Interest",
        totalPayment: "Total Payment",
        principal: "Principal",
        interest: "Interest",
        year: "Year",
        balance: "Balance",
        result: "Calculated Result",
        grossProfit: "Gross Profit",
        profitMargin: "Profit Margin",
        markup: "Markup",
        costPrice: "Cost Price",
        sellingPrice: "Selling Price",
        youSave: "You Save",
        finalPrice: "Final Price",
        effSavings: "Effective Savings",
        originalPrice: "Original Price",
        monthlyInHand: "Monthly In-Hand",
        monthlyGross: "Monthly Gross",
        annualCtc: "Annual CTC",
        earnings: "Monthly Earnings",
        deductions: "Monthly Deductions",
        years: "Years",
        months: "Months",
        days: "Days",
        nextBirthday: "Next Birthday Countdown",
        totalInvested: "Total Invested",
        interestEarned: "Interest Earned",
        maturityValue: "Maturity Value",
        newRegime: "New Tax Regime",
        oldRegime: "Old Tax Regime",
        recommended: "Saves More",
        taxableIncome: "Taxable Income",
        slabTax: "Slab Tax",
        cess: "Health & Ed. Cess (4%)",
        netTax: "Net Tax Payable"
      }
    },
    hi: {
      btnGenerate: "⚡ गणना करें",
      btnPdf: "📄 प्रिंट / PDF",
      btnPng: "🖼 PNG डाउनलोड",
      btnCopy: "📋 परिणाम कॉपी करें",
      btnCopied: "✓ कॉपी हो गया!",
      btnWhatsApp: "📲 परिणाम शेयर करें",
      btnReset: "↺ रीसेट",
      toastCalculated: "✓ गणना अपडेट हो गई!",
      toastCopied: "✓ परिणाम कॉपी हो गया!",
      toastReset: "↺ कैलकुलेटर रीसेट हो गया",
      secInstructions: "इस कैलकुलेटर का उपयोग कैसे करें",
      secFaq: "अक्सर पूछे जाने वाले प्रश्न",
      secRelated: "संबंधित कैलकुलेटर टूल्स",
      proUnlock: "✦ Pro अनलॉक करें",
      proActive: "✓ Pro सक्रिय",
      proMobile: "✦ Pro",
      proMobileActive: "✓ Pro",
      formulaTitle: "स्टेप-बाय-स्टेप गणितीय विवरण",
      footerNote: "JapiKit द्वारा गणना • 100% ब्राउज़र आधारित",
      resultHeaders: {
        "gst-calculator": "जीएसटी गणना (GST SUMMARY)",
        "emi-calculator": "ईएमआई विवरण (EMI BREAKDOWN)",
        "percentage-calculator": "प्रतिशत परिणाम (PERCENTAGE)",
        "profit-margin-calculator": "लाभ मार्जिन और मार्कअप",
        "discount-calculator": "छूट और बचत विवरण",
        "salary-calculator": "वेतन और इन-हैंड सैलरी विवरण",
        "age-calculator": "सटीक आयु विवरण (AGE SUMMARY)",
        "loan-calculator": "लोन और प्रीपेमेंट विवरण",
        "compound-interest-calculator": "चक्रवृद्धि ब्याज अनुमान",
        "income-tax-calculator": "आयकर व्यवस्था तुलना (NEW VS OLD)"
      },
      lbl: {
        baseAmount: "मूल राशि (Base)",
        totalGst: "कुल GST",
        finalAmount: "अंतिम राशि (Net)",
        cgst: "CGST",
        sgst: "SGST",
        igst: "IGST",
        monthlyEmi: "मासिक EMI",
        totalInterest: "कुल ब्याज",
        totalPayment: "कुल भुगतान",
        principal: "मूलधन",
        interest: "ब्याज",
        year: "वर्ष",
        balance: "शेष",
        result: "गणना परिणाम",
        grossProfit: "सकल लाभ",
        profitMargin: "लाभ मार्जिन",
        markup: "मार्कअप",
        costPrice: "लागत मूल्य",
        sellingPrice: "विक्रय मूल्य",
        youSave: "आपकी बचत",
        finalPrice: "अंतिम मूल्य",
        effSavings: "प्रभावी बचत",
        originalPrice: "मूल कीमत",
        monthlyInHand: "मासिक इन-हैंड",
        monthlyGross: "मासिक ग्रॉस",
        annualCtc: "वार्षिक CTC",
        earnings: "मासिक आय",
        deductions: "मासिक कटौती",
        years: "वर्ष",
        months: "महीने",
        days: "दिन",
        nextBirthday: "अगले जन्मदिन की उल्टी गिनती",
        totalInvested: "कुल निवेश",
        interestEarned: "अर्जित ब्याज",
        maturityValue: "परिपक्वता मूल्य",
        newRegime: "नई कर व्यवस्था",
        oldRegime: "पुरानी कर व्यवस्था",
        recommended: "अधिक बचत",
        taxableIncome: "कर योग्य आय",
        slabTax: "स्लैब टैक्स",
        cess: "सेस (4%)",
        netTax: "कुल देय कर"
      }
    },
    es: {
      btnGenerate: "⚡ Calcular",
      btnPdf: "📄 Imprimir / PDF",
      btnPng: "🖼 Descargar PNG",
      btnCopy: "📋 Copiar Resultado",
      btnCopied: "✓ ¡Copiado!",
      btnWhatsApp: "📲 Compartir",
      btnReset: "↺ Reiniciar",
      toastCalculated: "✓ ¡Cálculo actualizado!",
      toastCopied: "✓ ¡Resultado copiado!",
      toastReset: "↺ Calculadora restablecida",
      secInstructions: "Cómo usar esta calculadora",
      secFaq: "Preguntas Frecuentes",
      secRelated: "Calculadoras Relacionadas",
      proUnlock: "✦ Activar Pro",
      proActive: "✓ Pro Activo",
      proMobile: "✦ Pro",
      proMobileActive: "✓ Pro",
      formulaTitle: "Desglose Matemático Paso a Paso",
      footerNote: "Calculado con JapiKit • 100% en el navegador",
      resultHeaders: {
        "gst-calculator": "RESUMEN DE IMPUESTO GST",
        "emi-calculator": "DESGLOSE DE CUOTA EMI",
        "percentage-calculator": "RESULTADO DE PORCENTAJE",
        "profit-margin-calculator": "MARGEN DE BENEFICIO Y RECARGO",
        "discount-calculator": "RESUMEN DE DESCUENTO",
        "salary-calculator": "DESGLOSE DE SALARIO NETO",
        "age-calculator": "EDAD EXACTA Y CUMPLEAÑOS",
        "loan-calculator": "RESUMEN DE PRÉSTAMO Y PREPAGO",
        "compound-interest-calculator": "PROYECCIÓN DE INTERÉS COMPUESTO",
        "income-tax-calculator": "COMPARATIVA DE IMPUESTO SOBRE LA RENTA"
      },
      lbl: {
        baseAmount: "Importe Base",
        totalGst: "GST Total",
        finalAmount: "Importe Final",
        cgst: "CGST",
        sgst: "SGST",
        igst: "IGST",
        monthlyEmi: "Cuota Mensual",
        totalInterest: "Interés Total",
        totalPayment: "Pago Total",
        principal: "Capital",
        interest: "Interés",
        year: "Año",
        balance: "Saldo",
        result: "Resultado Calculado",
        grossProfit: "Beneficio Bruto",
        profitMargin: "Margen de Beneficio",
        markup: "Recargo (Markup)",
        costPrice: "Precio de Costo",
        sellingPrice: "Precio de Venta",
        youSave: "Ahorras",
        finalPrice: "Precio Final",
        effSavings: "Ahorro Efectivo",
        originalPrice: "Precio Original",
        monthlyInHand: "Neto Mensual",
        monthlyGross: "Bruto Mensual",
        annualCtc: "CTC Anual",
        earnings: "Ingresos Mensuales",
        deductions: "Deducciones Mensuales",
        years: "Años",
        months: "Meses",
        days: "Días",
        nextBirthday: "Cuenta regresiva próximo cumpleaños",
        totalInvested: "Total Invertido",
        interestEarned: "Interés Ganado",
        maturityValue: "Valor al Vencimiento",
        newRegime: "Nuevo Régimen",
        oldRegime: "Régimen Anterior",
        recommended: "Ahorra Más",
        taxableIncome: "Base Imponible",
        slabTax: "Impuesto por Tramo",
        cess: "Recargo (4%)",
        netTax: "Impuesto Neto"
      }
    },
    fr: {
      btnGenerate: "⚡ Calculer",
      btnPdf: "📄 Imprimer / PDF",
      btnPng: "🖼 Télécharger PNG",
      btnCopy: "📋 Copier le Résultat",
      btnCopied: "✓ Copié !",
      btnWhatsApp: "📲 Partager",
      btnReset: "↺ Réinitialiser",
      toastCalculated: "✓ Calcul mis à jour !",
      toastCopied: "✓ Résultat copié !",
      toastReset: "↺ Calculatrice réinitialisée",
      secInstructions: "Comment utiliser ce calculateur",
      secFaq: "Questions Fréquentes",
      secRelated: "Calculateurs Associés",
      proUnlock: "✦ Activer Pro",
      proActive: "✓ Pro Actif",
      proMobile: "✦ Pro",
      proMobileActive: "✓ Pro",
      formulaTitle: "Détail Mathématique Étape par Étape",
      footerNote: "Calculé avec JapiKit • 100% dans le navigateur",
      resultHeaders: {
        "gst-calculator": "RÉSUMÉ DE LA TAXE GST",
        "emi-calculator": "DÉTAIL DES MENSUALITÉS EMI",
        "percentage-calculator": "RÉSULTAT DE POURCENTAGE",
        "profit-margin-calculator": "MARGE BÉNÉFICIAIRE ET MAJORATION",
        "discount-calculator": "RÉSUMÉ DES REMISES",
        "salary-calculator": "DÉTAIL DU SALAIRE NET",
        "age-calculator": "ÂGE EXACT ET ANNIVERSAIRE",
        "loan-calculator": "RÉSUMÉ DU PRÊT ET PRÉPAIEMENT",
        "compound-interest-calculator": "PROJECTION D'INTÉRÊTS COMPOSÉS",
        "income-tax-calculator": "COMPARAISON IMPÔT SUR LE REVENU"
      },
      lbl: {
        baseAmount: "Montant HT",
        totalGst: "GST Total",
        finalAmount: "Montant TTC",
        cgst: "CGST",
        sgst: "SGST",
        igst: "IGST",
        monthlyEmi: "Mensualité",
        totalInterest: "Intérêts Totaux",
        totalPayment: "Coût Total",
        principal: "Capital",
        interest: "Intérêts",
        year: "Année",
        balance: "Solde",
        result: "Résultat Calculé",
        grossProfit: "Marge Brute",
        profitMargin: "Taux de Marge",
        markup: "Taux de Marque",
        costPrice: "Prix de Revient",
        sellingPrice: "Prix de Vente",
        youSave: "Économie",
        finalPrice: "Prix Final",
        effSavings: "Économie Effective",
        originalPrice: "Prix Initial",
        monthlyInHand: "Net Mensuel",
        monthlyGross: "Brut Mensuel",
        annualCtc: "CTC Annuel",
        earnings: "Gains Mensuels",
        deductions: "Retenues Mensuelles",
        years: "Ans",
        months: "Mois",
        days: "Jours",
        nextBirthday: "Compte à rebours prochain anniversaire",
        totalInvested: "Total Investi",
        interestEarned: "Intérêts Gagnés",
        maturityValue: "Valeur Finale",
        newRegime: "Nouveau Régime",
        oldRegime: "Ancien Régime",
        recommended: "Plus Avantageux",
        taxableIncome: "Revenu Imposable",
        slabTax: "Impôt par Tranche",
        cess: "Taxe Additionnelle (4%)",
        netTax: "Impôt Net à Payer"
      }
    },
    de: {
      btnGenerate: "⚡ Berechnen",
      btnPdf: "📄 Drucken / PDF",
      btnPng: "🖼 PNG laden",
      btnCopy: "📋 Ergebnis kopieren",
      btnCopied: "✓ Kopiert!",
      btnWhatsApp: "📲 Teilen",
      btnReset: "↺ Zurücksetzen",
      toastCalculated: "✓ Berechnung aktualisiert!",
      toastCopied: "✓ Ergebnis kopiert!",
      toastReset: "↺ Rechner zurückgesetzt",
      secInstructions: "Anleitung für diesen Rechner",
      secFaq: "Häufig gestellte Fragen",
      secRelated: "Verwandte Rechner-Tools",
      proUnlock: "✦ Pro aktivieren",
      proActive: "✓ Pro Aktiv",
      proMobile: "✦ Pro",
      proMobileActive: "✓ Pro",
      formulaTitle: "Schritt-für-Schritt-Berechnung",
      footerNote: "Berechnet mit JapiKit • 100% im Browser",
      resultHeaders: {
        "gst-calculator": "GST-STEUERBERECHNUNG",
        "emi-calculator": "EMI-RATENÜBERSICHT",
        "percentage-calculator": "PROZENTERGEBNIS",
        "profit-margin-calculator": "GEWINNMARGE & AUFSCHLAG",
        "discount-calculator": "RABATT- & ERSPARNISÜBERSICHT",
        "salary-calculator": "GEHALTS- & NETTOBERECHNUNG",
        "age-calculator": "GENAUES ALTER & GEBURTSTAG",
        "loan-calculator": "KREDIT- & SONDERTILGUNGSÜBERSICHT",
        "compound-interest-calculator": "ZINSESZINS-PROGNOSE",
        "income-tax-calculator": "EINKOMMENSTEUER-VERGLEICH"
      },
      lbl: {
        baseAmount: "Nettobetrag",
        totalGst: "GST Gesamt",
        finalAmount: "Endbetrag",
        cgst: "CGST",
        sgst: "SGST",
        igst: "IGST",
        monthlyEmi: "Monatsrate",
        totalInterest: "Zinsen Gesamt",
        totalPayment: "Gesamtzahlung",
        principal: "Kreditbetrag",
        interest: "Zinsen",
        year: "Jahr",
        balance: "Restschuld",
        result: "Berechnetes Ergebnis",
        grossProfit: "Bruttogewinn",
        profitMargin: "Gewinnmarge",
        markup: "Aufschlag (Markup)",
        costPrice: "Einkaufspreis",
        sellingPrice: "Verkaufspreis",
        youSave: "Sie sparen",
        finalPrice: "Endpreis",
        effSavings: "Effektive Ersparnis",
        originalPrice: "Originalpreis",
        monthlyInHand: "Netto / Monat",
        monthlyGross: "Brutto / Monat",
        annualCtc: "Jahres-CTC",
        earnings: "Monatliche Bezüge",
        deductions: "Monatliche Abzüge",
        years: "Jahre",
        months: "Monate",
        days: "Tage",
        nextBirthday: "Countdown zum nächsten Geburtstag",
        totalInvested: "Gesamt investiert",
        interestEarned: "Erzielte Zinsen",
        maturityValue: "Endwert",
        newRegime: "Neues Steuerregime",
        oldRegime: "Altes Steuerregime",
        recommended: "Spart mehr",
        taxableIncome: "Zu versteuerndes Einkommen",
        slabTax: "Tarifsteuer",
        cess: "Zuschlag (4%)",
        netTax: "Nettosteuer"
      }
    }
  };

  let currentLang = "en";
  let lastPlainText = "";

  // ==================== HELPERS ====================
  function tDict() {
    if (window.SC_I18N_14 && typeof window.SC_I18N_14.resolveDict === "function") {
      return window.SC_I18N_14.resolveDict(CALC_I18N, currentLang, "calculator");
    }
    return CALC_I18N[currentLang] || CALC_I18N.en;
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function num(v, fallback = 0) {
    const n = parseFloat(String(v == null ? "" : v).replace(/,/g, ""));
    return Number.isFinite(n) ? n : fallback;
  }

  function round2(v) {
    const n = Number(v);
    return Number.isFinite(n) ? Math.round((n + Number.EPSILON) * 100) / 100 : 0;
  }

  function calcGstMath(amountRaw, rateRaw, mode = "exclusive") {
    const amount = Math.min(1e12, Math.max(0, num(amountRaw, 0)));
    const rate = Math.min(100, Math.max(0, num(rateRaw, 0)));
    let base = 0, gstAmt = 0, finalAmt = 0;
    if (mode === "exclusive") {
      base = round2(amount);
      gstAmt = round2(base * (rate / 100));
      finalAmt = round2(base + gstAmt);
    } else {
      finalAmt = round2(amount);
      base = round2((finalAmt * 100) / (100 + rate));
      gstAmt = round2(finalAmt - base);
    }
    const cgst = round2(gstAmt / 2);
    const sgst = round2(gstAmt - cgst);
    return { base, gstAmt, finalAmt, cgst, sgst, igst: gstAmt, rate };
  }

  function calcEmiMath(principalRaw, annualRateRaw, monthsRaw) {
    const P = Math.min(1e12, Math.max(0, num(principalRaw, 0)));
    const annualRate = Math.min(100, Math.max(0, num(annualRateRaw, 0)));
    const n = Math.min(600, Math.max(1, Math.round(num(monthsRaw, 1))));
    const r = annualRate / 12 / 100;
    const pow = Math.pow(1 + r, n);
    const rawEmi = (r === 0 || !Number.isFinite(pow) || pow === 1)
      ? (r === 0 ? P / n : P * r)
      : (P * r * pow) / (pow - 1);
    const emi = Number.isFinite(rawEmi) ? rawEmi : 0;
    const totalPay = emi * n;
    const totalInt = Math.max(0, totalPay - P);
    return { P, annualRate, n, r, emi, totalPay, totalInt };
  }

  function calcSurcharge(taxAmount, taxableIncome, isNewRegime) {
    if (taxAmount <= 0 || taxableIncome <= 5000000) return 0;
    const tiers = isNewRegime
      ? [
          { limit: 5000000, rate: 0 },
          { limit: 10000000, rate: 0.10 },
          { limit: 20000000, rate: 0.15 },
          { limit: Infinity, rate: 0.25 }
        ]
      : [
          { limit: 5000000, rate: 0 },
          { limit: 10000000, rate: 0.10 },
          { limit: 20000000, rate: 0.15 },
          { limit: 50000000, rate: 0.25 },
          { limit: Infinity, rate: 0.37 }
        ];
    let rate = 0;
    for (const t of tiers) {
      if (taxableIncome <= t.limit) { rate = t.rate; break; }
    }
    return Math.round(taxAmount * rate);
  }

  function calcIncomeTaxMath({ fy = "2026-27", taxpayerType = "salaried", gross = 1500000, ageGroup = "below60", d80c = 150000, d80d = 25000, dHra = 120000, dNps = 50000 }) {
    const cleanGross = Math.min(1e11, Math.max(0, num(gross, 0)));
    const isSalaried = taxpayerType !== "business";
    const isModernNew = fy === "2026-27" || fy === "2025-26";

    // NEW REGIME
    const newStdDed = isSalaried ? Math.min(75000, cleanGross) : 0;
    const newTaxable = Math.max(0, cleanGross - newStdDed);
    const newSlabs = isModernNew
      ? [
          { upto: 400000, rate: 0 },
          { upto: 800000, rate: 5 },
          { upto: 1200000, rate: 10 },
          { upto: 1600000, rate: 15 },
          { upto: 2000000, rate: 20 },
          { upto: 2400000, rate: 25 },
          { upto: Infinity, rate: 30 }
        ]
      : [
          { upto: 300000, rate: 0 },
          { upto: 700000, rate: 5 },
          { upto: 1000000, rate: 10 },
          { upto: 1200000, rate: 15 },
          { upto: 1500000, rate: 20 },
          { upto: Infinity, rate: 30 }
        ];
    const newCalc = calcSlabBreakdown(newTaxable, newSlabs);
    let newTaxAfterRebate = newCalc.totalTax;
    const newRebateLimit = isModernNew ? 1200000 : 700000;
    const newMaxRebate = isModernNew ? 60000 : 25000;
    if (newTaxable <= newRebateLimit) {
      newTaxAfterRebate = Math.max(0, newTaxAfterRebate - newMaxRebate);
    } else {
      const excess = newTaxable - newRebateLimit;
      if (newTaxAfterRebate > excess) newTaxAfterRebate = excess;
    }
    const newSurcharge = calcSurcharge(newTaxAfterRebate, newTaxable, true);
    const newCess = Math.round((newTaxAfterRebate + newSurcharge) * 0.04);
    const newNetTax = Math.round(newTaxAfterRebate + newSurcharge + newCess);

    // OLD REGIME
    const oldStdDed = isSalaried ? Math.min(50000, cleanGross) : 0;
    const clean80c = Math.min(150000, Math.max(0, num(d80c, 0)));
    const clean80d = Math.max(0, num(d80d, 0));
    const cleanHra = Math.max(0, num(dHra, 0));
    const cleanNps = Math.min(50000, Math.max(0, num(dNps, 0)));
    const oldTotalDed = oldStdDed + clean80c + clean80d + cleanHra + cleanNps;
    const oldTaxable = Math.max(0, cleanGross - oldTotalDed);
    const oldExempt = ageGroup === "super" ? 500000 : (ageGroup === "senior" ? 300000 : 250000);
    const oldSlabs = ageGroup === "super"
      ? [{ upto: 500000, rate: 0 }, { upto: 1000000, rate: 20 }, { upto: Infinity, rate: 30 }]
      : [{ upto: oldExempt, rate: 0 }, { upto: 500000, rate: 5 }, { upto: 1000000, rate: 20 }, { upto: Infinity, rate: 30 }];
    const oldCalc = calcSlabBreakdown(oldTaxable, oldSlabs);
    let oldTaxAfterRebate = oldCalc.totalTax;
    if (oldTaxable <= 500000) oldTaxAfterRebate = Math.max(0, oldTaxAfterRebate - 12500);
    const oldSurcharge = calcSurcharge(oldTaxAfterRebate, oldTaxable, false);
    const oldCess = Math.round((oldTaxAfterRebate + oldSurcharge) * 0.04);
    const oldNetTax = Math.round(oldTaxAfterRebate + oldSurcharge + oldCess);

    return {
      fy, taxpayerType, cleanGross,
      newStdDed, newTaxable, newCalc, newTaxAfterRebate, newSurcharge, newCess, newNetTax,
      oldStdDed, oldTotalDed, oldTaxable, oldCalc, oldTaxAfterRebate, oldSurcharge, oldCess, oldNetTax
    };
  }

  window.JAPIKIT_CALC_MATH = { calcGstMath, calcEmiMath, calcIncomeTaxMath, round2 };

  function valOf(id, fallback = "") {
    const el = document.getElementById(id);
    return el ? el.value : fallback;
  }

  function fmtNum(v, decimals = 2) {
    const raw = num(v, 0);
    const n = Number.isFinite(raw) ? raw : 0;
    const hasFrac = Math.abs(n % 1) > 1e-6;
    return n.toLocaleString("en-IN", {
      minimumFractionDigits: hasFrac ? Math.min(2, decimals) : 0,
      maximumFractionDigits: decimals
    });
  }

  function fmtMoney(v, cur = "₹") {
    const n = num(v);
    const sign = n < 0 ? "-" : "";
    return `${sign}${cur}${fmtNum(Math.abs(n), 2)}`;
  }

  function fmtPct(v) {
    return `${fmtNum(v, 2)}%`;
  }

  function todayISO() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function showToast(msg) {
    const el = document.getElementById("toolToast");
    if (!el) return;
    el.textContent = msg;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => { el.textContent = ""; }, 3000);
  }
  window.showToast = showToast;

  // ==================== PRO STATE & MODAL ====================
  function isProUnlocked() {
    if (window.SC_PRO_MGR && typeof window.SC_PRO_MGR.isPro === "function") return window.SC_PRO_MGR.isPro();
    try { return localStorage.getItem(PRO_KEY_STORAGE) === "true"; } catch { return false; }
  }

  function syncProUI() {
    if (window.SC_PRO_MGR && typeof window.SC_PRO_MGR.syncUI === "function") {
      window.SC_PRO_MGR.syncUI();
      return;
    }
    const unlocked = isProUnlocked();
    document.body.classList.toggle("pro-unlocked", unlocked);
    const d = tDict();
    const btn = document.getElementById("proUnlockBtn");
    const desk = document.getElementById("proUnlockDesktopText");
    const mob = document.getElementById("proUnlockMobileText");
    if (btn) btn.classList.toggle("is-pro-active", unlocked);
    if (desk) desk.textContent = unlocked ? d.proActive : d.proUnlock;
    if (mob) mob.textContent = unlocked ? d.proMobileActive : d.proMobile;
  }

  function openProModal() {
    document.getElementById("proModal")?.classList.add("open");
  }

  function closeProModal() {
    document.getElementById("proModal")?.classList.remove("open");
  }

  function unlockProNow() {
    try { localStorage.setItem(PRO_KEY_STORAGE, "true"); } catch {}
    syncProUI();
    closeProModal();
    if (window.SC_SEO && typeof window.SC_SEO.initAdSlots === "function") window.SC_SEO.initAdSlots();
    renderCalculation();
    showToast("✓ JapiKit Pro unlocked! White-label PDF & PNG exports active.");
  }

  // ==================== VISUAL SPLIT BAR HELPER ====================
  function splitBarHtml(primaryVal, secondaryVal, label1, label2, secondaryClass = "calc-split-secondary") {
    const p = Math.max(0, num(primaryVal));
    const s = Math.max(0, num(secondaryVal));
    const sum = p + s || 1;
    const pPct = Math.round((p / sum) * 1000) / 10;
    const sPct = Math.round((100 - pPct) * 10) / 10;
    const dot2Color = secondaryClass === "calc-split-accent" ? "#f59e0b" : "#10b981";
    return `
      <div class="calc-split-wrap">
        <div class="calc-split-bar">
          <div class="calc-split-primary" style="width:${pPct}%;"></div>
          <div class="${secondaryClass}" style="width:${sPct}%;"></div>
        </div>
        <div class="calc-split-legend">
          <span><span class="calc-dot" style="background:#0284c7;"></span>${esc(label1)}: <strong>${pPct}%</strong></span>
          <span><span class="calc-dot" style="background:${dot2Color};"></span>${esc(label2)}: <strong>${sPct}%</strong></span>
        </div>
      </div>
    `;
  }

  function formulaBoxHtml(steps) {
    const d = tDict();
    return `
      <div class="calc-formula-box">
        <div class="calc-formula-title">${esc(d.formulaTitle)}</div>
        <ol class="calc-formula-steps">${steps.map((s) => `<li>${s}</li>`).join("")}</ol>
      </div>
    `;
  }

  function syncWhatsAppHref() {
    const wa = document.getElementById("toolWhatsAppBtn");
    if (wa && lastPlainText) {
      wa.href = "https://wa.me/?text=" + encodeURIComponent(lastPlainText);
    }
  }

  // ==================== INCOME TAX HELPER ====================
  function calcSlabBreakdown(taxableIncome, slabs) {
    let totalTax = 0;
    const rows = [];
    let prev = 0;
    for (const slab of slabs) {
      const upper = slab.upto;
      const inSlab = Math.max(0, Math.min(taxableIncome, upper) - prev);
      const tax = inSlab * (slab.rate / 100);
      totalTax += tax;
      if (inSlab > 0 || prev === 0) {
        rows.push({
          range: upper === Infinity ? `Above ₹${fmtNum(prev / 100000, 1)}L` : `₹${fmtNum(prev / 100000, 1)}L – ₹${fmtNum(upper / 100000, 1)}L`,
          rate: `${slab.rate}%`,
          taxable: inSlab,
          tax
        });
      }
      prev = upper;
      if (taxableIncome <= upper) break;
    }
    return { totalTax, rows };
  }

  // ==================== MAIN CALCULATION ROUTER ====================
  function renderCalculation() {
    const card = document.getElementById("toolPreviewCard");
    if (!card) return;
    card.classList.add("result-panel-mode");
    const d = tDict();
    const L = d.lbl;
    const cur = valOf("currency", "₹");
    const heading = d.resultHeaders[TOOL_ID] || "CALCULATION RESULT";
    const wmHtml = ""; // 100% Free Calculator — zero watermarks, zero paywalls

    // ---- 1. GST CALCULATOR ----
    if (TOOL_ID === "gst-calculator") {
      const mode = valOf("gstMode", "exclusive"); // exclusive | inclusive
      const supply = valOf("gstSupply", "intra"); // intra | inter
      const g = calcGstMath(valOf("gstAmount", "10000"), valOf("gstRate", "18"), mode);
      const { base, gstAmt, finalAmt, cgst, sgst, rate } = g;

      const steps = [];
      if (mode === "exclusive") {
        steps.push(`GST Exclusive Formula: <code>GST = Base × (Rate ÷ 100)</code>`);
        steps.push(`Total GST = <code>${fmtMoney(base, cur)} × ${rate}% = ${fmtMoney(gstAmt, cur)}</code>`);
        steps.push(`Final Net Amount = <code>${fmtMoney(base, cur)} + ${fmtMoney(gstAmt, cur)} = ${fmtMoney(finalAmt, cur)}</code>`);
      } else {
        steps.push(`GST Inclusive Formula: <code>Base = Total × 100 ÷ (100 + Rate)</code>`);
        steps.push(`Base Price = <code>${fmtMoney(finalAmt, cur)} × 100 ÷ ${100 + rate} = ${fmtMoney(base, cur)}</code>`);
        steps.push(`Extracted GST = <code>${fmtMoney(finalAmt, cur)} − ${fmtMoney(base, cur)} = ${fmtMoney(gstAmt, cur)}</code>`);
      }

      const halfRate = rate / 2;
      if (supply === "intra") {
        steps.push(`Intra-State 50/50 Split: <code>CGST (${fmtNum(halfRate, 2)}%) = ${fmtMoney(cgst, cur)}</code> &amp; <code>SGST (${fmtNum(halfRate, 2)}%) = ${fmtMoney(sgst, cur)}</code>`);
      } else {
        steps.push(`Inter-State Supply: <code>IGST (${fmtNum(rate, 2)}%) = ${fmtMoney(gstAmt, cur)}</code>`);
      }

      const taxRows = supply === "intra"
        ? `
          <tr><td>${esc(L.cgst)} (${fmtNum(halfRate, 2)}%)</td><td class="num"><strong>${esc(fmtMoney(cgst, cur))}</strong></td></tr>
          <tr><td>${esc(L.sgst)} (${fmtNum(halfRate, 2)}%)</td><td class="num"><strong>${esc(fmtMoney(sgst, cur))}</strong></td></tr>
        `
        : `<tr><td>${esc(L.igst)} (${fmtNum(rate, 2)}%)</td><td class="num"><strong>${esc(fmtMoney(gstAmt, cur))}</strong></td></tr>`;

      card.innerHTML = `
        <div class="doc-card-header">
          <div>
            <div class="doc-type-kicker">${esc(heading)}</div>
            <div class="doc-brand-name">${esc(fmtMoney(finalAmt, cur))}</div>
            <div class="doc-brand-sub">${mode === "exclusive" ? "GST Exclusive (Add GST)" : "GST Inclusive (Extract GST)"} • ${supply === "intra" ? "Intra-State (CGST + SGST)" : "Inter-State (IGST)"}</div>
          </div>
          <div class="doc-meta-box">
            <div>GST Slab: <strong>${esc(fmtNum(rate, 2))}%</strong></div>
            <div>${esc(L.totalGst)}: <strong>${esc(fmtMoney(gstAmt, cur))}</strong></div>
          </div>
        </div>
        <div class="doc-card-body">
          <div class="doc-summary-highlight">
            <div class="doc-kpi-box"><div class="doc-kpi-label">${esc(L.baseAmount)}</div><div class="doc-kpi-val">${esc(fmtMoney(base, cur))}</div></div>
            <div class="doc-kpi-box"><div class="doc-kpi-label">${esc(L.totalGst)} (${fmtNum(rate, 2)}%)</div><div class="doc-kpi-val">${esc(fmtMoney(gstAmt, cur))}</div></div>
            <div class="doc-kpi-box net"><div class="doc-kpi-label">${esc(L.finalAmount)}</div><div class="doc-kpi-val">${esc(fmtMoney(finalAmt, cur))}</div></div>
          </div>

          ${splitBarHtml(base, gstAmt, L.baseAmount, L.totalGst, "calc-split-accent")}

          <table class="doc-table">
            <thead><tr><th>Component</th><th class="num">Amount</th></tr></thead>
            <tbody>
              <tr><td>${esc(L.baseAmount)}</td><td class="num">${esc(fmtMoney(base, cur))}</td></tr>
              ${taxRows}
              <tr><td><strong>${esc(L.totalGst)}</strong></td><td class="num"><strong>${esc(fmtMoney(gstAmt, cur))}</strong></td></tr>
              <tr><td><strong>${esc(L.finalAmount)}</strong></td><td class="num"><strong>${esc(fmtMoney(finalAmt, cur))}</strong></td></tr>
            </tbody>
          </table>

          ${formulaBoxHtml(steps)}
        </div>
        <div class="doc-card-footer"><span>${esc(d.footerNote)}</span>${wmHtml}</div>
      `;

      lastPlainText = `*${heading} (${fmtNum(rate, 2)}% ${mode === "exclusive" ? "Exclusive" : "Inclusive"})*\n${L.baseAmount}: ${fmtMoney(base, cur)}\n${supply === "intra" ? `${L.cgst} (${fmtNum(halfRate, 2)}%): ${fmtMoney(cgst, cur)}\n${L.sgst} (${fmtNum(halfRate, 2)}%): ${fmtMoney(sgst, cur)}` : `${L.igst} (${fmtNum(rate, 2)}%): ${fmtMoney(gstAmt, cur)}`}\n${L.totalGst}: ${fmtMoney(gstAmt, cur)}\n${L.finalAmount}: ${fmtMoney(finalAmt, cur)}`;
      syncWhatsAppHref();
      return;
    }

    // ---- 2. EMI CALCULATOR ----
    if (TOOL_ID === "emi-calculator") {
      const P = Math.max(0, num(valOf("loanAmount", "500000")));
      const annualRate = Math.min(100, Math.max(0, num(valOf("interestRate", "9.5"))));
      const unit = valOf("tenureUnit", "years");
      const tenureRaw = String(valOf("loanTenure", "5")).trim();
      const tenureParsed = num(tenureRaw, NaN);
      const calcMonths = Number.isFinite(tenureParsed) && tenureParsed > 0 ? Math.round(unit === "years" ? tenureParsed * 12 : tenureParsed) : 0;

      if (tenureRaw === "" || !Number.isFinite(tenureParsed) || calcMonths < 1) {
        card.innerHTML = `
          <div class="doc-card-header">
            <div>
              <div class="doc-type-kicker">${esc(heading)}</div>
              <div class="doc-brand-name">—</div>
              <div class="doc-brand-sub">Enter a positive loan tenure (≥ 1 month) to calculate EMI.</div>
            </div>
          </div>
          <div class="doc-card-body">
            <div style="background:#fffbeb;border:1px solid #fde68a;color:#92400e;border-radius:10px;padding:11px 13px;font-size:13px;font-weight:600;margin-bottom:14px;">
              Loan tenure must be greater than 0 (${unit === "years" ? "e.g., 1–30 years" : "at least 1 month"}).
            </div>
            <div class="doc-summary-highlight">
              <div class="doc-kpi-box net"><div class="doc-kpi-label">${esc(L.monthlyEmi)}</div><div class="doc-kpi-val">—</div></div>
              <div class="doc-kpi-box"><div class="doc-kpi-label">${esc(L.totalInterest)}</div><div class="doc-kpi-val">—</div></div>
              <div class="doc-kpi-box"><div class="doc-kpi-label">${esc(L.totalPayment)}</div><div class="doc-kpi-val">—</div></div>
            </div>
          </div>
          <div class="doc-card-footer"><span>${esc(d.footerNote)}</span>${wmHtml}</div>
        `;
        lastPlainText = `${heading}: Enter a positive loan tenure.`;
        syncWhatsAppHref();
        return;
      }

      const n = Math.min(600, calcMonths);
      const r = annualRate / 12 / 100;

      const pow = Math.pow(1 + r, n);
      const rawEmi = (r === 0 || !Number.isFinite(pow)) ? (r === 0 ? P / n : P * r) : (P * r * pow) / (pow - 1);
      const emi = Number.isFinite(rawEmi) ? rawEmi : 0;
      const totalPay = emi * n;
      const totalInt = Math.max(0, totalPay - P);

      // Build yearly amortization summary
      let bal = P;
      const yearlyRows = [];
      let yrPrinc = 0, yrInt = 0;
      for (let m = 1; m <= n; m++) {
        const mInt = bal * r;
        const mPrinc = Math.min(bal, Math.max(0, emi - mInt));
        bal = Math.max(0, bal - mPrinc);
        yrPrinc += mPrinc;
        yrInt += mInt;
        if (m % 12 === 0 || m === n) {
          yearlyRows.push({
            yr: Math.ceil(m / 12),
            princ: yrPrinc,
            int: yrInt,
            bal
          });
          yrPrinc = 0;
          yrInt = 0;
        }
      }

      const steps = [
        `Monthly Rate: <code>r = ${annualRate}% ÷ 12 ÷ 100 = ${r.toFixed(6)}</code> for <code>n = ${n} months</code>`,
        `EMI Formula: <code>EMI = [P × r × (1+r)^n] ÷ [(1+r)^n − 1]</code>`,
        `Monthly EMI = <code>${fmtMoney(emi, cur)}</code>`,
        `Total Payment = <code>${fmtMoney(emi, cur)} × ${n} = ${fmtMoney(totalPay, cur)}</code> (Interest: <code>${fmtMoney(totalInt, cur)}</code>)`
      ];

      card.innerHTML = `
        <div class="doc-card-header">
          <div>
            <div class="doc-type-kicker">${esc(heading)}</div>
            <div class="doc-brand-name">${esc(fmtMoney(emi, cur))} / mo</div>
            <div class="doc-brand-sub">${esc(L.principal)}: ${esc(fmtMoney(P, cur))} • ${annualRate}% p.a. • ${n} Months</div>
          </div>
          <div class="doc-meta-box">
            <div>${esc(L.totalInterest)}: <strong>${esc(fmtMoney(totalInt, cur))}</strong></div>
            <div>${esc(L.totalPayment)}: <strong>${esc(fmtMoney(totalPay, cur))}</strong></div>
          </div>
        </div>
        <div class="doc-card-body">
          <div class="doc-summary-highlight">
            <div class="doc-kpi-box net"><div class="doc-kpi-label">${esc(L.monthlyEmi)}</div><div class="doc-kpi-val">${esc(fmtMoney(emi, cur))}</div></div>
            <div class="doc-kpi-box"><div class="doc-kpi-label">${esc(L.totalInterest)}</div><div class="doc-kpi-val">${esc(fmtMoney(totalInt, cur))}</div></div>
            <div class="doc-kpi-box"><div class="doc-kpi-label">${esc(L.totalPayment)}</div><div class="doc-kpi-val">${esc(fmtMoney(totalPay, cur))}</div></div>
          </div>

          ${splitBarHtml(P, totalInt, L.principal, L.interest, "calc-split-accent")}

          <div class="calc-table-wrap">
            <table class="doc-table">
              <thead><tr><th>${esc(L.year)}</th><th class="num">${esc(L.principal)}</th><th class="num">${esc(L.interest)}</th><th class="num">${esc(L.balance)}</th></tr></thead>
              <tbody>
                ${yearlyRows.map((row) => `
                  <tr>
                    <td><strong>Year ${row.yr}</strong></td>
                    <td class="num">${esc(fmtMoney(row.princ, cur))}</td>
                    <td class="num">${esc(fmtMoney(row.int, cur))}</td>
                    <td class="num"><strong>${esc(fmtMoney(row.bal, cur))}</strong></td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>

          ${formulaBoxHtml(steps)}
        </div>
        <div class="doc-card-footer"><span>${esc(d.footerNote)}</span>${wmHtml}</div>
      `;

      lastPlainText = `*${heading}*\nLoan: ${fmtMoney(P, cur)} @ ${annualRate}% for ${n} months\n${L.monthlyEmi}: ${fmtMoney(emi, cur)}\n${L.totalInterest}: ${fmtMoney(totalInt, cur)}\n${L.totalPayment}: ${fmtMoney(totalPay, cur)}`;
      syncWhatsAppHref();
      return;
    }

    // ---- 3. PERCENTAGE CALCULATOR (3 MODES) ----
    if (TOOL_ID === "percentage-calculator") {
      const mode = valOf("pctMode", "of"); // of | isWhat | change | reverse
      const x = num(valOf("pctX", "20"));
      const y = num(valOf("pctY", "1500"));

      let mainValueStr = "0";
      let subLine = "";
      let kpi1Lbl = "Input X", kpi1Val = fmtNum(x, 2);
      let kpi2Lbl = "Input Y", kpi2Val = fmtNum(y, 2);
      let kpi3Lbl = L.result, kpi3Val = "0";
      const steps = [];

      if (mode === "of") {
        const res = (x / 100) * y;
        mainValueStr = fmtNum(res, 2);
        subLine = `${fmtNum(x, 2)}% of ${fmtNum(y, 2)} equals ${fmtNum(res, 2)}`;
        kpi1Lbl = "Percentage (X%)";
        kpi1Val = `${fmtNum(x, 2)}%`;
        kpi2Lbl = "Base Value (Y)";
        kpi2Val = fmtNum(y, 2);
        kpi3Lbl = "Result";
        kpi3Val = fmtNum(res, 2);
        steps.push(`Formula: <code>Result = (X ÷ 100) × Y</code>`);
        steps.push(`Step 1: <code>${fmtNum(x, 2)} ÷ 100 = ${(x / 100).toFixed(4)}</code>`);
        steps.push(`Step 2: <code>${(x / 100).toFixed(4)} × ${fmtNum(y, 2)} = ${fmtNum(res, 2)}</code>`);
      } else if (mode === "isWhat") {
        const pct = y === 0 ? null : (x / y) * 100;
        mainValueStr = pct === null ? "N/A" : fmtPct(pct);
        subLine = y === 0 ? "Whole value (Y) cannot be 0 — enter a non-zero Y." : `${fmtNum(x, 2)} is ${fmtPct(pct)} of ${fmtNum(y, 2)}`;
        kpi1Lbl = "Part Value (X)";
        kpi1Val = fmtNum(x, 2);
        kpi2Lbl = "Whole Value (Y)";
        kpi2Val = fmtNum(y, 2);
        kpi3Lbl = "Percentage";
        kpi3Val = pct === null ? "N/A" : fmtPct(pct);
        steps.push(`Formula: <code>Percentage = (X ÷ Y) × 100</code>`);
        steps.push(y === 0 ? `Guard: <code>Division by 0 prevented (Y = 0)</code>` : `Step 1: <code>${fmtNum(x, 2)} ÷ ${fmtNum(y, 2)} = ${(x / y).toFixed(4)}</code>`);
        steps.push(y === 0 ? `Result: <code>N/A</code>` : `Step 2: <code>× 100 = ${fmtPct(pct)}</code>`);
      } else if (mode === "reverse") {
        const res = y === 0 ? null : x / (y / 100);
        mainValueStr = res === null ? "N/A" : fmtNum(res, 2);
        subLine = y === 0
          ? "Percentage (Y) cannot be 0 — enter a non-zero Y."
          : `${fmtNum(x, 2)} is ${fmtNum(y, 2)}% of ${fmtNum(res, 2)}`;
        kpi1Lbl = "Part Value (X)";
        kpi1Val = fmtNum(x, 2);
        kpi2Lbl = "Percentage (Y%)";
        kpi2Val = `${fmtNum(y, 2)}%`;
        kpi3Lbl = "Original Value";
        kpi3Val = res === null ? "N/A" : fmtNum(res, 2);
        steps.push(`Formula: <code>Original Value = X ÷ (Y ÷ 100)</code>`);
        steps.push(y === 0
          ? `Guard: <code>Division by 0 prevented (Y = 0) → Result = N/A</code>`
          : `Step 1: <code>${fmtNum(y, 2)} ÷ 100 = ${(y / 100).toFixed(4)}</code>`);
        if (y !== 0) {
          steps.push(`Step 2: <code>${fmtNum(x, 2)} ÷ ${(y / 100).toFixed(4)} = ${fmtNum(res, 2)}</code>`);
        }
      } else {
        const diff = y - x;
        const pct = x === 0 ? null : (diff / Math.abs(x)) * 100;
        const dir = x === 0 ? "Undefined (Base 0)" : (diff > 0 ? "Increase ↑" : (diff < 0 ? "Decrease ↓" : "No Change"));
        mainValueStr = pct === null ? "N/A" : `${diff > 0 ? "+" : ""}${fmtPct(pct)}`;
        subLine = x === 0 ? "Initial value (X) cannot be 0 for % change — enter a non-zero X." : `${dir} from ${fmtNum(x, 2)} to ${fmtNum(y, 2)} (Difference: ${diff > 0 ? "+" : ""}${fmtNum(diff, 2)})`;
        kpi1Lbl = "Initial (X)";
        kpi1Val = fmtNum(x, 2);
        kpi2Lbl = "Absolute Diff";
        kpi2Val = `${diff > 0 ? "+" : ""}${fmtNum(diff, 2)}`;
        kpi3Lbl = dir;
        kpi3Val = mainValueStr;
        steps.push(`Formula: <code>% Change = [(Y − X) ÷ |X|] × 100</code>`);
        steps.push(`Difference: <code>${fmtNum(y, 2)} − ${fmtNum(x, 2)} = ${diff > 0 ? "+" : ""}${fmtNum(diff, 2)}</code>`);
        steps.push(x === 0 ? `Guard: <code>Division by 0 prevented (X = 0) → N/A</code>` : `Percentage Change: <code>(${fmtNum(diff, 2)} ÷ ${fmtNum(Math.abs(x), 2)}) × 100 = ${mainValueStr} (${dir})</code>`);
      }

      card.innerHTML = `
        <div class="doc-card-header">
          <div>
            <div class="doc-type-kicker">${esc(heading)}</div>
            <div class="doc-brand-name">${esc(mainValueStr)}</div>
            <div class="doc-brand-sub">${esc(subLine)}</div>
          </div>
          <div class="doc-meta-box">
            <div>Mode: <strong>${mode === "of" ? "X% of Y" : (mode === "isWhat" ? "X is what % of Y" : (mode === "reverse" ? "X is Y% of what?" : "% Change X → Y"))}</strong></div>
          </div>
        </div>
        <div class="doc-card-body">
          <div class="doc-summary-highlight">
            <div class="doc-kpi-box"><div class="doc-kpi-label">${esc(kpi1Lbl)}</div><div class="doc-kpi-val">${esc(kpi1Val)}</div></div>
            <div class="doc-kpi-box"><div class="doc-kpi-label">${esc(kpi2Lbl)}</div><div class="doc-kpi-val">${esc(kpi2Val)}</div></div>
            <div class="doc-kpi-box net"><div class="doc-kpi-label">${esc(kpi3Lbl)}</div><div class="doc-kpi-val">${esc(kpi3Val)}</div></div>
          </div>
          ${formulaBoxHtml(steps)}
        </div>
        <div class="doc-card-footer"><span>${esc(d.footerNote)}</span>${wmHtml}</div>
      `;

      lastPlainText = `*${heading}*\n${subLine}\n${L.result}: ${mainValueStr}`;
      syncWhatsAppHref();
      return;
    }

    // ---- 4. PROFIT MARGIN CALCULATOR ----
    if (TOOL_ID === "profit-margin-calculator") {
      const mode = valOf("pmMode", "price"); // price (Cost + Selling) | target (Cost + Target Margin %)
      const cost = Math.max(0, num(valOf("costPrice", "600")));
      let selling = Math.max(0, num(valOf("sellingPrice", "1000")));
      let targetMargin = Math.min(99.9, Math.max(0, num(valOf("targetMargin", "40"))));

      if (mode === "target") {
        selling = targetMargin >= 100 ? cost : cost / (1 - targetMargin / 100);
      }

      const profit = selling - cost;
      const marginPct = selling === 0 ? null : (profit / selling) * 100;
      const markupPct = cost === 0 ? null : (profit / cost) * 100;
      const marginStr = marginPct === null ? "N/A" : fmtPct(marginPct);
      const markupStr = markupPct === null ? "N/A" : fmtPct(markupPct);

      const steps = mode === "target"
        ? [
            `Required Selling Price: <code>Selling = Cost ÷ (1 − Margin%)</code>`,
            `Selling Price = <code>${fmtMoney(cost, cur)} ÷ (1 − ${(targetMargin / 100).toFixed(4)}) = ${fmtMoney(selling, cur)}</code>`,
            `Gross Profit = <code>${fmtMoney(selling, cur)} − ${fmtMoney(cost, cur)} = ${fmtMoney(profit, cur)}</code>`,
            cost === 0 ? `Markup (%): <code>N/A (Cost price cannot be 0)</code>` : `Markup (%) = <code>(${fmtMoney(profit, cur)} ÷ ${fmtMoney(cost, cur)}) × 100 = ${markupStr}</code>`
          ]
        : [
            `Gross Profit: <code>Profit = Selling − Cost = ${fmtMoney(selling, cur)} − ${fmtMoney(cost, cur)} = ${fmtMoney(profit, cur)}</code>`,
            selling === 0 ? `Profit Margin (%): <code>N/A (Selling price cannot be 0)</code>` : `Profit Margin (%): <code>(Profit ÷ Selling) × 100 = ${marginStr}</code>`,
            cost === 0 ? `Markup (%): <code>N/A (Cost price cannot be 0)</code>` : `Markup (%): <code>(Profit ÷ Cost) × 100 = ${markupStr}</code>`
          ];

      card.innerHTML = `
        <div class="doc-card-header">
          <div>
            <div class="doc-type-kicker">${esc(heading)}</div>
            <div class="doc-brand-name">${esc(marginStr)} Margin</div>
            <div class="doc-brand-sub">${esc(L.grossProfit)}: ${esc(fmtMoney(profit, cur))} • ${esc(L.markup)}: ${esc(markupStr)}</div>
          </div>
          <div class="doc-meta-box">
            <div>${esc(L.costPrice)}: <strong>${esc(fmtMoney(cost, cur))}</strong></div>
            <div>${esc(L.sellingPrice)}: <strong>${esc(fmtMoney(selling, cur))}</strong></div>
          </div>
        </div>
        <div class="doc-card-body">
          <div class="doc-summary-highlight">
            <div class="doc-kpi-box net"><div class="doc-kpi-label">${esc(L.grossProfit)}</div><div class="doc-kpi-val">${esc(fmtMoney(profit, cur))}</div></div>
            <div class="doc-kpi-box"><div class="doc-kpi-label">${esc(L.profitMargin)}</div><div class="doc-kpi-val">${esc(marginStr)}</div></div>
            <div class="doc-kpi-box"><div class="doc-kpi-label">${esc(L.markup)}</div><div class="doc-kpi-val">${esc(markupStr)}</div></div>
          </div>

          ${splitBarHtml(cost, Math.max(0, profit), L.costPrice, L.grossProfit, "calc-split-secondary")}

          <table class="doc-table">
            <thead><tr><th>Metric</th><th class="num">Value</th></tr></thead>
            <tbody>
              <tr><td>${esc(L.costPrice)}</td><td class="num">${esc(fmtMoney(cost, cur))}</td></tr>
              <tr><td>${esc(L.sellingPrice)}</td><td class="num"><strong>${esc(fmtMoney(selling, cur))}</strong></td></tr>
              <tr><td>${esc(L.grossProfit)}</td><td class="num"><strong>${esc(fmtMoney(profit, cur))}</strong></td></tr>
              <tr><td>${esc(L.profitMargin)}</td><td class="num"><strong>${esc(marginStr)}</strong></td></tr>
              <tr><td>${esc(L.markup)}</td><td class="num"><strong>${esc(markupStr)}</strong></td></tr>
            </tbody>
          </table>

          ${formulaBoxHtml(steps)}
        </div>
        <div class="doc-card-footer"><span>${esc(d.footerNote)}</span>${wmHtml}</div>
      `;

      lastPlainText = `*${heading}*\n${L.costPrice}: ${fmtMoney(cost, cur)}\n${L.sellingPrice}: ${fmtMoney(selling, cur)}\n${L.grossProfit}: ${fmtMoney(profit, cur)}\n${L.profitMargin}: ${marginStr}\n${L.markup}: ${markupStr}`;
      syncWhatsAppHref();
      return;
    }

    // ---- 5. DISCOUNT CALCULATOR ----
    if (TOOL_ID === "discount-calculator") {
      const orig = Math.max(0, num(valOf("origPrice", "2500")));
      const disc1 = Math.min(100, Math.max(0, num(valOf("discPct", "25"))));
      const extraDisc = Math.min(100, Math.max(0, num(valOf("extraDiscPct", "0"))));
      const taxPct = Math.max(0, num(valOf("taxPct", "0")));

      const save1 = orig * (disc1 / 100);
      const after1 = orig - save1;
      const save2 = after1 * (extraDisc / 100);
      const afterDisc = after1 - save2;
      const totalSaved = save1 + save2;
      const taxAmt = afterDisc * (taxPct / 100);
      const finalPrice = afterDisc + taxAmt;
      const effSavePct = orig === 0 ? 0 : (totalSaved / orig) * 100;

      const steps = [
        `Primary Discount (${disc1}%): <code>${fmtMoney(orig, cur)} × ${disc1}% = ${fmtMoney(save1, cur)}</code> → Subtotal: <code>${fmtMoney(after1, cur)}</code>`
      ];
      if (extraDisc > 0) {
        steps.push(`Extra Stacked Discount (${extraDisc}%): <code>${fmtMoney(after1, cur)} × ${extraDisc}% = ${fmtMoney(save2, cur)}</code> → Discounted Price: <code>${fmtMoney(afterDisc, cur)}</code>`);
      }
      if (taxPct > 0) {
        steps.push(`Tax (${taxPct}%): <code>${fmtMoney(afterDisc, cur)} × ${taxPct}% = ${fmtMoney(taxAmt, cur)}</code>`);
      }
      steps.push(`Final Price = <code>${fmtMoney(finalPrice, cur)}</code> (Total Saved: <code>${fmtMoney(totalSaved, cur)}</code> / Effective Discount: <code>${fmtPct(effSavePct)}</code>)`);

      card.innerHTML = `
        <div class="doc-card-header">
          <div>
            <div class="doc-type-kicker">${esc(heading)}</div>
            <div class="doc-brand-name">${esc(fmtMoney(finalPrice, cur))}</div>
            <div class="doc-brand-sub">${esc(L.youSave)} ${esc(fmtMoney(totalSaved, cur))} (${esc(fmtPct(effSavePct))} off)</div>
          </div>
          <div class="doc-meta-box">
            <div>${esc(L.originalPrice)}: <strong>${esc(fmtMoney(orig, cur))}</strong></div>
            ${taxPct > 0 ? `<div>Tax (${taxPct}%): <strong>+${esc(fmtMoney(taxAmt, cur))}</strong></div>` : ""}
          </div>
        </div>
        <div class="doc-card-body">
          <div class="doc-summary-highlight">
            <div class="doc-kpi-box net"><div class="doc-kpi-label">${esc(L.finalPrice)}</div><div class="doc-kpi-val">${esc(fmtMoney(finalPrice, cur))}</div></div>
            <div class="doc-kpi-box"><div class="doc-kpi-label">${esc(L.youSave)}</div><div class="doc-kpi-val">${esc(fmtMoney(totalSaved, cur))}</div></div>
            <div class="doc-kpi-box"><div class="doc-kpi-label">${esc(L.effSavings)}</div><div class="doc-kpi-val">${esc(fmtPct(effSavePct))}</div></div>
          </div>

          ${splitBarHtml(afterDisc, totalSaved, L.finalPrice, L.youSave, "calc-split-secondary")}

          <table class="doc-table">
            <thead><tr><th>Price Breakdown</th><th class="num">Amount</th></tr></thead>
            <tbody>
              <tr><td>${esc(L.originalPrice)}</td><td class="num">${esc(fmtMoney(orig, cur))}</td></tr>
              <tr><td>Discount (${disc1}%)</td><td class="num">−${esc(fmtMoney(save1, cur))}</td></tr>
              ${extraDisc > 0 ? `<tr><td>Extra Discount (${extraDisc}%)</td><td class="num">−${esc(fmtMoney(save2, cur))}</td></tr>` : ""}
              ${taxPct > 0 ? `<tr><td>Tax (${taxPct}%)</td><td class="num">+${esc(fmtMoney(taxAmt, cur))}</td></tr>` : ""}
              <tr><td><strong>${esc(L.finalPrice)}</strong></td><td class="num"><strong>${esc(fmtMoney(finalPrice, cur))}</strong></td></tr>
            </tbody>
          </table>

          ${formulaBoxHtml(steps)}
        </div>
        <div class="doc-card-footer"><span>${esc(d.footerNote)}</span>${wmHtml}</div>
      `;

      lastPlainText = `*${heading}*\n${L.originalPrice}: ${fmtMoney(orig, cur)}\n${L.youSave}: ${fmtMoney(totalSaved, cur)} (${fmtPct(effSavePct)})\n${taxPct > 0 ? `Tax (${taxPct}%): ${fmtMoney(taxAmt, cur)}\n` : ""}${L.finalPrice}: ${fmtMoney(finalPrice, cur)}`;
      syncWhatsAppHref();
      return;
    }

    // ---- 6. SALARY CALCULATOR ----
    if (TOOL_ID === "salary-calculator") {
      const mode = valOf("salMode", "ctc"); // ctc (Annual CTC -> Monthly In-Hand) | gross (Monthly Gross -> Annual CTC)
      const inputAmt = Math.max(0, num(valOf("salaryAmount", "1200000")));
      const basicPct = Math.min(80, Math.max(10, num(valOf("basicPct", "40"))));
      const hraPct = Math.min(100, Math.max(0, num(valOf("hraPct", "50"))));
      const pfPct = Math.min(25, Math.max(0, num(valOf("pfPct", "12"))));
      const ptax = Math.max(0, num(valOf("profTax", "200")));
      const annualBonus = Math.max(0, num(valOf("annualBonus", "0")));
      const otherDed = Math.max(0, num(valOf("otherMonthlyDed", "3500")));

      let annualCtc = 0, monthlyGross = 0;
      if (mode === "ctc") {
        annualCtc = inputAmt;
        const fixedAnnual = Math.max(0, annualCtc - annualBonus);
        // Employer PF is inside CTC: fixedAnnual = annualGross + employerPF
        // employerPF = (basicPct/100)*(pfPct/100)*annualGross
        const empFactor = 1 + (basicPct / 100) * (pfPct / 100);
        const annualGross = fixedAnnual / empFactor;
        monthlyGross = annualGross / 12;
      } else {
        monthlyGross = inputAmt;
        const annualGross = monthlyGross * 12;
        const annualEmpPf = annualGross * (basicPct / 100) * (pfPct / 100);
        annualCtc = annualGross + annualEmpPf + annualBonus;
      }

      const mBasic = monthlyGross * (basicPct / 100);
      const mHra = mBasic * (hraPct / 100);
      const mSpecial = Math.max(0, monthlyGross - mBasic - mHra);
      const mEmpPf = mBasic * (pfPct / 100); // Employee PF
      const mTotalDed = mEmpPf + ptax + otherDed;
      const mInHand = Math.max(0, monthlyGross - mTotalDed);
      const annualInHand = mInHand * 12 + annualBonus;

      const steps = [
        `Monthly Basic (${basicPct}% of Gross) = <code>${fmtMoney(mBasic, cur)}</code>, HRA (${hraPct}% of Basic) = <code>${fmtMoney(mHra, cur)}</code>, Special Allowance = <code>${fmtMoney(mSpecial, cur)}</code>`,
        `Monthly Deductions = Employee PF (<code>${fmtMoney(mEmpPf, cur)}</code>) + Prof. Tax (<code>${fmtMoney(ptax, cur)}</code>) + TDS/Other (<code>${fmtMoney(otherDed, cur)}</code>) = <code>${fmtMoney(mTotalDed, cur)}</code>`,
        `Monthly In-Hand = <code>${fmtMoney(monthlyGross, cur)} − ${fmtMoney(mTotalDed, cur)} = ${fmtMoney(mInHand, cur)}</code>`
      ];

      card.innerHTML = `
        <div class="doc-card-header">
          <div>
            <div class="doc-type-kicker">${esc(heading)}</div>
            <div class="doc-brand-name">${esc(fmtMoney(mInHand, cur))} / mo</div>
            <div class="doc-brand-sub">Annual Take-Home (incl. Bonus): ${esc(fmtMoney(annualInHand, cur))}</div>
          </div>
          <div class="doc-meta-box">
            <div>${esc(L.annualCtc)}: <strong>${esc(fmtMoney(annualCtc, cur))}</strong></div>
            <div>${esc(L.monthlyGross)}: <strong>${esc(fmtMoney(monthlyGross, cur))}</strong></div>
          </div>
        </div>
        <div class="doc-card-body">
          <div class="doc-summary-highlight">
            <div class="doc-kpi-box net"><div class="doc-kpi-label">${esc(L.monthlyInHand)}</div><div class="doc-kpi-val">${esc(fmtMoney(mInHand, cur))}</div></div>
            <div class="doc-kpi-box"><div class="doc-kpi-label">${esc(L.monthlyGross)}</div><div class="doc-kpi-val">${esc(fmtMoney(monthlyGross, cur))}</div></div>
            <div class="doc-kpi-box"><div class="doc-kpi-label">${esc(L.annualCtc)}</div><div class="doc-kpi-val">${esc(fmtMoney(annualCtc, cur))}</div></div>
          </div>

          ${splitBarHtml(mInHand, mTotalDed, L.monthlyInHand, L.deductions, "calc-split-accent")}

          <div class="doc-parties-grid" style="margin-bottom:8px;">
            <div>
              <table class="doc-table">
                <thead><tr><th>${esc(L.earnings)}</th><th class="num">Amount</th></tr></thead>
                <tbody>
                  <tr><td>Basic (${basicPct}%)</td><td class="num">${esc(fmtMoney(mBasic, cur))}</td></tr>
                  <tr><td>HRA (${hraPct}%)</td><td class="num">${esc(fmtMoney(mHra, cur))}</td></tr>
                  <tr><td>Special Allowance</td><td class="num">${esc(fmtMoney(mSpecial, cur))}</td></tr>
                  <tr><td><strong>${esc(L.monthlyGross)}</strong></td><td class="num"><strong>${esc(fmtMoney(monthlyGross, cur))}</strong></td></tr>
                </tbody>
              </table>
            </div>
            <div>
              <table class="doc-table">
                <thead><tr><th>${esc(L.deductions)}</th><th class="num">Amount</th></tr></thead>
                <tbody>
                  <tr><td>Employee PF (${pfPct}%)</td><td class="num">${esc(fmtMoney(mEmpPf, cur))}</td></tr>
                  <tr><td>Professional Tax</td><td class="num">${esc(fmtMoney(ptax, cur))}</td></tr>
                  <tr><td>TDS / Other</td><td class="num">${esc(fmtMoney(otherDed, cur))}</td></tr>
                  <tr><td><strong>Total Deductions</strong></td><td class="num"><strong>${esc(fmtMoney(mTotalDed, cur))}</strong></td></tr>
                </tbody>
              </table>
            </div>
          </div>

          ${formulaBoxHtml(steps)}
        </div>
        <div class="doc-card-footer"><span>${esc(d.footerNote)}</span>${wmHtml}</div>
      `;

      lastPlainText = `*${heading}*\n${L.annualCtc}: ${fmtMoney(annualCtc, cur)}\n${L.monthlyGross}: ${fmtMoney(monthlyGross, cur)}\nTotal Monthly Deductions: ${fmtMoney(mTotalDed, cur)}\n${L.monthlyInHand}: ${fmtMoney(mInHand, cur)}`;
      syncWhatsAppHref();
      return;
    }

    // ---- 7. AGE CALCULATOR ----
    if (TOOL_ID === "age-calculator") {
      const dobStr = valOf("dobDate", "1998-05-15");
      const asOfStr = valOf("asOfDate", todayISO());
      const dob = new Date(dobStr + "T00:00:00");
      const asOf = new Date(asOfStr + "T00:00:00");

      if (isNaN(dob.getTime()) || isNaN(asOf.getTime()) || asOf < dob) {
        card.innerHTML = `<div class="doc-card-body"><p style="color:#dc2626; font-weight:700;">Please select a Date of Birth earlier than or equal to the "Calculate Age On" date.</p></div>`;
        return;
      }

      let years = asOf.getFullYear() - dob.getFullYear();
      let months = asOf.getMonth() - dob.getMonth();
      let days = asOf.getDate() - dob.getDate();

      if (days < 0) {
        const prevMonthDays = new Date(asOf.getFullYear(), asOf.getMonth(), 0).getDate();
        days += prevMonthDays;
        months -= 1;
      }
      if (months < 0) {
        months += 12;
        years -= 1;
      }

      const diffMs = asOf.getTime() - dob.getTime();
      const totalDays = Math.floor(diffMs / 86400000);
      const totalWeeks = Math.floor(totalDays / 7);
      const remWeekDays = totalDays % 7;
      const totalMonths = years * 12 + months;
      const totalHours = totalDays * 24;

      // Next Birthday calculation
      let nextBday = new Date(asOf.getFullYear(), dob.getMonth(), dob.getDate());
      if (nextBday <= asOf) {
        nextBday = new Date(asOf.getFullYear() + 1, dob.getMonth(), dob.getDate());
      }
      const daysUntilBday = Math.ceil((nextBday.getTime() - asOf.getTime()) / 86400000);
      let nbMonths = nextBday.getMonth() - asOf.getMonth() + (nextBday.getFullYear() - asOf.getFullYear()) * 12;
      let nbDays = nextBday.getDate() - asOf.getDate();
      if (nbDays < 0) {
        nbMonths -= 1;
        const pmDays = new Date(nextBday.getFullYear(), nextBday.getMonth(), 0).getDate();
        nbDays += pmDays;
      }
      const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
      const bornDay = weekdays[dob.getDay()];
      const nextBdayDay = weekdays[nextBday.getDay()];

      const steps = [
        `Exact Calendar Difference: <code>${dobStr} → ${asOfStr} = ${years} Years, ${months} Months, ${days} Days</code>`,
        `Total Elapsed Time: <code>${fmtNum(totalMonths, 0)} months</code> | <code>${fmtNum(totalWeeks, 0)} weeks, ${remWeekDays} days</code> | <code>${fmtNum(totalDays, 0)} days</code>`,
        `Next Birthday (${nextBday.toISOString().slice(0, 10)}, ${nextBdayDay}): <code>${nbMonths} months, ${nbDays} days (${daysUntilBday} days left)</code>`
      ];

      card.innerHTML = `
        <div class="doc-card-header">
          <div>
            <div class="doc-type-kicker">${esc(heading)}</div>
            <div class="doc-brand-name">${years}y ${months}m ${days}d</div>
            <div class="doc-brand-sub">Born on a ${bornDay} • Turning ${years + 1} in ${daysUntilBday} days</div>
          </div>
          <div class="doc-meta-box">
            <div>DOB: <strong>${esc(dobStr)}</strong></div>
            <div>As Of: <strong>${esc(asOfStr)}</strong></div>
          </div>
        </div>
        <div class="doc-card-body">
          <div class="calc-age-hero">
            <div class="calc-age-stat"><div class="calc-age-num">${years}</div><div class="calc-age-unit">${esc(L.years)}</div></div>
            <div class="calc-age-stat"><div class="calc-age-num">${months}</div><div class="calc-age-unit">${esc(L.months)}</div></div>
            <div class="calc-age-stat"><div class="calc-age-num">${days}</div><div class="calc-age-unit">${esc(L.days)}</div></div>
          </div>

          <div class="calc-banner-save">
            <span>🎂 ${esc(L.nextBirthday)}: <strong>${nbMonths} months, ${nbDays} days</strong></span>
            <span>${daysUntilBday} days (${nextBdayDay})</span>
          </div>

          <table class="doc-table">
            <thead><tr><th>Age Summary Unit</th><th class="num">Exact Value</th></tr></thead>
            <tbody>
              <tr><td>Total Months</td><td class="num"><strong>${fmtNum(totalMonths, 0)} months, ${days} days</strong></td></tr>
              <tr><td>Total Weeks</td><td class="num"><strong>${fmtNum(totalWeeks, 0)} weeks, ${remWeekDays} days</strong></td></tr>
              <tr><td>Total Days</td><td class="num"><strong>${fmtNum(totalDays, 0)} days</strong></td></tr>
              <tr><td>Total Hours (approx.)</td><td class="num"><strong>${fmtNum(totalHours, 0)} hours</strong></td></tr>
            </tbody>
          </table>

          ${formulaBoxHtml(steps)}
        </div>
        <div class="doc-card-footer"><span>${esc(d.footerNote)}</span>${wmHtml}</div>
      `;

      lastPlainText = `*${heading}*\nDOB: ${dobStr} | As of: ${asOfStr}\nExact Age: ${years} Years, ${months} Months, ${days} Days\nTotal Days: ${fmtNum(totalDays, 0)} | Total Weeks: ${fmtNum(totalWeeks, 0)}\nNext Birthday: in ${nbMonths} months, ${nbDays} days (${daysUntilBday} days)`;
      syncWhatsAppHref();
      return;
    }

    // ---- 8. LOAN CALCULATOR (WITH PREPAYMENT SAVINGS) ----
    if (TOOL_ID === "loan-calculator") {
      const P = Math.max(0, num(valOf("loanAmount", "1000000")));
      const annualRate = Math.min(100, Math.max(0, num(valOf("interestRate", "10"))));
      const unit = valOf("tenureUnit", "years");
      const extraPay = Math.max(0, num(valOf("extraMonthly", "2500")));
      const tenureRaw = String(valOf("loanTenure", "10")).trim();
      const tenureParsed = num(tenureRaw, NaN);
      const calcMonths = Number.isFinite(tenureParsed) && tenureParsed > 0 ? Math.round(unit === "years" ? tenureParsed * 12 : tenureParsed) : 0;

      if (tenureRaw === "" || !Number.isFinite(tenureParsed) || calcMonths < 1) {
        card.innerHTML = `
          <div class="doc-card-header">
            <div>
              <div class="doc-type-kicker">${esc(heading)}</div>
              <div class="doc-brand-name">—</div>
              <div class="doc-brand-sub">Enter a positive loan tenure (≥ 1 month) to calculate loan repayment.</div>
            </div>
          </div>
          <div class="doc-card-body">
            <div style="background:#fffbeb;border:1px solid #fde68a;color:#92400e;border-radius:10px;padding:11px 13px;font-size:13px;font-weight:600;margin-bottom:14px;">
              Loan tenure must be greater than 0 (${unit === "years" ? "e.g., 1–30 years" : "at least 1 month"}).
            </div>
            <div class="doc-summary-highlight">
              <div class="doc-kpi-box net"><div class="doc-kpi-label">${esc(L.monthlyEmi)}</div><div class="doc-kpi-val">—</div></div>
              <div class="doc-kpi-box"><div class="doc-kpi-label">${esc(L.totalInterest)}</div><div class="doc-kpi-val">—</div></div>
              <div class="doc-kpi-box"><div class="doc-kpi-label">Payoff Time</div><div class="doc-kpi-val">—</div></div>
            </div>
          </div>
          <div class="doc-card-footer"><span>${esc(d.footerNote)}</span>${wmHtml}</div>
        `;
        lastPlainText = `${heading}: Enter a positive loan tenure.`;
        syncWhatsAppHref();
        return;
      }

      const n = Math.min(600, calcMonths);
      const r = annualRate / 12 / 100;

      const pow = Math.pow(1 + r, n);
      const rawEmi = (r === 0 || !Number.isFinite(pow)) ? (r === 0 ? P / n : P * r) : (P * r * pow) / (pow - 1);
      const stdEmi = Number.isFinite(rawEmi) ? rawEmi : 0;
      const stdTotalPay = stdEmi * n;
      const stdTotalInt = Math.max(0, stdTotalPay - P);

      // Simulate payoff with optional extra monthly prepayment
      let bal = P;
      let actualMonths = 0;
      let actualInt = 0;
      const yearlyRows = [];
      let yrPrinc = 0, yrInt = 0;
      const maxLoops = Math.max(n + 12, 600);
      while (bal > 0.01 && actualMonths < maxLoops) {
        actualMonths++;
        const mInt = bal * r;
        let mPrinc = Math.max(0, stdEmi + extraPay - mInt);
        if (mPrinc > bal) mPrinc = bal;
        bal = Math.max(0, bal - mPrinc);
        actualInt += mInt;
        yrPrinc += mPrinc;
        yrInt += mInt;
        if (actualMonths % 12 === 0 || bal <= 0.01) {
          yearlyRows.push({ yr: Math.ceil(actualMonths / 12), princ: yrPrinc, int: yrInt, bal });
          yrPrinc = 0;
          yrInt = 0;
        }
      }

      const actualTotalPay = P + actualInt;
      const intSaved = Math.max(0, stdTotalInt - actualInt);
      const monthsSaved = Math.max(0, n - actualMonths);

      const steps = [
        `Standard Monthly Payment: <code>${fmtMoney(stdEmi, cur)}</code> over <code>${n} months</code> (Standard Interest: <code>${fmtMoney(stdTotalInt, cur)}</code>)`,
        extraPay > 0
          ? `With <code>+${fmtMoney(extraPay, cur)}/mo</code> extra prepayment → Total Monthly Outflow: <code>${fmtMoney(stdEmi + extraPay, cur)}</code>`
          : `Add an optional extra monthly prepayment to see instant interest &amp; tenure savings.`,
        `Payoff Duration: <code>${actualMonths} months</code>${monthsSaved > 0 ? ` (<strong>${monthsSaved} months faster</strong>, saving <strong>${fmtMoney(intSaved, cur)}</strong> in interest!)` : ""}`
      ];

      card.innerHTML = `
        <div class="doc-card-header">
          <div>
            <div class="doc-type-kicker">${esc(heading)}</div>
            <div class="doc-brand-name">${esc(fmtMoney(stdEmi, cur))} / mo</div>
            <div class="doc-brand-sub">${extraPay > 0 ? `With +${fmtMoney(extraPay, cur)} prepayment → Pay off in ${actualMonths} months` : `${esc(fmtMoney(P, cur))} @ ${annualRate}% for ${n} months`}</div>
          </div>
          <div class="doc-meta-box">
            <div>${esc(L.totalInterest)}: <strong>${esc(fmtMoney(actualInt, cur))}</strong></div>
            <div>${esc(L.totalPayment)}: <strong>${esc(fmtMoney(actualTotalPay, cur))}</strong></div>
          </div>
        </div>
        <div class="doc-card-body">
          ${extraPay > 0 && intSaved > 0 ? `
            <div class="calc-banner-save">
              <span>⚡ Prepayment Interest Saved: <strong>${esc(fmtMoney(intSaved, cur))}</strong></span>
              <span>${monthsSaved} Months Faster Payoff</span>
            </div>
          ` : ""}

          <div class="doc-summary-highlight">
            <div class="doc-kpi-box net"><div class="doc-kpi-label">${esc(L.monthlyEmi)}</div><div class="doc-kpi-val">${esc(fmtMoney(stdEmi, cur))}</div></div>
            <div class="doc-kpi-box"><div class="doc-kpi-label">${esc(L.totalInterest)}</div><div class="doc-kpi-val">${esc(fmtMoney(actualInt, cur))}</div></div>
            <div class="doc-kpi-box"><div class="doc-kpi-label">Payoff Time</div><div class="doc-kpi-val">${actualMonths} mo</div></div>
          </div>

          ${splitBarHtml(P, actualInt, L.principal, L.interest, "calc-split-accent")}

          <div class="calc-table-wrap">
            <table class="doc-table">
              <thead><tr><th>${esc(L.year)}</th><th class="num">${esc(L.principal)}</th><th class="num">${esc(L.interest)}</th><th class="num">${esc(L.balance)}</th></tr></thead>
              <tbody>
                ${yearlyRows.map((row) => `
                  <tr>
                    <td><strong>Year ${row.yr}</strong></td>
                    <td class="num">${esc(fmtMoney(row.princ, cur))}</td>
                    <td class="num">${esc(fmtMoney(row.int, cur))}</td>
                    <td class="num"><strong>${esc(fmtMoney(row.bal, cur))}</strong></td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>

          ${formulaBoxHtml(steps)}
        </div>
        <div class="doc-card-footer"><span>${esc(d.footerNote)}</span>${wmHtml}</div>
      `;

      lastPlainText = `*${heading}*\nLoan: ${fmtMoney(P, cur)} @ ${annualRate}%\n${L.monthlyEmi}: ${fmtMoney(stdEmi, cur)}${extraPay > 0 ? ` (+${fmtMoney(extraPay, cur)} extra/mo)` : ""}\nPayoff: ${actualMonths} months | ${L.totalInterest}: ${fmtMoney(actualInt, cur)}${intSaved > 0 ? `\nPrepayment Savings: ${fmtMoney(intSaved, cur)} & ${monthsSaved} months saved` : ""}`;
      syncWhatsAppHref();
      return;
    }

    // ---- 9. COMPOUND INTEREST CALCULATOR ----
    if (TOOL_ID === "compound-interest-calculator") {
      const P = Math.max(0, num(valOf("ciPrincipal", "100000")));
      const ratePct = Math.min(100, Math.max(0, num(valOf("ciRate", "12"))));
      const yearsRaw = String(valOf("ciYears", "10")).trim();
      const yearsParsed = num(yearsRaw, NaN);
      const years = Number.isFinite(yearsParsed) ? Math.min(50, Math.round(yearsParsed)) : 0;

      if (yearsRaw === "" || !Number.isFinite(yearsParsed) || years < 1) {
        card.innerHTML = `
          <div class="doc-card-header">
            <div>
              <div class="doc-type-kicker">${esc(heading)}</div>
              <div class="doc-brand-name">—</div>
              <div class="doc-brand-sub">Enter a positive time period (≥ 1 year) to calculate compound interest.</div>
            </div>
          </div>
          <div class="doc-card-body">
            <div style="background:#fffbeb;border:1px solid #fde68a;color:#92400e;border-radius:10px;padding:11px 13px;font-size:13px;font-weight:600;margin-bottom:14px;">
              Time period must be at least 1 year (1 – 50 years).
            </div>
            <div class="doc-summary-highlight">
              <div class="doc-kpi-box"><div class="doc-kpi-label">${esc(L.totalInvested)}</div><div class="doc-kpi-val">—</div></div>
              <div class="doc-kpi-box"><div class="doc-kpi-label">${esc(L.interestEarned)}</div><div class="doc-kpi-val">—</div></div>
              <div class="doc-kpi-box net"><div class="doc-kpi-label">${esc(L.maturityValue)}</div><div class="doc-kpi-val">—</div></div>
            </div>
          </div>
          <div class="doc-card-footer"><span>${esc(d.footerNote)}</span>${wmHtml}</div>
        `;
        lastPlainText = `${heading}: Enter a positive time period (≥ 1 year).`;
        syncWhatsAppHref();
        return;
      }

      const freq = Math.max(1, num(valOf("ciFreq", "12"))); // 12, 4, 2, 1
      const monthlyAdd = Math.max(0, num(valOf("ciMonthlyAdd", "5000")));

      const r = ratePct / 100;
      const effMonthlyRate = Math.pow(1 + r / freq, freq / 12) - 1;

      // Exact lump-sum + monthly contribution simulation year-by-year
      let bal = P;
      let invested = P;
      const yearRows = [];
      for (let yr = 1; yr <= years; yr++) {
        for (let m = 1; m <= 12; m++) {
          bal = bal * (1 + effMonthlyRate) + monthlyAdd;
          invested += monthlyAdd;
        }
        yearRows.push({
          yr,
          invested,
          interest: Math.max(0, bal - invested),
          balance: bal
        });
      }

      // If no monthly contribution, align with exact analytical A = P*(1+r/n)^(n*t)
      const maturity = monthlyAdd === 0 ? P * Math.pow(1 + r / freq, freq * years) : bal;
      if (monthlyAdd === 0) {
        yearRows.forEach((row) => {
          row.balance = P * Math.pow(1 + r / freq, freq * row.yr);
          row.interest = Math.max(0, row.balance - P);
        });
      }
      const totalInt = Math.max(0, maturity - invested);
      const freqLabel = freq === 12 ? "Monthly (n=12)" : (freq === 4 ? "Quarterly (n=4)" : (freq === 2 ? "Half-Yearly (n=2)" : "Yearly (n=1)"));

      const steps = [
        `Compound Formula: <code>A = P × (1 + r/n)^(n×t)</code> with <code>r = ${ratePct}%</code>, <code>${freqLabel}</code>, <code>t = ${years} yrs</code>`,
        `Total Invested = <code>${fmtMoney(P, cur)}${monthlyAdd > 0 ? ` + (${fmtMoney(monthlyAdd, cur)} × ${years * 12} mo)` : ""} = ${fmtMoney(invested, cur)}</code>`,
        `Maturity Value = <code>${fmtMoney(maturity, cur)}</code> (Total Interest Earned: <code>${fmtMoney(totalInt, cur)}</code>)`
      ];

      card.innerHTML = `
        <div class="doc-card-header">
          <div>
            <div class="doc-type-kicker">${esc(heading)}</div>
            <div class="doc-brand-name">${esc(fmtMoney(maturity, cur))}</div>
            <div class="doc-brand-sub">${years} Years @ ${ratePct}% • ${freqLabel}${monthlyAdd > 0 ? ` + ${fmtMoney(monthlyAdd, cur)}/mo` : ""}</div>
          </div>
          <div class="doc-meta-box">
            <div>${esc(L.totalInvested)}: <strong>${esc(fmtMoney(invested, cur))}</strong></div>
            <div>${esc(L.interestEarned)}: <strong>${esc(fmtMoney(totalInt, cur))}</strong></div>
          </div>
        </div>
        <div class="doc-card-body">
          <div class="doc-summary-highlight">
            <div class="doc-kpi-box"><div class="doc-kpi-label">${esc(L.totalInvested)}</div><div class="doc-kpi-val">${esc(fmtMoney(invested, cur))}</div></div>
            <div class="doc-kpi-box"><div class="doc-kpi-label">${esc(L.interestEarned)}</div><div class="doc-kpi-val">${esc(fmtMoney(totalInt, cur))}</div></div>
            <div class="doc-kpi-box net"><div class="doc-kpi-label">${esc(L.maturityValue)}</div><div class="doc-kpi-val">${esc(fmtMoney(maturity, cur))}</div></div>
          </div>

          ${splitBarHtml(invested, totalInt, L.totalInvested, L.interestEarned, "calc-split-secondary")}

          <div class="calc-table-wrap">
            <table class="doc-table">
              <thead><tr><th>${esc(L.year)}</th><th class="num">${esc(L.totalInvested)}</th><th class="num">${esc(L.interestEarned)}</th><th class="num">${esc(L.balance)}</th></tr></thead>
              <tbody>
                ${yearRows.map((row) => `
                  <tr>
                    <td><strong>Year ${row.yr}</strong></td>
                    <td class="num">${esc(fmtMoney(row.invested, cur))}</td>
                    <td class="num">${esc(fmtMoney(row.interest, cur))}</td>
                    <td class="num"><strong>${esc(fmtMoney(row.balance, cur))}</strong></td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>

          ${formulaBoxHtml(steps)}
        </div>
        <div class="doc-card-footer"><span>${esc(d.footerNote)}</span>${wmHtml}</div>
      `;

      lastPlainText = `*${heading}*\nPrincipal: ${fmtMoney(P, cur)}${monthlyAdd > 0 ? ` + ${fmtMoney(monthlyAdd, cur)}/mo` : ""} @ ${ratePct}% for ${years} yrs (${freqLabel})\n${L.totalInvested}: ${fmtMoney(invested, cur)}\n${L.interestEarned}: ${fmtMoney(totalInt, cur)}\n${L.maturityValue}: ${fmtMoney(maturity, cur)}`;
      syncWhatsAppHref();
      return;
    }

    // ---- 10. INCOME TAX CALCULATOR (NEW VS OLD REGIME) ----
    if (TOOL_ID === "income-tax-calculator") {
      const fy = valOf("taxFy", "2026-27");
      const taxpayerType = valOf("taxpayerType", "salaried");
      const gross = Math.max(0, num(valOf("grossIncome", "1500000")));
      const ageGroup = valOf("ageGroup", "below60");
      const d80c = Math.min(150000, Math.max(0, num(valOf("ded80c", "150000"))));
      const d80d = Math.max(0, num(valOf("ded80d", "25000")));
      const dHra = Math.max(0, num(valOf("dedHra", "120000")));
      const dNps = Math.min(50000, Math.max(0, num(valOf("dedNps", "50000"))));

      const res = calcIncomeTaxMath({ fy, taxpayerType, gross, ageGroup, d80c, d80d, dHra, dNps });
      const {
        newStdDed, newTaxable, newCalc, newTaxAfterRebate, newSurcharge, newCess, newNetTax,
        oldTotalDed, oldTaxable, oldCalc, oldTaxAfterRebate, oldSurcharge, oldCess, oldNetTax
      } = res;

      const diff = Math.abs(newNetTax - oldNetTax);
      const winner = newNetTax <= oldNetTax ? "new" : "old";
      const winnerName = winner === "new" ? L.newRegime : L.oldRegime;

      const steps = [
        `New Regime (FY ${fy}): Gross <code>${fmtMoney(gross, "₹")}</code> − Standard Ded. <code>${fmtMoney(newStdDed, "₹")}</code> = Taxable <code>${fmtMoney(newTaxable, "₹")}</code> → Tax + Surcharge + 4% Cess = <code>${fmtMoney(newNetTax, "₹")}</code>`,
        `Old Regime: Gross <code>${fmtMoney(gross, "₹")}</code> − Total Deductions <code>${fmtMoney(oldTotalDed, "₹")}</code> = Taxable <code>${fmtMoney(oldTaxable, "₹")}</code> → Tax + Surcharge + 4% Cess = <code>${fmtMoney(oldNetTax, "₹")}</code>`,
        diff > 0
          ? `Verdict: <strong>${esc(winnerName)}</strong> saves you <strong>${fmtMoney(diff, "₹")}</strong> annually.`
          : `Verdict: Both regimes result in the exact same tax liability (${fmtMoney(newNetTax, "₹")}).`
      ];

      const activeBreakdown = winner === "new" ? newCalc.rows : oldCalc.rows;

      card.innerHTML = `
        <div class="doc-card-header">
          <div>
            <div class="doc-type-kicker">${esc(heading)} • FY ${esc(fy)}</div>
            <div class="doc-brand-name">${esc(winnerName)}</div>
            <div class="doc-brand-sub">${diff > 0 ? `Saves ${fmtMoney(diff, "₹")} compared to ${winner === "new" ? L.oldRegime : L.newRegime}` : "Both regimes equal"}</div>
          </div>
          <div class="doc-meta-box">
            <div>Gross Income: <strong>${esc(fmtMoney(gross, "₹"))}</strong></div>
            <div>Lowest Tax: <strong>${esc(fmtMoney(Math.min(newNetTax, oldNetTax), "₹"))}</strong></div>
          </div>
        </div>
        <div class="doc-card-body">
          <div class="calc-banner-save">
            <span>🏆 Best Option: <strong>${esc(winnerName)}</strong></span>
            <span>${diff > 0 ? `You Save ${esc(fmtMoney(diff, "₹"))}` : "Tie (₹0 Difference)"}</span>
          </div>

          <div class="calc-compare-grid">
            <div class="calc-regime-card ${winner === "new" ? "winner" : ""}">
              <div class="calc-regime-head">
                <span class="calc-regime-name">${esc(L.newRegime)}</span>
                ${winner === "new" ? `<span class="calc-winner-badge">${esc(L.recommended)}</span>` : ""}
              </div>
              <div class="calc-regime-big">${esc(fmtMoney(newNetTax, "₹"))}</div>
              <div class="calc-regime-row"><span>Deductions (Std.)</span><strong>${esc(fmtMoney(newStdDed, "₹"))}</strong></div>
              <div class="calc-regime-row"><span>${esc(L.taxableIncome)}</span><strong>${esc(fmtMoney(newTaxable, "₹"))}</strong></div>
              <div class="calc-regime-row"><span>${esc(L.slabTax)}</span><strong>${esc(fmtMoney(newTaxAfterRebate, "₹"))}</strong></div>
              ${newSurcharge > 0 ? `<div class="calc-regime-row"><span>Surcharge</span><strong>${esc(fmtMoney(newSurcharge, "₹"))}</strong></div>` : ""}
              <div class="calc-regime-row"><span>${esc(L.cess)}</span><strong>${esc(fmtMoney(newCess, "₹"))}</strong></div>
            </div>

            <div class="calc-regime-card ${winner === "old" ? "winner" : ""}">
              <div class="calc-regime-head">
                <span class="calc-regime-name">${esc(L.oldRegime)}</span>
                ${winner === "old" ? `<span class="calc-winner-badge">${esc(L.recommended)}</span>` : ""}
              </div>
              <div class="calc-regime-big">${esc(fmtMoney(oldNetTax, "₹"))}</div>
              <div class="calc-regime-row"><span>Total Deductions</span><strong>${esc(fmtMoney(oldTotalDed, "₹"))}</strong></div>
              <div class="calc-regime-row"><span>${esc(L.taxableIncome)}</span><strong>${esc(fmtMoney(oldTaxable, "₹"))}</strong></div>
              <div class="calc-regime-row"><span>${esc(L.slabTax)}</span><strong>${esc(fmtMoney(oldTaxAfterRebate, "₹"))}</strong></div>
              ${oldSurcharge > 0 ? `<div class="calc-regime-row"><span>Surcharge</span><strong>${esc(fmtMoney(oldSurcharge, "₹"))}</strong></div>` : ""}
              <div class="calc-regime-row"><span>${esc(L.cess)}</span><strong>${esc(fmtMoney(oldCess, "₹"))}</strong></div>
            </div>
          </div>

          <div class="calc-table-wrap">
            <table class="doc-table">
              <thead><tr><th>Slab (${esc(winnerName)})</th><th class="num">Rate</th><th class="num">Taxable</th><th class="num">Tax</th></tr></thead>
              <tbody>
                ${activeBreakdown.map((r) => `
                  <tr>
                    <td>${esc(r.range)}</td>
                    <td class="num">${esc(r.rate)}</td>
                    <td class="num">${esc(fmtMoney(r.taxable, "₹"))}</td>
                    <td class="num"><strong>${esc(fmtMoney(r.tax, "₹"))}</strong></td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>

          ${formulaBoxHtml(steps)}
        </div>
        <div class="doc-card-footer"><span>${esc(d.footerNote)}</span>${wmHtml}</div>
      `;

      lastPlainText = `*${heading} (FY ${fy})*\nGross Income: ${fmtMoney(gross, "₹")}\n${L.newRegime}: ${fmtMoney(newNetTax, "₹")} (Taxable: ${fmtMoney(newTaxable, "₹")})\n${L.oldRegime}: ${fmtMoney(oldNetTax, "₹")} (Taxable: ${fmtMoney(oldTaxable, "₹")})\nBest Choice: ${winnerName}${diff > 0 ? ` (Saves ${fmtMoney(diff, "₹")})` : ""}`;
      syncWhatsAppHref();
      return;
    }
  }

  // ==================== PNG DOWNLOAD ====================
  async function downloadPng() {
    const card = document.getElementById("toolPreviewCard");
    if (!card) return;
    const filename = `japikit-${TOOL_ID}-${todayISO()}.png`;
    if (typeof window.html2canvas === "function") {
      try {
        const canvas = await window.html2canvas(card, { scale: 2, backgroundColor: "#ffffff", useCORS: true });
        const link = document.createElement("a");
        link.download = filename;
        link.href = canvas.toDataURL("image/png");
        link.click();
        showToast("✓ PNG result card downloaded!");
        return;
      } catch {}
    }
    const lines = (lastPlainText || card.innerText || "JapiKit Result").split("\n");
    const c = document.createElement("canvas");
    c.width = 960;
    c.height = Math.max(460, 140 + lines.length * 30);
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, c.width, 86);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 24px sans-serif";
    ctx.fillText("JapiKit — " + (tDict().resultHeaders[TOOL_ID] || "CALCULATOR"), 36, 52);
    ctx.fillStyle = "#1e293b";
    ctx.font = "18px sans-serif";
    lines.forEach((ln, idx) => ctx.fillText(ln.replace(/\*/g, ""), 36, 128 + idx * 28));
    const link = document.createElement("a");
    link.download = filename;
    link.href = c.toDataURL("image/png");
    link.click();
    showToast("✓ PNG summary downloaded!");
  }

  // ==================== LANGUAGE SYNC ====================
  function applyCalcLanguage(lang) {
    const valid = window.SC_I18N_14 ? window.SC_I18N_14.LANG_CODES.includes(lang) : Boolean(CALC_I18N[lang]);
    currentLang = valid ? lang : "en";
    if (typeof window.applyPlatformI18n === "function") {
      window.applyPlatformI18n(currentLang);
    }
    const d = tDict();
    const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    setTxt("toolGenerateBtn", d.btnGenerate);
    setTxt("toolDownloadPdfBtn", d.btnPdf);
    setTxt("toolDownloadPngBtn", d.btnPng);
    setTxt("toolCopyTextBtn", d.btnCopy);
    setTxt("toolWhatsAppBtn", d.btnWhatsApp);
    setTxt("toolResetBtn", d.btnReset);
    setTxt("secInstructionsTitle", d.secInstructions);
    setTxt("secFaqTitle", d.secFaq);
    setTxt("secRelatedTitle", d.secRelated);

    const sel = document.getElementById("headerLangSelect");
    if (sel && sel.value !== currentLang) sel.value = currentLang;
    syncProUI();
    renderCalculation();
  }

  // ==================== INTERACTIVE PILLS & MODE SWITCHERS ====================
  function bindInteractiveControls() {
    // Segmented toggle buttons bound to a hidden input via data-target + data-val
    document.querySelectorAll(".calc-seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetId = btn.dataset.target;
        const val = btn.dataset.val;
        const hidden = document.getElementById(targetId);
        if (hidden) hidden.value = val;
        btn.parentElement?.querySelectorAll(".calc-seg-btn").forEach((b) => {
          const isAct = b === btn;
          b.classList.toggle("active", isAct);
          b.setAttribute("aria-pressed", isAct ? "true" : "false");
        });
        syncDynamicFieldVisibility();
        renderCalculation();
      });
    });

    // GST slab quick-select pills
    document.querySelectorAll(".calc-slab-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        const rateInput = document.getElementById("gstRate");
        if (rateInput && pill.dataset.slab !== "custom") {
          rateInput.value = pill.dataset.slab;
        }
        document.querySelectorAll(".calc-slab-pill").forEach((p) => p.classList.toggle("active", p === pill));
        if (pill.dataset.slab === "custom" && rateInput) {
          rateInput.focus();
          rateInput.select();
        }
        renderCalculation();
      });
    });

    const gstRateEl = document.getElementById("gstRate");
    if (gstRateEl) {
      gstRateEl.addEventListener("input", () => {
        const v = String(gstRateEl.value).trim();
        let matched = false;
        document.querySelectorAll(".calc-slab-pill").forEach((p) => {
          const isMatch = p.dataset.slab === v;
          if (isMatch) matched = true;
          p.classList.toggle("active", isMatch);
        });
        if (!matched) {
          document.querySelector('.calc-slab-pill[data-slab="custom"]')?.classList.add("active");
        }
      });
    }
  }

  function syncDynamicFieldVisibility() {
    // Percentage calculator dynamic labels
    if (TOOL_ID === "percentage-calculator") {
      const m = valOf("pctMode", "of");
      const lx = document.getElementById("lblPctX");
      const ly = document.getElementById("lblPctY");
      if (lx && ly) {
        if (m === "of") { lx.textContent = "Percentage (X %)"; ly.textContent = "Of Value (Y)"; }
        else if (m === "isWhat") { lx.textContent = "Part Value (X)"; ly.textContent = "Total / Whole Value (Y)"; }
        else if (m === "reverse") { lx.textContent = "Part Value (X)"; ly.textContent = "Percentage (Y %)"; }
        else { lx.textContent = "Initial Value (From X)"; ly.textContent = "New Value (To Y)"; }
      }
    }
    // Profit margin mode toggle (Selling Price vs Target Margin %)
    if (TOOL_ID === "profit-margin-calculator") {
      const m = valOf("pmMode", "price");
      const sellWrap = document.getElementById("wrapSellingPrice");
      const targetWrap = document.getElementById("wrapTargetMargin");
      if (sellWrap) sellWrap.style.display = m === "price" ? "" : "none";
      if (targetWrap) targetWrap.style.display = m === "target" ? "" : "none";
    }
    // Salary mode toggle label
    if (TOOL_ID === "salary-calculator") {
      const m = valOf("salMode", "ctc");
      const lbl = document.getElementById("lblSalaryAmount");
      if (lbl) lbl.textContent = m === "ctc" ? "Annual CTC" : "Monthly Gross Salary";
    }
  }

  // ==================== BOOTSTRAP ====================
  function bootCalculatorEngine() {
    const asOfEl = document.getElementById("asOfDate");
    if (asOfEl && !asOfEl.value) asOfEl.value = todayISO();

    const form = document.getElementById("toolEditorForm");
    const defaultSnapshot = {};
    if (form) {
      form.querySelectorAll("input, select, textarea").forEach((el) => {
        if (!el.id) return;
        defaultSnapshot[el.id] = el.value;
        el.addEventListener("input", renderCalculation);
        el.addEventListener("change", renderCalculation);
      });
    }

    bindInteractiveControls();
    syncDynamicFieldVisibility();

    document.getElementById("toolGenerateBtn")?.addEventListener("click", () => {
      renderCalculation();
      showToast(tDict().toastCalculated);
    });
    document.getElementById("toolDownloadPdfBtn")?.addEventListener("click", () => window.print());
    document.getElementById("toolDownloadPngBtn")?.addEventListener("click", downloadPng);
    document.getElementById("toolCopyTextBtn")?.addEventListener("click", () => {
      const done = () => {
        const b = document.getElementById("toolCopyTextBtn");
        if (b) {
          b.textContent = tDict().btnCopied;
          setTimeout(() => { b.textContent = tDict().btnCopy; }, 1800);
        }
        showToast(tDict().toastCopied);
      };
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(lastPlainText).then(done).catch(() => {
          const ta = document.createElement("textarea");
          ta.value = lastPlainText;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          ta.remove();
          done();
        });
      } else {
        done();
      }
    });

    document.getElementById("toolResetBtn")?.addEventListener("click", () => {
      Object.entries(defaultSnapshot).forEach(([id, val]) => {
        const el = document.getElementById(id);
        if (el) el.value = val;
      });
      // Reset segmented pills & slab pills to match defaults
      document.querySelectorAll(".calc-seg-group").forEach((grp) => {
        const firstBtn = grp.querySelector(".calc-seg-btn");
        if (firstBtn) {
          const t = document.getElementById(firstBtn.dataset.target);
          const defVal = t ? t.value : firstBtn.dataset.val;
          grp.querySelectorAll(".calc-seg-btn").forEach((b) => {
            const act = b.dataset.val === defVal;
            b.classList.toggle("active", act);
            b.setAttribute("aria-pressed", act ? "true" : "false");
          });
        }
      });
      const gstRateEl = document.getElementById("gstRate");
      if (gstRateEl) {
        document.querySelectorAll(".calc-slab-pill").forEach((p) => {
          p.classList.toggle("active", p.dataset.slab === String(gstRateEl.value));
        });
      }
      syncDynamicFieldVisibility();
      renderCalculation();
      showToast(tDict().toastReset);
    });

    const langSel = document.getElementById("headerLangSelect");
    if (langSel) {
      langSel.addEventListener("change", () => applyCalcLanguage(langSel.value));
    }

    const mobToggle = document.getElementById("mobileNavToggle");
    const mobDrawer = document.getElementById("mobileNavDrawer");
    mobToggle?.addEventListener("click", () => {
      const open = !mobDrawer?.classList.contains("open");
      mobDrawer?.classList.toggle("open", open);
      mobToggle.setAttribute("aria-expanded", open ? "true" : "false");
      mobDrawer?.setAttribute("aria-hidden", open ? "false" : "true");
    });

    if (!window.SC_PRO_MGR) {
      document.querySelectorAll("[data-pro-trigger='true']").forEach((btn) => {
        btn.addEventListener("click", openProModal);
      });
      document.getElementById("closeProModalBtn")?.addEventListener("click", closeProModal);
      document.getElementById("proModal")?.addEventListener("click", (e) => {
        if (e.target === e.currentTarget) closeProModal();
      });
      document.getElementById("confirmUnlockProBtn")?.addEventListener("click", unlockProNow);
      document.getElementById("verifyProKeyBtn")?.addEventListener("click", () => {
        const k = (document.getElementById("proKeyInput")?.value || "").trim().toUpperCase();
        if (VALID_PRO_KEYS.includes(k)) {
          unlockProNow();
        } else {
          const st = document.getElementById("proKeyStatus");
          if (st) {
            st.style.color = "#dc2626";
            st.textContent = "Invalid key. Use your purchase key or click Unlock Pro above.";
          }
        }
      });
    }

    // Subtle non-blocking bottom link to JapiKit Business & Pro tools
    const mainEl = document.querySelector("main.tool-page-main");
    if (mainEl && !document.getElementById("scFreePromoCard")) {
      const promo = document.createElement("aside");
      promo.id = "scFreePromoCard";
      promo.className = "pro-free-promo-card";
      promo.innerHTML = `
        <div>
          <h3 data-i18n="proFreePromoTitle">100% Free Forever — Zero Paywalls or Watermarks</h3>
          <p data-i18n="proFreePromoDesc">Need branded invoices, custom UPI QR standees, or A4 passport photo sheets? Explore JapiKit Business &amp; Pro tools.</p>
        </div>
        <div class="pro-free-promo-links">
          <a href="/invoice-generator" class="pro-free-promo-link">🧾 Invoice Generator</a>
          <a href="/upi-qr-generator" class="pro-free-promo-link">🇮🇳 UPI QR Standee</a>
          <a href="/passport-photo-maker" class="pro-free-promo-link">🪪 Passport Photo Sheet</a>
        </div>
      `;
      mainEl.appendChild(promo);
    }

    window.addEventListener("japikit:prochange", () => syncProUI());

    // Ensure Calculator action bar stays clean: Calculate + Copy Result + Reset (no receipt/document PDF/PNG/Display clutter)
    ["toolDownloadPdfBtn", "toolDownloadPngBtn", "toolWhatsAppBtn"].forEach((id) => {
      document.getElementById(id)?.remove();
    });
    const actGrid = document.querySelector(".tool-actions-grid");
    if (actGrid) actGrid.classList.add("cols-3");

    syncProUI();
    const savedLang = typeof window.getSavedJapiKitLang === "function" ? window.getSavedJapiKitLang() : "en";
    applyCalcLanguage(savedLang || "en");
  }

  bootCalculatorEngine();
})();
