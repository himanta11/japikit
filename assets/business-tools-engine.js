/* ==========================================================================
   JapiKit Phase 2A — Shared Interactive Business Tools Engine (10 Tools)
   100% Client-Side • 5 Languages (EN/HI/ES/FR/DE) • PDF/PNG/WhatsApp/Copy
   ========================================================================== */
(function () {
  "use strict";

  const TOOL_ID = window.SC_TOOL_ID || "";
  if (!TOOL_ID) return;

  const PRO_KEY = "japikit_pro_unlocked";
  const PRO_ACTIVE_KEY = "japikit_pro_active";
  const LANG_KEY = "japikit_lang";
  const INV_SEQ_KEY = "japikit_inv_seq";
  const INV_SAVED_KEY = "japikit_saved_invoices";
  const QUOTE_TRANSFER_KEY = "japikit_quote_to_invoice";
  const LOGO_KEY = "japikit_brand_logo";
  const STAMP_KEY = "japikit_stamp_image";
  const ACCENT_KEY = "japikit_pro_header_color";
  const BIZ_DEFAULTS_KEY = "japikit_biz_defaults";
  const CLIENT_PROFILES_KEY = "japikit_saved_client_profiles";
  const DEFAULT_ACCENT = "#0f172a";

  let brandLogoDataUrl = "";
  let brandStampDataUrl = "";
  let brandAccentColor = DEFAULT_ACCENT;
  let forceFreeRenderOnce = false;

  const HAS_RECIPIENT_DIRECTORY = [
    "invoice-generator",
    "proforma-invoice-generator",
    "quotation-generator",
    "payment-receipt-generator",
    "estimate-generator",
    "purchase-order-generator",
    "delivery-challan-generator",
    "freelance-contract-generator"
  ].includes(TOOL_ID);

  function tAgency(key) {
    if (window.SC_PRO_MGR && typeof window.SC_PRO_MGR.tAgency === "function") {
      return window.SC_PRO_MGR.tAgency(key);
    }
    if (window.SC_I18N_14 && typeof window.SC_I18N_14.tAgency === "function") {
      return window.SC_I18N_14.tAgency(currentLang, key);
    }
    return "";
  }

  function isAgencyUnlocked() {
    return Boolean(window.SC_PRO_MGR && typeof window.SC_PRO_MGR.isAgency === "function" && window.SC_PRO_MGR.isAgency());
  }

  function loadBrandState() {
    try {
      if (window.SC_PRO_MGR && typeof window.SC_PRO_MGR.getActiveBrand === "function") {
        const ab = window.SC_PRO_MGR.getActiveBrand();
        if (ab) {
          brandLogoDataUrl = ab.logo || "";
          brandStampDataUrl = ab.signature || "";
          brandAccentColor = /^#[0-9a-fA-F]{6}$/.test(ab.accent || "") ? ab.accent : DEFAULT_ACCENT;
          return;
        }
      }
      brandLogoDataUrl = localStorage.getItem(LOGO_KEY) || "";
      brandStampDataUrl = localStorage.getItem(STAMP_KEY) || "";
      const c = localStorage.getItem(ACCENT_KEY) || DEFAULT_ACCENT;
      brandAccentColor = /^#[0-9a-fA-F]{6}$/.test(c) ? c : DEFAULT_ACCENT;
    } catch (e) {}
  }

  function darkenHex(hex, amt = 0.24) {
    const clean = String(hex || "#0f172a").replace("#", "");
    if (clean.length !== 6) return "#1e3a8a";
    const r = Math.max(0, Math.round(parseInt(clean.slice(0, 2), 16) * (1 - amt)));
    const g = Math.max(0, Math.round(parseInt(clean.slice(2, 4), 16) * (1 - amt)));
    const b = Math.max(0, Math.round(parseInt(clean.slice(4, 6), 16) * (1 - amt)));
    return `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
  }

  function isUsingProBrandPerks() {
    return Boolean(
      brandLogoDataUrl ||
      brandStampDataUrl ||
      (brandAccentColor && brandAccentColor.toLowerCase() !== DEFAULT_ACCENT)
    );
  }

  function readImageResizedDataUrl(file, maxW, maxH) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const img = new Image();
        img.onerror = reject;
        img.onload = () => {
          const scale = Math.min(1, maxW / img.width, maxH / img.height);
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const c = document.createElement("canvas");
          c.width = w;
          c.height = h;
          const ctx = c.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);
          resolve(c.toDataURL("image/png"));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  // 5-Language UI & Document Dictionary (EN, HI, ES, FR, DE)
  const TOOL_I18N = {
    en: {
      btnGenerate: "⚡ Generate / Calculate",
      btnPdf: "📄 Print / PDF",
      btnPng: "🖼 Download PNG",
      btnCopy: "📋 Copy Text",
      btnCopied: "✓ Copied!",
      btnWa: "📲 WhatsApp Share",
      btnReset: "↺ Reset",
      toastUpdated: "✓ Document updated & calculated!",
      toastCopied: "✓ Document text copied!",
      toastReset: "↺ Form reset to defaults",
      toastPng: "✓ PNG downloaded!",
      btnConvertInv: "🧾 Convert to Invoice →",
      btnAddRow: "+ Add Line Item",
      btnSaveInv: "💾 Save Invoice",
      btnNextNo: "↻ Next #",
      lblSavedVault: "Saved Invoices (Browser)",
      secInstructions: "How to Use This Tool",
      secFaq: "Frequently Asked Questions",
      secRelated: "Related Business Tools",
      activatePro: "✦ Activate Pro",
      activateProMob: "✦ Pro",
      proActive: "✓ Pro Active",
      proActiveMob: "✓ Pro",
      docHeaders: {
        "invoice-generator": "INVOICE",
        "proforma-invoice-generator": "PROFORMA INVOICE",
        "quotation-generator": "QUOTATION",
        "payment-receipt-generator": "PAYMENT RECEIPT",
        "estimate-generator": "PROJECT ESTIMATE",
        "purchase-order-generator": "PURCHASE ORDER",
        "delivery-challan-generator": "DELIVERY CHALLAN",
        "salary-slip-generator": "SALARY SLIP",
        "freelance-contract-generator": "FREELANCE CONTRACT",
        "rent-receipt-generator": "RENT RECEIPT"
      },
      lbl: {
        from: "From",
        to: "Bill To",
        seller: "Seller / Exporter",
        buyer: "Buyer / Consignee",
        vendor: "Vendor / Supplier",
        deliverTo: "Delivery Address",
        consignor: "Consignor (From)",
        consignee: "Consignee (To)",
        freelancer: "Freelancer / Service Provider",
        client: "Client",
        tenant: "Tenant",
        landlord: "Landlord",
        receivedFrom: "Received From",
        issuedBy: "Issued By",
        item: "Description",
        category: "Category",
        sku: "SKU",
        qty: "Qty",
        unit: "Unit",
        rate: "Rate",
        amount: "Amount",
        remarks: "Remarks",
        subtotal: "Subtotal",
        discount: "Discount",
        tax: "Tax",
        shipping: "Shipping",
        contingency: "Contingency",
        total: "Total",
        grandTotal: "Grand Total",
        estTotal: "Estimated Total",
        paidNow: "Amount Paid",
        balanceDue: "Balance Due",
        paidInFull: "PAID IN FULL",
        partialPaid: "PARTIAL PAYMENT",
        grossPay: "Gross Pay",
        totalDeductions: "Total Deductions",
        netPay: "Net Pay",
        earnings: "Earnings",
        deductions: "Deductions",
        notes: "Notes & Terms",
        scopeNotes: "Scope Summary",
        deliverables: "Deliverables",
        clauses: "Agreed Clauses",
        authSign: "Authorized Signatory",
        receiverSign: "Receiver Acknowledgment",
        freelancerSign: "Freelancer Signature",
        clientSign: "Client Signature",
        landlordSign: "Landlord Signature",
        revStamp: "Affix ₹1 Revenue Stamp Here",
        scanToPay: "Scan to Pay",
        no: "No.",
        date: "Date",
        dueDate: "Due Date",
        validUntil: "Valid Until",
        deliveryDate: "Expected Delivery",
        timeline: "Timeline",
        payMode: "Payment Mode",
        refId: "Ref / UTR",
        vehicle: "Vehicle / Courier",
        payPeriod: "Pay Period",
        rentPeriod: "Rental Period",
        pan: "Landlord PAN",
        property: "Rented Property",
        revisions: "Revisions Included",
        paySchedule: "Payment Schedule",
        totalQty: "Total Units",
        footerNote: "Generated with JapiKit • 100% Browser-Based"
      }
    },
    hi: {
      btnGenerate: "⚡ जनरेट / कैलकुलेट करें",
      btnPdf: "📄 प्रिंट / PDF",
      btnPng: "🖼 PNG डाउनलोड",
      btnCopy: "📋 टेक्स्ट कॉपी",
      btnCopied: "✓ कॉपी हो गया!",
      btnWa: "📲 WhatsApp शेयर",
      btnReset: "↺ रीसेट",
      toastUpdated: "✓ दस्तावेज़ अपडेट हो गया!",
      toastCopied: "✓ टेक्स्ट कॉपी हो गया!",
      toastReset: "↺ फ़ॉर्म रीसेट हो गया",
      toastPng: "✓ PNG डाउनलोड हो गया!",
      btnConvertInv: "🧾 इनवॉइस में बदलें →",
      btnAddRow: "+ आइटम जोड़ें",
      btnSaveInv: "💾 इनवॉइस सेव करें",
      btnNextNo: "↻ अगला #",
      lblSavedVault: "सेव किए गए इनवॉइस",
      secInstructions: "इस टूल का उपयोग कैसे करें",
      secFaq: "अक्सर पूछे जाने वाले सवाल",
      secRelated: "संबंधित बिज़नेस टूल्स",
      activatePro: "✦ प्रो सक्रिय करें",
      activateProMob: "✦ प्रो",
      proActive: "✓ प्रो सक्रिय",
      proActiveMob: "✓ प्रो",
      docHeaders: {
        "invoice-generator": "इनवॉइस (INVOICE)",
        "proforma-invoice-generator": "प्रोफ़ॉर्मा इनवॉइस",
        "quotation-generator": "कोटेशन (QUOTATION)",
        "payment-receipt-generator": "भुगतान रसीद",
        "estimate-generator": "अनुमान पत्र (ESTIMATE)",
        "purchase-order-generator": "परचेज़ ऑर्डर (PO)",
        "delivery-challan-generator": "डिलीवरी चालान",
        "salary-slip-generator": "सैलरी स्लिप",
        "freelance-contract-generator": "फ़्रीलांस कॉन्ट्रैक्ट",
        "rent-receipt-generator": "किराया रसीद (RENT RECEIPT)"
      },
      lbl: {
        from: "प्रेषक", to: "बिल प्राप्तकर्ता", seller: "विक्रेता", buyer: "खरीदार", vendor: "वेंडर / सप्लायर",
        deliverTo: "डिलीवरी पता", consignor: "प्रेषक (Consignor)", consignee: "प्राप्तकर्ता (Consignee)",
        freelancer: "फ़्रीलांसर", client: "क्लाइंट", tenant: "किरायेदार", landlord: "मकान मालिक",
        receivedFrom: "प्राप्त हुआ", issuedBy: "जारीकर्ता", item: "विवरण", category: "श्रेणी", sku: "SKU",
        qty: "मात्रा", unit: "इकाई", rate: "दर", amount: "राशि", remarks: "टिप्पणी",
        subtotal: "उप-योग", discount: "छूट", tax: "कर (Tax)", shipping: "शिपिंग", contingency: "अतिरिक्त सुरक्षा",
        total: "कुल", grandTotal: "कुल देय राशि", estTotal: "अनुमानित कुल",
        paidNow: "भुगतान राशि", balanceDue: "शेष राशि", paidInFull: "पूर्ण भुगतान", partialPaid: "आंशिक भुगतान",
        grossPay: "कुल वेतन (Gross)", totalDeductions: "कुल कटौती", netPay: "शुद्ध वेतन (Net Pay)",
        earnings: "आय (Earnings)", deductions: "कटौती (Deductions)", notes: "शर्तें व नोट्स",
        scopeNotes: "कार्य सारांश", deliverables: "डिलिवरेबल्स", clauses: "तय शर्तें",
        authSign: "अधिकृत हस्ताक्षर", receiverSign: "प्राप्तकर्ता हस्ताक्षर", freelancerSign: "फ़्रीलांसर हस्ताक्षर",
        clientSign: "क्लाइंट हस्ताक्षर", landlordSign: "मकान मालिक हस्ताक्षर", revStamp: "₹1 रेवेन्यू स्टाम्प",
        scanToPay: "भुगतान हेतु स्कैन करें", no: "क्रमांक", date: "दिनांक", dueDate: "देय तिथि",
        validUntil: "वैधता तिथि", deliveryDate: "डिलीवरी तिथि", timeline: "समय-सीमा", payMode: "भुगतान माध्यम",
        refId: "UTR / संदर्भ", vehicle: "वाहन / कूरियर", payPeriod: "वेतन माह", rentPeriod: "किराया अवधि",
        pan: "मकान मालिक PAN", property: "किराये का पता", revisions: "रिवीज़न सीमा",
        paySchedule: "भुगतान योजना", totalQty: "कुल मात्रा", footerNote: "JapiKit द्वारा निर्मित • 100% ब्राउज़र-आधारित"
      }
    },
    es: {
      btnGenerate: "⚡ Generar / Calcular",
      btnPdf: "📄 Imprimir / PDF",
      btnPng: "🖼 Descargar PNG",
      btnCopy: "📋 Copiar Texto",
      btnCopied: "✓ ¡Copiado!",
      btnWa: "📲 Compartir WhatsApp",
      btnReset: "↺ Restablecer",
      toastUpdated: "✓ ¡Documento actualizado!",
      toastCopied: "✓ ¡Texto copiado!",
      toastReset: "↺ Formulario restablecido",
      toastPng: "✓ ¡PNG descargado!",
      btnConvertInv: "🧾 Convertir a Factura →",
      btnAddRow: "+ Añadir Fila",
      btnSaveInv: "💾 Guardar Factura",
      btnNextNo: "↻ Siguiente #",
      lblSavedVault: "Facturas Guardadas",
      secInstructions: "Cómo Usar Esta Herramienta",
      secFaq: "Preguntas Frecuentes",
      secRelated: "Herramientas de Negocio Relacionadas",
      activatePro: "✦ Activar Pro",
      activateProMob: "✦ Pro",
      proActive: "✓ Pro Activo",
      proActiveMob: "✓ Pro",
      docHeaders: {
        "invoice-generator": "FACTURA",
        "proforma-invoice-generator": "FACTURA PROFORMA",
        "quotation-generator": "COTIZACIÓN",
        "payment-receipt-generator": "RECIBO DE PAGO",
        "estimate-generator": "PRESUPUESTO",
        "purchase-order-generator": "ORDEN DE COMPRA",
        "delivery-challan-generator": "ALBARÁN DE ENTREGA",
        "salary-slip-generator": "NÓMINA",
        "freelance-contract-generator": "CONTRATO FREELANCE",
        "rent-receipt-generator": "RECIBO DE ALQUILER"
      },
      lbl: {
        from: "De", to: "Facturar a", seller: "Vendedor", buyer: "Comprador", vendor: "Proveedor",
        deliverTo: "Dirección de Entrega", consignor: "Remitente", consignee: "Destinatario",
        freelancer: "Freelancer", client: "Cliente", tenant: "Inquilino", landlord: "Propietario",
        receivedFrom: "Recibido de", issuedBy: "Emitido por", item: "Descripción", category: "Categoría", sku: "SKU",
        qty: "Cant.", unit: "Unidad", rate: "Precio", amount: "Importe", remarks: "Notas",
        subtotal: "Subtotal", discount: "Descuento", tax: "Impuesto", shipping: "Envío", contingency: "Contingencia",
        total: "Total", grandTotal: "Total General", estTotal: "Total Estimado",
        paidNow: "Importe Pagado", balanceDue: "Saldo Pendiente", paidInFull: "PAGADO", partialPaid: "PAGO PARCIAL",
        grossPay: "Salario Bruto", totalDeductions: "Deducciones", netPay: "Salario Neto",
        earnings: "Ingresos", deductions: "Deducciones", notes: "Notas y Condiciones",
        scopeNotes: "Resumen del Alcance", deliverables: "Entregables", clauses: "Cláusulas Acordadas",
        authSign: "Firma Autorizada", receiverSign: "Firma del Receptor", freelancerSign: "Firma Freelancer",
        clientSign: "Firma del Cliente", landlordSign: "Firma del Propietario", revStamp: "Sello Fiscal",
        scanToPay: "Escanear para Pagar", no: "N.º", date: "Fecha", dueDate: "Vencimiento",
        validUntil: "Válido Hasta", deliveryDate: "Entrega Estimada", timeline: "Plazo", payMode: "Método de Pago",
        refId: "Referencia", vehicle: "Vehículo / Mensajería", payPeriod: "Período", rentPeriod: "Período de Alquiler",
        pan: "ID Fiscal Propietario", property: "Propiedad", revisions: "Revisiones Incluidas",
        paySchedule: "Plan de Pago", totalQty: "Unidades Totales", footerNote: "Creado con JapiKit • 100% en Navegador"
      }
    },
    fr: {
      btnGenerate: "⚡ Générer / Calculer",
      btnPdf: "📄 Imprimer / PDF",
      btnPng: "🖼 Télécharger PNG",
      btnCopy: "📋 Copier le Texte",
      btnCopied: "✓ Copié !",
      btnWa: "📲 Partager WhatsApp",
      btnReset: "↺ Réinitialiser",
      toastUpdated: "✓ Document mis à jour !",
      toastCopied: "✓ Texte copié !",
      toastReset: "↺ Formulaire réinitialisé",
      toastPng: "✓ PNG téléchargé !",
      btnConvertInv: "🧾 Convertir en Facture →",
      btnAddRow: "+ Ajouter une Ligne",
      btnSaveInv: "💾 Enregistrer",
      btnNextNo: "↻ Suivant #",
      lblSavedVault: "Factures Enregistrées",
      secInstructions: "Comment Utiliser Cet Outil",
      secFaq: "Questions Fréquentes",
      secRelated: "Outils Business Associés",
      activatePro: "✦ Activer Pro",
      activateProMob: "✦ Pro",
      proActive: "✓ Pro Actif",
      proActiveMob: "✓ Pro",
      docHeaders: {
        "invoice-generator": "FACTURE",
        "proforma-invoice-generator": "FACTURE PROFORMA",
        "quotation-generator": "DEVIS",
        "payment-receipt-generator": "REÇU DE PAIEMENT",
        "estimate-generator": "ESTIMATION",
        "purchase-order-generator": "BON DE COMMANDE",
        "delivery-challan-generator": "BON DE LIVRAISON",
        "salary-slip-generator": "BULLETIN DE SALAIRE",
        "freelance-contract-generator": "CONTRAT FREELANCE",
        "rent-receipt-generator": "QUITTANCE DE LOYER"
      },
      lbl: {
        from: "De", to: "Facturer à", seller: "Vendeur", buyer: "Acheteur", vendor: "Fournisseur",
        deliverTo: "Adresse de Livraison", consignor: "Expéditeur", consignee: "Destinataire",
        freelancer: "Freelance", client: "Client", tenant: "Locataire", landlord: "Propriétaire",
        receivedFrom: "Reçu de", issuedBy: "Émis par", item: "Description", category: "Catégorie", sku: "SKU",
        qty: "Qté", unit: "Unité", rate: "Tarif", amount: "Montant", remarks: "Remarques",
        subtotal: "Sous-total", discount: "Remise", tax: "TVA / Taxe", shipping: "Livraison", contingency: "Imprévus",
        total: "Total", grandTotal: "Total TTC", estTotal: "Total Estimé",
        paidNow: "Montant Payé", balanceDue: "Solde Dû", paidInFull: "PAYÉ", partialPaid: "PAIEMENT PARTIEL",
        grossPay: "Salaire Brut", totalDeductions: "Retenues", netPay: "Salaire Net",
        earnings: "Gains", deductions: "Déductions", notes: "Notes & Conditions",
        scopeNotes: "Périmètre", deliverables: "Livrables", clauses: "Clauses Convenues",
        authSign: "Signature Autorisée", receiverSign: "Accusé de Réception", freelancerSign: "Signature Freelance",
        clientSign: "Signature Client", landlordSign: "Signature Propriétaire", revStamp: "Timbre Fiscal",
        scanToPay: "Scanner pour Payer", no: "N°", date: "Date", dueDate: "Échéance",
        validUntil: "Valable Jusqu'au", deliveryDate: "Livraison Prévue", timeline: "Délai", payMode: "Mode de Paiement",
        refId: "Référence", vehicle: "Transporteur", payPeriod: "Période", rentPeriod: "Période de Location",
        pan: "ID Fiscal Bailleur", property: "Bien Loué", revisions: "Révisions Incluses",
        paySchedule: "Échéancier", totalQty: "Total Unités", footerNote: "Créé avec JapiKit • 100% Navigateur"
      }
    },
    de: {
      btnGenerate: "⚡ Erstellen / Berechnen",
      btnPdf: "📄 Drucken / PDF",
      btnPng: "🖼 PNG herunterladen",
      btnCopy: "📋 Text kopieren",
      btnCopied: "✓ Kopiert!",
      btnWa: "📲 WhatsApp teilen",
      btnReset: "↺ Zurücksetzen",
      toastUpdated: "✓ Dokument aktualisiert!",
      toastCopied: "✓ Text kopiert!",
      toastReset: "↺ Formular zurückgesetzt",
      toastPng: "✓ PNG heruntergeladen!",
      btnConvertInv: "🧾 In Rechnung umwandeln →",
      btnAddRow: "+ Position hinzufügen",
      btnSaveInv: "💾 Speichern",
      btnNextNo: "↻ Nächste #",
      lblSavedVault: "Gespeicherte Rechnungen",
      secInstructions: "So verwenden Sie dieses Tool",
      secFaq: "Häufig gestellte Fragen",
      secRelated: "Verwandte Business-Tools",
      activatePro: "✦ Pro aktivieren",
      activateProMob: "✦ Pro",
      proActive: "✓ Pro Aktiv",
      proActiveMob: "✓ Pro",
      docHeaders: {
        "invoice-generator": "RECHNUNG",
        "proforma-invoice-generator": "PROFORMA-RECHNUNG",
        "quotation-generator": "ANGEBOT",
        "payment-receipt-generator": "ZAHLUNGSBELEG",
        "estimate-generator": "KOSTENVORANSCHLAG",
        "purchase-order-generator": "BESTELLUNG (PO)",
        "delivery-challan-generator": "LIEFERSCHEIN",
        "salary-slip-generator": "GEHALTSABRECHNUNG",
        "freelance-contract-generator": "FREELANCE-VERTRAG",
        "rent-receipt-generator": "MIETQUITTUNG"
      },
      lbl: {
        from: "Von", to: "Rechnung an", seller: "Verkäufer", buyer: "Käufer", vendor: "Lieferant",
        deliverTo: "Lieferadresse", consignor: "Absender", consignee: "Empfänger",
        freelancer: "Freelancer", client: "Kunde", tenant: "Mieter", landlord: "Vermieter",
        receivedFrom: "Erhalten von", issuedBy: "Ausgestellt von", item: "Beschreibung", category: "Kategorie", sku: "SKU",
        qty: "Menge", unit: "Einheit", rate: "Preis", amount: "Betrag", remarks: "Hinweise",
        subtotal: "Zwischensumme", discount: "Rabatt", tax: "Steuer", shipping: "Versand", contingency: "Puffer",
        total: "Gesamt", grandTotal: "Gesamtbetrag", estTotal: "Geschätzter Betrag",
        paidNow: "Bezahlter Betrag", balanceDue: "Restbetrag", paidInFull: "BEZAHLT", partialPaid: "TEILZAHLUNG",
        grossPay: "Bruttogehalt", totalDeductions: "Abzüge", netPay: "Nettogehalt",
        earnings: "Bezüge", deductions: "Abzüge", notes: "Hinweise & Bedingungen",
        scopeNotes: "Projektumfang", deliverables: "Leistungen", clauses: "Vereinbarte Klauseln",
        authSign: "Unterschrift", receiverSign: "Empfangsbestätigung", freelancerSign: "Freelancer Unterschrift",
        clientSign: "Kundenunterschrift", landlordSign: "Vermieter Unterschrift", revStamp: "Steuermarke",
        scanToPay: "Zum Bezahlen scannen", no: "Nr.", date: "Datum", dueDate: "Fällig am",
        validUntil: "Gültig bis", deliveryDate: "Liefertermin", timeline: "Zeitraum", payMode: "Zahlungsart",
        refId: "Referenz", vehicle: "Fahrzeug / Kurier", payPeriod: "Abrechnungsmonat", rentPeriod: "Mietzeitraum",
        pan: "Steuer-ID Vermieter", property: "Mietobjekt", revisions: "Korrekturschleifen",
        paySchedule: "Zahlungsplan", totalQty: "Gesamtmenge", footerNote: "Erstellt mit JapiKit • 100% Browserbasiert"
      }
    }
  };

  let currentLang = "en";
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved && TOOL_I18N[saved]) currentLang = saved;
  } catch (e) {}

  function tDict() {
    if (window.SC_I18N_14 && typeof window.SC_I18N_14.resolveDict === "function") {
      return window.SC_I18N_14.resolveDict(TOOL_I18N, currentLang, "business");
    }
    return TOOL_I18N[currentLang] || TOOL_I18N.en;
  }

  function todayISO(offsetDays = 0) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    return d.toISOString().slice(0, 10);
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function num(val) {
    const n = parseFloat(val);
    return Number.isFinite(n) ? n : 0;
  }

  function nonNeg(val) {
    return Math.max(0, num(val));
  }

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, num(val)));
  }

  function fmtMoney(val, cur) {
    const raw = num(val);
    const n = Number.isFinite(raw) ? raw : 0;
    const formatted = n.toLocaleString("en-IN", { minimumFractionDigits: n % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 });
    return `${cur}${formatted}`;
  }

  function valOf(id, fallback = "") {
    const el = document.getElementById(id);
    return el ? el.value : fallback;
  }

  function checkedOf(id) {
    const el = document.getElementById(id);
    return !!(el && el.checked);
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
    if (window.SC_PRO_MGR && typeof window.SC_PRO_MGR.isPro === "function") {
      return window.SC_PRO_MGR.isPro();
    }
    try {
      return window.SC_PRO === true ||
        localStorage.getItem(PRO_KEY) === "true" ||
        localStorage.getItem(PRO_ACTIVE_KEY) === "1";
    } catch (e) {
      return window.SC_PRO === true;
    }
  }

  function applyProState() {
    if (window.SC_PRO_MGR && typeof window.SC_PRO_MGR.syncUI === "function") {
      window.SC_PRO_MGR.syncUI();
      return;
    }
    const pro = isProUnlocked();
    const d = tDict();
    document.body.classList.toggle("is-pro-unlocked", pro);
    document.body.classList.toggle("pro-unlocked", pro);
    const btn = document.getElementById("proUnlockBtn");
    const desk = document.getElementById("proUnlockDesktopText");
    const mob = document.getElementById("proUnlockMobileText");
    if (btn) {
      btn.classList.toggle("unlocked", pro);
      btn.classList.toggle("is-pro-active", pro);
    }
    if (desk) desk.textContent = pro ? d.proActive : d.activatePro;
    if (mob) mob.textContent = pro ? d.proActiveMob : d.activateProMob;
    if (window.SC_SEO && typeof window.SC_SEO.initAdSlots === "function") {
      window.SC_SEO.initAdSlots();
    }
  }

  function openProModal(opts) {
    if (window.SC_PRO_MGR && typeof window.SC_PRO_MGR.openModal === "function") {
      window.SC_PRO_MGR.openModal(opts || null);
      return;
    }
    const m = document.getElementById("proModal");
    if (m) m.classList.add("open");
  }
  function closeProModal() {
    if (window.SC_PRO_MGR && typeof window.SC_PRO_MGR.closeModal === "function") {
      window.SC_PRO_MGR.closeModal();
      return;
    }
    const m = document.getElementById("proModal");
    if (m) m.classList.remove("open");
  }

  function unlockProNow() {
    if (window.SC_PRO_MGR && typeof window.SC_PRO_MGR.unlock === "function") {
      window.SC_PRO_MGR.unlock();
      return;
    }
    try {
      localStorage.setItem(PRO_KEY, "true");
      localStorage.setItem(PRO_ACTIVE_KEY, "1");
    } catch (e) {}
    window.SC_PRO = true;
    applyProState();
    closeProModal();
    renderDocument();
    showToast("✓ Lifetime Pro Unlocked! Watermark removed.");
  }

  // ==================== PRO BRAND KIT, AGENCY MULTI-BRAND & CLIENT DIRECTORY ====================
  function formatDocNoWithPrefix(prefix, currentDocNo) {
    const cleanPref = String(prefix || "").trim().replace(/[^A-Za-z0-9\-_\/]/g, "");
    if (!cleanPref) return currentDocNo || "";
    const match = String(currentDocNo || "").match(/(\d+)\s*$/);
    const seq = match ? match[1] : "1001";
    const sep = /[-_\/]$/.test(cleanPref) ? "" : "-";
    return cleanPref + sep + seq;
  }

  function applyBrandToForm(brand, opts) {
    if (!brand) return;
    brandLogoDataUrl = brand.logo || "";
    brandStampDataUrl = brand.signature || "";
    brandAccentColor = /^#[0-9a-fA-F]{6}$/.test(brand.accent || "") ? brand.accent : DEFAULT_ACCENT;

    const setVal = (id, v) => {
      const el = document.getElementById(id);
      if (el && v !== undefined) el.value = v;
    };

    setVal("scBrandNameInput", brand.name || "");
    setVal("scBrandDocPrefix", brand.docPrefix || "");
    setVal("scBrandTaxId", brand.taxId || "");
    setVal("scBrandTermsPreset", brand.termsPreset || "");

    if (brand.name && brand.name !== "Primary Brand") {
      setVal("fromName", brand.name);
      setVal("companyName", brand.name);
      setVal("landlordName", brand.name);
    }

    const infoParts = [];
    if (brand.address) infoParts.push(brand.address);
    if (brand.taxId && !String(brand.address || "").includes(brand.taxId)) {
      infoParts.push("Tax/GST: " + brand.taxId);
    }
    if (infoParts.length) {
      const combined = infoParts.join(" • ");
      setVal("fromInfo", combined);
      setVal("companyAddr", combined);
    }

    if (brand.upi) setVal("upiQr", brand.upi);
    if (brand.termsPreset) setVal("docNotes", brand.termsPreset);

    if (brand.docPrefix) {
      const docNoEl = document.getElementById("docNo");
      if (docNoEl) docNoEl.value = formatDocNoWithPrefix(brand.docPrefix, docNoEl.value);
    }

    syncBrandPanelUI();
    renderDocument();
    if (opts && opts.toast) {
      showToast(tAgency("toastBrandSwitched") || "✓ Switched active brand profile");
    }
  }

  function renderBrandSwitcherUI() {
    const sel = document.getElementById("scBrandSelect");
    const delBtn = document.getElementById("scDelBrandBtn");
    if (!sel || !window.SC_PRO_MGR || typeof window.SC_PRO_MGR.getBrands !== "function") return;
    const brands = window.SC_PRO_MGR.getBrands();
    const active = window.SC_PRO_MGR.getActiveBrand();

    sel.textContent = "";
    brands.forEach((b) => {
      const opt = document.createElement("option");
      opt.value = b.id;
      opt.textContent = b.name + (b.docPrefix ? " (" + b.docPrefix + ")" : "");
      if (active && b.id === active.id) opt.selected = true;
      sel.appendChild(opt);
    });

    if (active) {
      const nEl = document.getElementById("scBrandNameInput");
      const pEl = document.getElementById("scBrandDocPrefix");
      const tEl = document.getElementById("scBrandTaxId");
      const trEl = document.getElementById("scBrandTermsPreset");
      if (nEl) nEl.value = active.name || "";
      if (pEl) pEl.value = active.docPrefix || "";
      if (tEl) tEl.value = active.taxId || "";
      if (trEl) trEl.value = active.termsPreset || "";
    }
    if (delBtn) delBtn.disabled = brands.length <= 1;
  }

  function collectBrandFieldsFromForm(existingId) {
    const rawName = (valOf("scBrandNameInput") || valOf("fromName") || valOf("companyName") || valOf("landlordName") || "").trim();
    const rawAddr = (valOf("fromInfo") || valOf("companyAddr") || "").trim();
    const taxId = (valOf("scBrandTaxId") || "").trim();
    const cleanAddr = rawAddr.replace(/\s*•?\s*Tax\/GST:\s*[^•\n]+/gi, "").trim();
    return {
      id: existingId || ("brand_" + Date.now()),
      name: rawName || "Brand Profile",
      address: cleanAddr,
      taxId,
      upi: (valOf("upiQr") || "").trim(),
      accent: brandAccentColor,
      logo: brandLogoDataUrl,
      signature: brandStampDataUrl,
      docPrefix: (valOf("scBrandDocPrefix") || "").trim(),
      termsPreset: (valOf("scBrandTermsPreset") || valOf("docNotes") || "").trim()
    };
  }

  function handleSaveActiveBrand() {
    if (!window.SC_PRO_MGR || typeof window.SC_PRO_MGR.saveBrand !== "function") {
      saveBusinessDefaults();
      return;
    }
    const active = window.SC_PRO_MGR.getActiveBrand();
    const payload = collectBrandFieldsFromForm(active ? active.id : undefined);
    const res = window.SC_PRO_MGR.saveBrand(payload);
    if (!res.ok) {
      if (res.reason === "storage_quota") showToast("Storage quota full — use smaller logo images.");
      return;
    }
    renderBrandSwitcherUI();
    applyBrandToForm(res.brand, { toast: false });
    showToast(tAgency("toastBrandSaved") || "✓ Brand profile saved!");
  }

  function handleCreateNewBrand() {
    if (!window.SC_PRO_MGR || typeof window.SC_PRO_MGR.saveBrand !== "function") return;
    if (!isAgencyUnlocked()) {
      openProModal({
        targetTier: "agency",
        featureTitle: "Agency Multi-Brand Switcher (Up to 15 Profiles)",
        featureDesc: isProUnlocked()
          ? "Solo Pro includes 1 brand profile. Upgrade to Agency / Team Pack ($12 / ₹800 diff) to manage up to 15 client/business brands with custom prefixes & terms."
          : "Manage up to 15 business/client brand profiles with custom logos, signatures, numbering prefixes, and payment terms in Agency / Team Pack ($19 / ₹1,299 one-time).",
        onUnlocked: () => {
          if (isAgencyUnlocked()) handleCreateNewBrand();
        }
      });
      return;
    }
    const brands = window.SC_PRO_MGR.getBrands();
    if (brands.length >= window.SC_PRO_MGR.MAX_BRANDS) {
      showToast(tAgency("toastBrandLimit") || "Maximum 15 brand profiles reached. Delete an unused profile first.");
      return;
    }
    const baseName = (valOf("scBrandNameInput") || valOf("fromName") || valOf("companyName") || "").trim();
    const nextNum = brands.length + 1;
    const isDupName = brands.some((b) => b.name.toLowerCase() === baseName.toLowerCase());
    const newName = baseName && !isDupName ? baseName : ("Brand " + nextNum);
    const payload = collectBrandFieldsFromForm("brand_" + Date.now() + "_" + nextNum);
    payload.name = newName;
    const res = window.SC_PRO_MGR.saveBrand(payload);
    if (res.ok) {
      renderBrandSwitcherUI();
      applyBrandToForm(res.brand, { toast: false });
      showToast(tAgency("toastBrandSaved") || "✓ Brand profile saved!");
    }
  }

  function handleDeleteActiveBrand() {
    if (!window.SC_PRO_MGR || typeof window.SC_PRO_MGR.deleteBrand !== "function") return;
    const active = window.SC_PRO_MGR.getActiveBrand();
    if (!active) return;
    const res = window.SC_PRO_MGR.deleteBrand(active.id);
    if (!res.ok) {
      showToast("Keep at least 1 active brand profile.");
      return;
    }
    renderBrandSwitcherUI();
    applyBrandToForm(res.activeBrand, { toast: false });
    showToast(tAgency("toastBrandDeleted") || "✓ Brand profile deleted");
  }

  function loadClientProfiles() {
    if (window.SC_PRO_MGR && typeof window.SC_PRO_MGR.getClients === "function") {
      const v1 = window.SC_PRO_MGR.getClients();
      if (v1.length > 0) return v1;
    }
    try {
      const raw = localStorage.getItem(CLIENT_PROFILES_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      if (Array.isArray(arr) && arr.length > 0 && window.SC_PRO_MGR && typeof window.SC_PRO_MGR.saveClient === "function") {
        arr.slice().reverse().forEach((old) => {
          window.SC_PRO_MGR.saveClient({ name: old.name || "", address: old.info || "" });
        });
        return window.SC_PRO_MGR.getClients();
      }
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function saveBusinessDefaults() {
    handleSaveActiveBrand();
    const payload = {
      fromName: valOf("fromName") || valOf("companyName") || valOf("landlordName"),
      fromInfo: valOf("fromInfo") || valOf("companyAddr"),
      upiQr: valOf("upiQr"),
      docNotes: valOf("docNotes"),
      currency: valOf("currency", "₹")
    };
    try { localStorage.setItem(BIZ_DEFAULTS_KEY, JSON.stringify(payload)); } catch (e) {}
  }

  function applyBusinessDefaults(silent = false) {
    if (window.SC_PRO_MGR && typeof window.SC_PRO_MGR.getActiveBrand === "function") {
      applyBrandToForm(window.SC_PRO_MGR.getActiveBrand(), { toast: !silent });
      return;
    }
    try {
      const raw = localStorage.getItem(BIZ_DEFAULTS_KEY);
      if (!raw) {
        if (!silent) showToast("No saved business defaults yet — click Save Brand first.");
        return;
      }
      const d = JSON.parse(raw);
      const setIf = (id, v) => { const el = document.getElementById(id); if (el && v) el.value = v; };
      setIf("fromName", d.fromName);
      setIf("companyName", d.fromName);
      setIf("fromInfo", d.fromInfo);
      setIf("companyAddr", d.fromInfo);
      setIf("upiQr", d.upiQr);
      setIf("docNotes", d.docNotes);
      setIf("currency", d.currency);
      renderDocument();
      if (!silent) showToast("✓ Loaded saved business defaults!");
    } catch (e) {}
  }

  let editingClientId = "";
  let clientSearchQuery = "";

  function applyClientToForm(p, opts) {
    if (!p) return;
    const setIf = (id, v) => { const el = document.getElementById(id); if (el && v !== undefined) el.value = v; };
    const rawAddr = p.address || p.info || "";
    const detailParts = [];
    if (p.company && p.company !== p.name && !rawAddr.includes(p.company)) detailParts.push(p.company);
    if (rawAddr) detailParts.push(rawAddr);
    if (p.taxId && !rawAddr.includes(p.taxId)) detailParts.push("Tax/GST: " + p.taxId);
    if (p.contact && !rawAddr.includes(p.contact)) detailParts.push(p.contact);
    const fullInfo = detailParts.join(" • ");

    setIf("toName", p.name || p.company || "");
    setIf("toInfo", opts && opts.forEdit ? rawAddr : fullInfo);
    setIf("tenantName", p.name || "");
    setIf("empName", p.name || "");
    setIf("empRole", fullInfo);
    setIf("scDirClientCompany", p.company || "");
    setIf("scDirClientTax", p.taxId || "");
    setIf("scDirClientContact", p.contact || "");
    renderDocument();
    if (!(opts && opts.silent)) {
      showToast(tAgency("toastClientApplied") || "✓ Client details auto-filled!");
    }
  }

  function setClientEditMode(clientObj) {
    editingClientId = clientObj && clientObj.id ? clientObj.id : "";
    const saveBtn = document.getElementById("scSaveClientProfileBtn");
    const cancelBtn = document.getElementById("scCancelClientEditBtn");
    if (saveBtn) {
      saveBtn.textContent = editingClientId
        ? (tAgency("btnUpdateClient") || "💾 Update Client")
        : (tAgency("btnAddClient") || "+ Save Client");
    }
    if (cancelBtn) cancelBtn.hidden = !editingClientId;
    if (clientObj) {
      applyClientToForm(clientObj, { forEdit: true, silent: true });
      showToast("✎ Editing client — update fields and click Update Client");
    }
  }

  function populateClientPickerSelects(list) {
    const placeholder = tAgency("selectClientPlaceholder") || "— Select Saved Client / Vendor —";
    ["scClientQuickSelect", "scInlineClientSelect"].forEach((selId) => {
      const sel = document.getElementById(selId);
      if (!sel) return;
      sel.textContent = "";
      const defOpt = document.createElement("option");
      defOpt.value = "";
      defOpt.textContent = placeholder;
      sel.appendChild(defOpt);
      list.forEach((p, idx) => {
        const opt = document.createElement("option");
        opt.value = p.id || String(idx);
        const parts = [p.name || p.company || "Client"];
        if (p.company && p.company !== p.name) parts.push(p.company);
        if (p.taxId) parts.push(p.taxId);
        opt.textContent = parts.join(" • ");
        sel.appendChild(opt);
      });
    });
  }

  function renderClientProfilesChips() {
    const wrap = document.getElementById("scClientProfilesList");
    const list = loadClientProfiles();
    populateClientPickerSelects(list);
    if (!wrap) return;

    const q = clientSearchQuery.trim().toLowerCase();
    const filtered = q
      ? list.filter((p) => {
          const hay = [p.name, p.company, p.address, p.info, p.taxId, p.contact].join(" ").toLowerCase();
          return hay.includes(q);
        })
      : list;

    wrap.textContent = "";
    if (!filtered.length) {
      const empty = document.createElement("span");
      empty.style.fontSize = "11.8px";
      empty.style.color = "#64748b";
      empty.textContent = list.length ? "No matching clients found." : "No saved clients/vendors yet.";
      wrap.appendChild(empty);
      return;
    }
    filtered.forEach((p, idx) => {
      const chip = document.createElement("span");
      chip.className = "saved-inv-chip";

      const loadBtn = document.createElement("button");
      loadBtn.type = "button";
      const displayLabel = p.company && p.name && p.company !== p.name
        ? (p.name + " • " + p.company)
        : (p.name || p.company || "Client");
      loadBtn.textContent = displayLabel;
      loadBtn.addEventListener("click", () => applyClientToForm(p));

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.setAttribute("aria-label", "Edit client");
      editBtn.title = "Edit client";
      editBtn.textContent = "✎";
      editBtn.addEventListener("click", () => setClientEditMode(p));

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.setAttribute("aria-label", "Delete client");
      delBtn.textContent = "×";
      delBtn.addEventListener("click", () => {
        if (editingClientId && p.id === editingClientId) setClientEditMode(null);
        if (window.SC_PRO_MGR && typeof window.SC_PRO_MGR.deleteClient === "function" && p.id) {
          window.SC_PRO_MGR.deleteClient(p.id);
        } else {
          const arr = loadClientProfiles();
          arr.splice(idx, 1);
          try { localStorage.setItem(CLIENT_PROFILES_KEY, JSON.stringify(arr)); } catch (e) {}
        }
        renderClientProfilesChips();
      });

      chip.appendChild(loadBtn);
      chip.appendChild(editBtn);
      chip.appendChild(delBtn);
      wrap.appendChild(chip);
    });
  }

  function saveCurrentClientProfile() {
    const name = (valOf("toName") || valOf("tenantName") || valOf("empName") || "").trim();
    const company = (valOf("scDirClientCompany") || "").trim();
    const rawAddr = (valOf("toInfo") || valOf("propertyAddr") || valOf("empRole") || "").trim();
    const taxId = (valOf("scDirClientTax") || "").trim();
    const contact = (valOf("scDirClientContact") || "").trim();
    const address = rawAddr.replace(/\s*•?\s*Tax\/GST:\s*[^•\n]+/gi, "").trim();
    if (!name && !company) {
      showToast("Enter a client or vendor name first.");
      return;
    }
    const existing = loadClientProfiles();
    const isEditing = Boolean(editingClientId);
    const commitSave = (replaceOldest) => {
      if (window.SC_PRO_MGR && typeof window.SC_PRO_MGR.saveClient === "function") {
        if (replaceOldest && !isEditing && existing.length > 0) {
          const oldest = existing[existing.length - 1];
          if (oldest && oldest.id) window.SC_PRO_MGR.deleteClient(oldest.id);
        }
        window.SC_PRO_MGR.saveClient({
          id: isEditing ? editingClientId : undefined,
          name: name || company,
          company,
          address,
          taxId,
          contact
        });
      } else {
        const next = existing.filter((x) => x.name !== name);
        if (replaceOldest) next.pop();
        next.unshift({ name: name || company, info: address, savedAt: new Date().toISOString() });
        try { localStorage.setItem(CLIENT_PROFILES_KEY, JSON.stringify(next)); } catch (e) {}
      }
      setClientEditMode(null);
      renderClientProfilesChips();
      showToast(isEditing
        ? (tAgency("toastClientUpdated") || "✓ Client details updated!")
        : (tAgency("toastClientSaved") || "✓ Client saved to directory!"));
    };

    if (!isAgencyUnlocked() && !isEditing && existing.length >= 3) {
      openProModal({
        targetTier: "agency",
        featureTitle: "Agency Client & Vendor Directory (Up to 200 Contacts)",
        featureDesc: isProUnlocked()
          ? "Upgrade to Agency / Team Pack ($12 / ₹800 diff) for up to 200 reusable clients/vendors with GST/Tax IDs & 1-click JSON team transfer."
          : "Store up to 200 reusable clients & vendors with GST/Tax IDs and 1-click auto-fill in Agency / Team Pack ($19 / ₹1,299 one-time).",
        freeFallbackLabel: "Replace Oldest (3-Contact Preview Limit)",
        onFreeFallback: () => commitSave(true),
        onUnlocked: () => commitSave(false)
      });
      return;
    }
    commitSave(false);
  }

  function exportRecordsJsonBackup() {
    const doExport = () => {
      const jsonStr = window.SC_PRO_MGR && typeof window.SC_PRO_MGR.exportWorkspaceJson === "function"
        ? window.SC_PRO_MGR.exportWorkspaceJson()
        : JSON.stringify({
            schema: "japikit.agency.workspace.v1",
            version: 1,
            exportedAt: new Date().toISOString(),
            brands: [],
            clients: loadClientProfiles()
          }, null, 2);
      const blob = new Blob([jsonStr], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `japikit-backup-${todayISO()}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 3000);
      showToast(tAgency("toastWsExported") || "✓ Agency Workspace (.json) exported!");
    };
    if (!isAgencyUnlocked()) {
      openProModal({
        targetTier: "agency",
        featureTitle: "1-Click Team Workspace Backup & Transfer (.json)",
        featureDesc: isProUnlocked()
          ? "Upgrade to Agency / Team Pack ($12 / ₹800 diff) to transfer all 15 brand profiles & client directories across team laptops."
          : "Export and import full Agency workspaces (.json) across your team with Agency / Team Pack ($19 / ₹1,299 one-time).",
        freeFallbackLabel: "Download Preview JSON Snapshot",
        onFreeFallback: doExport,
        onUnlocked: doExport
      });
      return;
    }
    doExport();
  }

  function setWsImportStatus(msg, isError) {
    const el = document.getElementById("scWsImportStatus");
    if (!el) return;
    el.textContent = msg || "";
    el.hidden = !msg;
    el.style.color = isError ? "#dc2626" : "#047857";
  }

  function importRecordsJsonBackup(file) {
    if (!file) return;
    const errMsg = tAgency("toastWsInvalid") || "Invalid or oversized workspace JSON file (.json only, max 5 MB).";
    const nameLower = String(file.name || "").toLowerCase();
    const mimeLower = String(file.type || "").toLowerCase();
    const isJsonType = nameLower.endsWith(".json") || mimeLower === "application/json" || mimeLower === "text/json";
    if (!isJsonType || file.size <= 0 || file.size > 5 * 1024 * 1024) {
      setWsImportStatus("⚠ " + errMsg, true);
      showToast(errMsg);
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => {
      setWsImportStatus("⚠ " + errMsg, true);
      showToast(errMsg);
    };
    reader.onload = () => {
      const text = typeof reader.result === "string" ? reader.result : "";
      if (window.SC_PRO_MGR && typeof window.SC_PRO_MGR.importWorkspaceJson === "function") {
        const res = window.SC_PRO_MGR.importWorkspaceJson(text);
        if (!res.ok) {
          setWsImportStatus("⚠ " + errMsg, true);
          showToast(errMsg);
          return;
        }
        renderBrandSwitcherUI();
        applyBrandToForm(window.SC_PRO_MGR.getActiveBrand(), { toast: false });
        renderClientProfilesChips();
        renderSavedInvoicesVault();
        const okMsg = (tAgency("toastWsImported") || "✓ Agency Workspace restored from JSON!") + ` (${res.brandCount} brands, ${res.clientCount} clients)`;
        setWsImportStatus(okMsg, false);
        showToast(okMsg);
        return;
      }
      setWsImportStatus("⚠ " + errMsg, true);
      showToast(errMsg);
    };
    reader.readAsText(file);
  }

  function syncBrandPanelUI() {
    const logoThumb = document.getElementById("scLogoThumb");
    const logoClear = document.getElementById("scLogoClearBtn");
    if (logoThumb) {
      logoThumb.src = brandLogoDataUrl || "";
      logoThumb.hidden = !brandLogoDataUrl;
    }
    if (logoClear) logoClear.hidden = !brandLogoDataUrl;

    const sigThumb = document.getElementById("scSigThumb");
    const sigClear = document.getElementById("scSigClearBtn");
    if (sigThumb) {
      sigThumb.src = brandStampDataUrl || "";
      sigThumb.hidden = !brandStampDataUrl;
    }
    if (sigClear) sigClear.hidden = !brandStampDataUrl;

    const customCol = document.getElementById("scBrandAccentInput");
    if (customCol) customCol.value = brandAccentColor;
    document.querySelectorAll(".pro-swatch-btn[data-accent]").forEach((b) => {
      b.classList.toggle("active", b.dataset.accent.toLowerCase() === brandAccentColor.toLowerCase());
    });
  }

  function syncAgencyLabelsI18n() {
    const setT = (id, key, fb) => {
      const el = document.getElementById(id);
      if (el) el.textContent = tAgency(key) || fb;
    };
    const setPh = (id, key, fb) => {
      const el = document.getElementById(id);
      if (el) el.placeholder = tAgency(key) || fb;
    };
    setT("scLblBrandSwitcher", "brandSwitcherLbl", "Active Brand Profile");
    setT("scNewBrandBtn", "btnNewBrand", "+ New Brand");
    setT("scSaveBrandBtn", "btnSaveBrand", "💾 Save Brand");
    setT("scDelBrandBtn", "btnDelBrand", "🗑 Delete");
    setPh("scBrandNameInput", "lblBrandName", "Brand / Company Name");
    setPh("scBrandDocPrefix", "lblDocPrefix", "Doc # Prefix (e.g. ACME-2026-)");
    setPh("scBrandTaxId", "lblBrandTaxId", "Brand Tax / GST ID");
    setPh("scBrandTermsPreset", "lblTermsPreset", "Default Payment / Tax Terms");
    setT("scClientDirTitle", "clientDirTitle", "Saved Client & Vendor Directory");
    setT("scSaveClientProfileBtn", editingClientId ? "btnUpdateClient" : "btnAddClient", editingClientId ? "💾 Update Client" : "+ Save Client");
    setPh("scClientSearchInput", "searchClientPlaceholder", "Search clients / vendors...");
    setPh("scDirClientCompany", "lblClientCompany", "Client Company");
    setPh("scDirClientTax", "lblClientTax", "Client Tax / GST ID");
    setPh("scDirClientContact", "lblClientContact", "Email / Phone");
    setT("scExportBackupBtn", "btnExportWs", "⬇ Export Workspace (.json)");
    setT("scImportBackupLbl", "btnImportWs", "⬆ Import Workspace (.json)");
    populateClientPickerSelects(loadClientProfiles());
  }

  function mountBusinessProPanel() {
    const form = document.getElementById("toolEditorForm");
    if (!form || document.getElementById("scBizProPanel")) return;

    const panel = document.createElement("div");
    panel.id = "scBizProPanel";
    panel.className = "pro-panel-box";
    panel.innerHTML = `
      <div class="pro-panel-head">
        <span class="pro-panel-title">
          <span class="pro-pill-badge" data-pro-pill>PRO</span>
          <span data-i18n="proBrandTitle">Pro Brand Kit, Signature &amp; Saved Profiles</span>
        </span>
        <span class="pro-panel-hint" data-i18n="proBrandHint">Preview live for free • Solo Pro ($7 / ₹499) &amp; Agency ($19 / ₹1,299)</span>
      </div>

      <div class="sc-agency-bar" id="scAgencyBrandBar">
        <div class="sc-agency-row">
          <span class="pro-pill-badge" data-pro-pill="agency">AGENCY</span>
          <strong id="scLblBrandSwitcher" style="font-size:12.2px; color:#0f172a;">Active Brand Profile</strong>
          <select id="scBrandSelect" aria-label="Active Brand Profile"></select>
        </div>
        <div class="sc-client-dir-inputs">
          <input type="text" id="scBrandNameInput" placeholder="Brand / Company Name" maxlength="120" />
          <input type="text" id="scBrandDocPrefix" placeholder="Doc # Prefix (e.g. ACME-2026-)" maxlength="32" />
          <input type="text" id="scBrandTaxId" placeholder="Brand Tax / GST ID" maxlength="80" />
        </div>
        <input type="text" id="scBrandTermsPreset" placeholder="Default Payment / Tax Terms Preset (auto-filled on brand switch)" maxlength="500" style="width:100%; padding:6px 9px; border:1px solid #cbd5e1; border-radius:8px; font-size:12.2px; background:#fff; color:#0f172a;" />
        <div class="sc-agency-row">
          <button type="button" class="t-mini-btn" id="scSaveBrandBtn">💾 Save Brand</button>
          <button type="button" class="t-mini-btn" id="scNewBrandBtn">+ New Brand</button>
          <button type="button" class="t-mini-btn" id="scDelBrandBtn">🗑 Delete</button>
          <button type="button" class="t-mini-btn" id="scLoadDefaultsBtn" data-i18n="proApplyDefaultsBtn">⚡ Apply Active Brand</button>
        </div>
      </div>

      <div class="t-row">
        <div class="t-field">
          <label data-i18n="proLogoLabel">Company Logo</label>
          <div class="pro-upload-row">
            <label class="pro-upload-label">
              <span>📷 Upload Logo</span>
              <input type="file" id="scLogoUploadInput" accept="image/*" />
            </label>
            <img id="scLogoThumb" class="pro-mini-thumb" alt="Logo preview" hidden />
            <button type="button" id="scLogoClearBtn" class="pro-clear-btn" hidden>&times; Clear</button>
          </div>
        </div>
        <div class="t-field">
          <label data-i18n="proSigLabel">Authorized Signature / Stamp</label>
          <div class="pro-upload-row">
            <label class="pro-upload-label">
              <span>✍️ Upload Sign / Stamp</span>
              <input type="file" id="scSigUploadInput" accept="image/*" />
            </label>
            <img id="scSigThumb" class="pro-mini-thumb" alt="Signature preview" hidden />
            <button type="button" id="scSigClearBtn" class="pro-clear-btn" hidden>&times; Clear</button>
          </div>
        </div>
      </div>

      <div class="t-field">
        <label data-i18n="proAccentLabel">Brand Accent Color</label>
        <div class="pro-swatch-row">
          <button type="button" class="pro-swatch-btn" data-accent="#0f172a" style="background:#0f172a;" title="Classic Navy (Free)" aria-label="Classic Navy"></button>
          <button type="button" class="pro-swatch-btn" data-accent="#0284c7" style="background:#0284c7;" title="JapiKit Sky Blue (Pro)" aria-label="Sky Blue"></button>
          <button type="button" class="pro-swatch-btn" data-accent="#059669" style="background:#059669;" title="Emerald Teal (Pro)" aria-label="Emerald"></button>
          <button type="button" class="pro-swatch-btn" data-accent="#4f46e5" style="background:#4f46e5;" title="Royal Indigo (Pro)" aria-label="Royal Indigo"></button>
          <button type="button" class="pro-swatch-btn" data-accent="#b45309" style="background:#b45309;" title="Warm Amber (Pro)" aria-label="Warm Amber"></button>
          <input type="color" id="scBrandAccentInput" value="${esc(brandAccentColor)}" aria-label="Custom Brand Accent Color" style="width:34px; height:28px; padding:1px; border:1px solid #cbd5e1; border-radius:8px; cursor:pointer;" />
        </div>
      </div>

      <div class="sc-client-dir-box">
        <div class="saved-vault-head">
          <strong id="scClientDirTitle" style="font-size:12px; color:#0f172a;">Saved Client &amp; Vendor Directory</strong>
          <div class="pro-btn-row">
            <button type="button" class="t-mini-btn" id="scSaveClientProfileBtn">+ Save Client</button>
            <button type="button" class="t-mini-btn" id="scCancelClientEditBtn" hidden>✕ Cancel</button>
            <button type="button" class="t-mini-btn" id="scExportBackupBtn">⬇ Export Workspace (.json)</button>
            <label class="t-mini-btn" style="cursor:pointer; display:inline-flex; align-items:center;">
              <span id="scImportBackupLbl">⬆ Import Workspace (.json)</span>
              <input type="file" id="scImportBackupInput" accept="application/json,.json" style="display:none;" />
            </label>
          </div>
        </div>
        <div id="scWsImportStatus" style="font-size:12px; font-weight:700;" hidden></div>
        ${HAS_RECIPIENT_DIRECTORY ? `
          <div class="sc-agency-row">
            <select id="scClientQuickSelect" aria-label="Select Saved Client or Vendor"></select>
            <input type="search" id="scClientSearchInput" placeholder="Search clients / vendors..." style="flex:1; min-width:140px; padding:7px 9px; border:1px solid #cbd5e1; border-radius:8px; font-size:12.2px; background:#fff; color:#0f172a;" />
          </div>
          <div class="sc-client-dir-inputs">
            <input type="text" id="scDirClientCompany" placeholder="Client Company" maxlength="140" />
            <input type="text" id="scDirClientTax" placeholder="Client Tax / GST ID" maxlength="80" />
            <input type="text" id="scDirClientContact" placeholder="Email / Phone" maxlength="120" />
          </div>
        ` : ""}
        <div class="saved-inv-chips" id="scClientProfilesList"></div>
      </div>
    `;
    form.appendChild(panel);

    // Also mount a 1-click "Select Saved Client/Vendor" picker right above the recipient field (#toName)
    if (HAS_RECIPIENT_DIRECTORY) {
      const toNameField = document.getElementById("toName")?.closest(".t-field");
      if (toNameField && !document.getElementById("scInlineClientSelect")) {
        const inlineWrap = document.createElement("div");
        inlineWrap.id = "scInlineClientPickerWrap";
        inlineWrap.style.marginBottom = "6px";
        const inlineSel = document.createElement("select");
        inlineSel.id = "scInlineClientSelect";
        inlineSel.setAttribute("aria-label", "Select Saved Client or Vendor");
        inlineSel.style.cssText = "width:100%; padding:7px 10px; border:1px solid rgba(22,51,0,0.2); border-radius:10px; background:#eef6e6; color:#163300; font-size:12px; font-weight:700;";
        inlineWrap.appendChild(inlineSel);
        toNameField.prepend(inlineWrap);
      }
    }

    const onSelectSavedClient = (e) => {
      const val = e.target.value;
      if (!val) return;
      const list = loadClientProfiles();
      const found = list.find((c, idx) => (c.id || String(idx)) === val);
      if (found) applyClientToForm(found);
      e.target.value = "";
    };
    document.getElementById("scClientQuickSelect")?.addEventListener("change", onSelectSavedClient);
    document.getElementById("scInlineClientSelect")?.addEventListener("change", onSelectSavedClient);
    document.getElementById("scClientSearchInput")?.addEventListener("input", (e) => {
      clientSearchQuery = e.target.value || "";
      renderClientProfilesChips();
    });
    document.getElementById("scCancelClientEditBtn")?.addEventListener("click", () => setClientEditMode(null));

    document.getElementById("scBrandSelect")?.addEventListener("change", (e) => {
      if (!window.SC_PRO_MGR || typeof window.SC_PRO_MGR.setActiveBrand !== "function") return;
      const switched = window.SC_PRO_MGR.setActiveBrand(e.target.value);
      if (switched) {
        renderBrandSwitcherUI();
        applyBrandToForm(switched, { toast: true });
      }
    });
    document.getElementById("scSaveBrandBtn")?.addEventListener("click", handleSaveActiveBrand);
    document.getElementById("scNewBrandBtn")?.addEventListener("click", handleCreateNewBrand);
    document.getElementById("scDelBrandBtn")?.addEventListener("click", handleDeleteActiveBrand);

    document.getElementById("scLogoUploadInput")?.addEventListener("change", async (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      try {
        brandLogoDataUrl = await readImageResizedDataUrl(f, 240, 140);
        try { localStorage.setItem(LOGO_KEY, brandLogoDataUrl); } catch {}
        if (window.SC_PRO_MGR && typeof window.SC_PRO_MGR.updateActiveBrandMedia === "function") {
          window.SC_PRO_MGR.updateActiveBrandMedia({ logo: brandLogoDataUrl });
        }
        syncBrandPanelUI();
        renderDocument();
        showToast("✓ Company logo added to live preview!");
      } catch {
        showToast("Could not load logo image.");
      }
      e.target.value = "";
    });

    document.getElementById("scLogoClearBtn")?.addEventListener("click", () => {
      brandLogoDataUrl = "";
      try { localStorage.removeItem(LOGO_KEY); } catch {}
      if (window.SC_PRO_MGR && typeof window.SC_PRO_MGR.updateActiveBrandMedia === "function") {
        window.SC_PRO_MGR.updateActiveBrandMedia({ logo: "" });
      }
      syncBrandPanelUI();
      renderDocument();
      showToast("Logo cleared");
    });

    document.getElementById("scSigUploadInput")?.addEventListener("change", async (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      try {
        brandStampDataUrl = await readImageResizedDataUrl(f, 280, 120);
        try { localStorage.setItem(STAMP_KEY, brandStampDataUrl); } catch {}
        if (window.SC_PRO_MGR && typeof window.SC_PRO_MGR.updateActiveBrandMedia === "function") {
          window.SC_PRO_MGR.updateActiveBrandMedia({ signature: brandStampDataUrl });
        }
        syncBrandPanelUI();
        renderDocument();
        showToast("✓ Signature / stamp added to live preview!");
      } catch {
        showToast("Could not load signature image.");
      }
      e.target.value = "";
    });

    document.getElementById("scSigClearBtn")?.addEventListener("click", () => {
      brandStampDataUrl = "";
      try { localStorage.removeItem(STAMP_KEY); } catch {}
      if (window.SC_PRO_MGR && typeof window.SC_PRO_MGR.updateActiveBrandMedia === "function") {
        window.SC_PRO_MGR.updateActiveBrandMedia({ signature: "" });
      }
      syncBrandPanelUI();
      renderDocument();
      showToast("Signature / stamp cleared");
    });

    panel.querySelectorAll(".pro-swatch-btn[data-accent]").forEach((btn) => {
      btn.addEventListener("click", () => {
        brandAccentColor = btn.dataset.accent;
        try { localStorage.setItem(ACCENT_KEY, brandAccentColor); } catch {}
        if (window.SC_PRO_MGR && typeof window.SC_PRO_MGR.updateActiveBrandMedia === "function") {
          window.SC_PRO_MGR.updateActiveBrandMedia({ accent: brandAccentColor });
        }
        syncBrandPanelUI();
        renderDocument();
      });
    });

    document.getElementById("scBrandAccentInput")?.addEventListener("input", (e) => {
      brandAccentColor = e.target.value;
      try { localStorage.setItem(ACCENT_KEY, brandAccentColor); } catch {}
      if (window.SC_PRO_MGR && typeof window.SC_PRO_MGR.updateActiveBrandMedia === "function") {
        window.SC_PRO_MGR.updateActiveBrandMedia({ accent: brandAccentColor });
      }
      syncBrandPanelUI();
      renderDocument();
    });

    document.getElementById("scLoadDefaultsBtn")?.addEventListener("click", () => applyBusinessDefaults(false));
    document.getElementById("scSaveClientProfileBtn")?.addEventListener("click", saveCurrentClientProfile);
    document.getElementById("scExportBackupBtn")?.addEventListener("click", exportRecordsJsonBackup);
    document.getElementById("scImportBackupInput")?.addEventListener("change", (e) => {
      importRecordsJsonBackup(e.target.files?.[0]);
      e.target.value = "";
    });

    renderBrandSwitcherUI();
    syncAgencyLabelsI18n();
    syncBrandPanelUI();
    renderClientProfilesChips();
  }

  // ==================== DYNAMIC LINE ITEMS ====================
  let lineItems = [];

  function getDefaultLineItems() {
    if (TOOL_ID === "invoice-generator") {
      return [
        { desc: "Website UI Design & Prototype", qty: 1, rate: 18000 },
        { desc: "Responsive Frontend Development", qty: 1, rate: 14000 }
      ];
    }
    if (TOOL_ID === "proforma-invoice-generator") {
      return [
        { desc: "Custom Packaging Boxes (Matte Finish)", qty: 500, rate: 32 },
        { desc: "Foil Stamping Setup & Proofing", qty: 1, rate: 3500 }
      ];
    }
    if (TOOL_ID === "quotation-generator") {
      return [
        { desc: "Brand Identity & Logo System", qty: 1, rate: 12000 },
        { desc: "10 Social Media Launch Templates", qty: 1, rate: 6000 }
      ];
    }
    if (TOOL_ID === "estimate-generator") {
      return [
        { cat: "Labor", desc: "Interior Wall Prep & 2-Coat Painting", qty: 1, rate: 15000 },
        { cat: "Material", desc: "Premium Low-VOC Emulsion Paint (20L)", qty: 2, rate: 4200 },
        { cat: "Service", desc: "Floor Masking & Post-Job Cleanup", qty: 1, rate: 2000 }
      ];
    }
    if (TOOL_ID === "purchase-order-generator") {
      return [
        { sku: "SKU-104", desc: "Ergonomic Mesh Office Chair", qty: 5, rate: 6500 },
        { sku: "SKU-209", desc: "Dual-Monitor Desk Mount Arm", qty: 5, rate: 2200 }
      ];
    }
    if (TOOL_ID === "delivery-challan-generator") {
      return [
        { desc: "27-inch 4K Studio Display Monitor", qty: 3, unit: "pcs", remarks: "Sealed factory box" },
        { desc: "USB-C Thunderbolt Cables (2m)", qty: 6, unit: "pcs", remarks: "Tested OK" }
      ];
    }
    return [];
  }

  function renderLineItemsEditor() {
    const wrap = document.getElementById("lineItemsContainer");
    if (!wrap) return;
    wrap.innerHTML = "";

    lineItems.forEach((item, idx) => {
      const row = document.createElement("div");
      if (TOOL_ID === "estimate-generator") {
        row.className = "line-item-row cols-4";
        row.innerHTML = `
          <select data-idx="${idx}" data-field="cat" aria-label="Category">
            <option value="Labor" ${item.cat === "Labor" ? "selected" : ""}>Labor</option>
            <option value="Material" ${item.cat === "Material" ? "selected" : ""}>Material</option>
            <option value="Service" ${item.cat === "Service" ? "selected" : ""}>Service</option>
          </select>
          <input type="text" data-idx="${idx}" data-field="desc" value="${esc(item.desc)}" placeholder="Description" />
          <input type="number" data-idx="${idx}" data-field="qty" value="${esc(item.qty)}" min="0" step="any" placeholder="Qty" />
          <input type="number" data-idx="${idx}" data-field="rate" value="${esc(item.rate)}" min="0" step="any" placeholder="Rate" />
          <button type="button" class="line-item-del" data-del="${idx}" aria-label="Remove row">&times;</button>
        `;
      } else if (TOOL_ID === "purchase-order-generator") {
        row.className = "line-item-row cols-4";
        row.innerHTML = `
          <input type="text" data-idx="${idx}" data-field="sku" value="${esc(item.sku || "")}" placeholder="SKU" />
          <input type="text" data-idx="${idx}" data-field="desc" value="${esc(item.desc)}" placeholder="Item description" />
          <input type="number" data-idx="${idx}" data-field="qty" value="${esc(item.qty)}" min="0" step="any" placeholder="Qty" />
          <input type="number" data-idx="${idx}" data-field="rate" value="${esc(item.rate)}" min="0" step="any" placeholder="Unit Price" />
          <button type="button" class="line-item-del" data-del="${idx}" aria-label="Remove row">&times;</button>
        `;
      } else if (TOOL_ID === "delivery-challan-generator") {
        row.className = "line-item-row cols-challan";
        row.innerHTML = `
          <input type="text" data-idx="${idx}" data-field="desc" value="${esc(item.desc)}" placeholder="Goods description" />
          <input type="number" data-idx="${idx}" data-field="qty" value="${esc(item.qty)}" min="0" step="any" placeholder="Qty" />
          <input type="text" data-idx="${idx}" data-field="unit" value="${esc(item.unit || "pcs")}" placeholder="Unit" />
          <input type="text" data-idx="${idx}" data-field="remarks" value="${esc(item.remarks || "")}" placeholder="Remarks" />
          <button type="button" class="line-item-del" data-del="${idx}" aria-label="Remove row">&times;</button>
        `;
      } else {
        row.className = "line-item-row cols-3";
        row.innerHTML = `
          <input type="text" data-idx="${idx}" data-field="desc" value="${esc(item.desc)}" placeholder="Item or service description" />
          <input type="number" data-idx="${idx}" data-field="qty" value="${esc(item.qty)}" min="0" step="any" placeholder="Qty" />
          <input type="number" data-idx="${idx}" data-field="rate" value="${esc(item.rate)}" min="0" step="any" placeholder="Unit Price" />
          <button type="button" class="line-item-del" data-del="${idx}" aria-label="Remove row">&times;</button>
        `;
      }
      wrap.appendChild(row);
    });

    wrap.querySelectorAll("input, select").forEach((el) => {
      el.addEventListener("input", () => {
        const i = Number(el.dataset.idx);
        const f = el.dataset.field;
        if (lineItems[i]) {
          lineItems[i][f] = el.type === "number" ? num(el.value) : el.value;
          renderDocument();
        }
      });
    });

    wrap.querySelectorAll(".line-item-del").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (lineItems.length <= 1) return;
        lineItems.splice(Number(btn.dataset.del), 1);
        renderLineItemsEditor();
        renderDocument();
      });
    });
  }

  // ==================== AUTO-QR HELPER ====================
  function buildQrImgUrl(rawVal, amount, payeeName) {
    const clean = (rawVal || "").trim();
    if (!clean) return "";
    let payload = clean;
    if (/^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+$/.test(clean) && !clean.startsWith("http")) {
      const pn = encodeURIComponent((payeeName || "JapiKit").trim());
      const am = num(amount) > 0 ? `&am=${encodeURIComponent(num(amount).toFixed(2))}` : "";
      payload = `upi://pay?pa=${encodeURIComponent(clean)}&pn=${pn}${am}&cu=INR`;
    }
    return `https://api.qrserver.com/v1/create-qr-code/?size=160x160&margin=4&data=${encodeURIComponent(payload)}`;
  }

  // ==================== INVOICE LOCALSTORAGE VAULT & AUTO-INCREMENT ====================
  function getNextInvoiceNumber(increment = false) {
    let seq = 1001;
    try {
      const saved = parseInt(localStorage.getItem(INV_SEQ_KEY) || "1001", 10);
      if (Number.isFinite(saved) && saved >= 1) seq = saved;
      if (increment) {
        seq += 1;
        localStorage.setItem(INV_SEQ_KEY, String(seq));
      }
    } catch (e) {}
    const activeBrand = window.SC_PRO_MGR && typeof window.SC_PRO_MGR.getActiveBrand === "function"
      ? window.SC_PRO_MGR.getActiveBrand()
      : null;
    if (activeBrand && activeBrand.docPrefix) {
      return formatDocNoWithPrefix(activeBrand.docPrefix, String(seq));
    }
    return `INV-${new Date().getFullYear()}-${seq}`;
  }

  function loadSavedInvoices() {
    try {
      const raw = localStorage.getItem(INV_SAVED_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function renderSavedInvoicesVault() {
    const container = document.getElementById("savedInvoicesChips");
    if (!container) return;
    const saved = loadSavedInvoices();
    container.textContent = "";
    if (!saved.length) {
      const empty = document.createElement("span");
      empty.style.fontSize = "12px";
      empty.style.color = "#64748b";
      empty.textContent = "No saved invoices yet.";
      container.appendChild(empty);
      return;
    }
    saved.forEach((inv, idx) => {
      const chip = document.createElement("span");
      chip.className = "saved-inv-chip";
      const loadBtn = document.createElement("button");
      loadBtn.type = "button";
      loadBtn.textContent = (inv.docNo || "INV") + " • " + (inv.toName || "Client");
      loadBtn.addEventListener("click", () => {
        const list = loadSavedInvoices();
        const cur = list[idx];
        if (!cur) return;
        const fields = ["docNo", "docDate", "dueDate", "currency", "fromName", "fromInfo", "toName", "toInfo", "taxPct", "discountPct", "upiQr", "docNotes"];
        fields.forEach((fid) => {
          const el = document.getElementById(fid);
          if (el && cur[fid] !== undefined) el.value = cur[fid];
        });
        if (Array.isArray(cur.items) && cur.items.length) {
          lineItems = cur.items.map((r) => ({ ...r }));
          renderLineItemsEditor();
        }
        renderDocument();
        showToast("✓ Loaded " + (cur.docNo || "Invoice"));
      });
      const rmBtn = document.createElement("button");
      rmBtn.type = "button";
      rmBtn.setAttribute("aria-label", "Delete");
      rmBtn.textContent = "×";
      rmBtn.addEventListener("click", () => {
        const list = loadSavedInvoices();
        list.splice(idx, 1);
        try { localStorage.setItem(INV_SAVED_KEY, JSON.stringify(list)); } catch (e) {}
        renderSavedInvoicesVault();
      });
      chip.appendChild(loadBtn);
      chip.appendChild(rmBtn);
      container.appendChild(chip);
    });
  }

  function saveCurrentInvoice() {
    const payload = {
      docNo: valOf("docNo"),
      docDate: valOf("docDate"),
      dueDate: valOf("dueDate"),
      currency: valOf("currency", "₹"),
      fromName: valOf("fromName"),
      fromInfo: valOf("fromInfo"),
      toName: valOf("toName"),
      toInfo: valOf("toInfo"),
      taxPct: valOf("taxPct", "18"),
      discountPct: valOf("discountPct", "0"),
      upiQr: valOf("upiQr"),
      docNotes: valOf("docNotes"),
      items: lineItems.map((r) => ({ ...r }))
    };
    const list = loadSavedInvoices().filter((i) => i.docNo !== payload.docNo);
    list.unshift(payload);
    const cap = isProUnlocked() ? 200 : 12;
    try {
      localStorage.setItem(INV_SAVED_KEY, JSON.stringify(list.slice(0, cap)));
    } catch (e) {}
    renderSavedInvoicesVault();
    showToast(`✓ Saved ${payload.docNo} in browser`);
  }

  // ==================== QUOTE -> INVOICE 1-CLICK TRANSFER ====================
  function convertQuoteToInvoice() {
    const payload = {
      fromName: valOf("fromName"),
      fromInfo: valOf("fromInfo"),
      toName: valOf("toName"),
      toInfo: valOf("toInfo"),
      currency: valOf("currency", "₹"),
      taxPct: valOf("taxPct", "18"),
      discountPct: valOf("discountPct", "0"),
      docNotes: valOf("docNotes"),
      items: lineItems.map((r) => ({ desc: r.desc, qty: r.qty, rate: r.rate }))
    };
    try {
      localStorage.setItem(QUOTE_TRANSFER_KEY, JSON.stringify(payload));
    } catch (e) {}
    window.location.href = "/invoice-generator/?from=quote";
  }

  function maybeImportFromQuote() {
    if (TOOL_ID !== "invoice-generator") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("from") !== "quote") return;
    try {
      const raw = localStorage.getItem(QUOTE_TRANSFER_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      ["fromName", "fromInfo", "toName", "toInfo", "currency", "taxPct", "discountPct", "docNotes"].forEach((id) => {
        const el = document.getElementById(id);
        if (el && data[id] !== undefined) el.value = data[id];
      });
      if (Array.isArray(data.items) && data.items.length) {
        lineItems = data.items.map((r) => ({ desc: r.desc || "", qty: num(r.qty), rate: num(r.rate) }));
      }
      showToast("✓ Imported Quotation directly into Invoice Generator");
    } catch (e) {}
  }

  // ==================== DOCUMENT RENDERING & PLAIN TEXT BUILDER ====================
  let lastPlainText = "";

  function renderDocument() {
    const card = document.getElementById("toolPreviewCard");
    if (!card) return;
    const d = tDict();
    const L = d.lbl;
    const cur = valOf("currency", "₹");
    const docHeading = d.docHeaders[TOOL_ID] || "DOCUMENT";
    const pro = isProUnlocked();
    const allowProVisuals = !forceFreeRenderOnce;
    const useAccent = allowProVisuals && brandAccentColor && brandAccentColor.toLowerCase() !== DEFAULT_ACCENT;
    card.classList.toggle("has-custom-accent", Boolean(useAccent));
    if (useAccent) {
      card.style.setProperty("--doc-accent", brandAccentColor);
      card.style.setProperty("--doc-accent-2", darkenHex(brandAccentColor, 0.25));
    } else {
      card.style.removeProperty("--doc-accent");
      card.style.removeProperty("--doc-accent-2");
    }

    const logoHtml = allowProVisuals && brandLogoDataUrl
      ? `<img src="${brandLogoDataUrl}" alt="Company Logo" class="doc-header-logo" />`
      : "";
    const sigImgHtml = allowProVisuals && brandStampDataUrl
      ? `<img src="${brandStampDataUrl}" alt="Authorized Signature" class="doc-sig-img" />`
      : "";
    const wmHtml = ` <span class="doc-wm-text">• Created with JapiKit (japikit.com)</span>`;

    // ---- 1, 2, 3, 5, 6: Itemized Billing Documents ----
    if (["invoice-generator", "proforma-invoice-generator", "quotation-generator", "estimate-generator", "purchase-order-generator"].includes(TOOL_ID)) {
      const round2 = (v) => Math.round(((Number(v) || 0) + Number.EPSILON) * 100) / 100;
      const subtotal = round2(lineItems.reduce((s, r) => s + nonNeg(r.qty) * nonNeg(r.rate), 0));
      const discPct = clamp(valOf("discountPct", "0"), 0, 100);
      const taxPct = clamp(valOf("taxPct", "0"), 0, 100);
      const shipping = round2(nonNeg(valOf("shippingAmt", "0")));
      const contPct = clamp(valOf("contingencyPct", "0"), 0, 100);

      const discAmt = round2(subtotal * (discPct / 100));
      const afterDisc = round2(Math.max(0, subtotal - discAmt));
      const contAmt = round2(afterDisc * (contPct / 100));
      const taxable = round2(afterDisc + contAmt);
      const taxAmt = round2(taxable * (taxPct / 100));
      const grandTotal = round2(taxable + taxAmt + shipping);

      const fromName = valOf("fromName", "Studio North");
      const fromInfo = valOf("fromInfo", "");
      const toName = valOf("toName", "Acme Client");
      const toInfo = valOf("toInfo", "");
      const docNo = valOf("docNo", "DOC-101");
      const docDate = valOf("docDate", todayISO());
      const secondDate = valOf("dueDate", todayISO(14));
      const notes = valOf("docNotes", "");
      const scopeNotes = valOf("scopeNotes", "");
      const deliverTo = valOf("deliveryAddress", "");
      const timelineVal = valOf("estTimeline", "");
      const projectTitle = valOf("projectTitle", "");
      const upiVal = valOf("upiQr", "");
      const qrSrc = TOOL_ID === "invoice-generator" ? buildQrImgUrl(upiVal, grandTotal, fromName) : "";

      const leftPartyLabel = TOOL_ID === "proforma-invoice-generator" ? L.seller : (TOOL_ID === "purchase-order-generator" ? L.buyer : L.from);
      const rightPartyLabel = TOOL_ID === "proforma-invoice-generator" ? L.buyer : (TOOL_ID === "purchase-order-generator" ? L.vendor : L.to);
      const secondDateLabel =
        TOOL_ID === "proforma-invoice-generator" || TOOL_ID === "quotation-generator"
          ? L.validUntil
          : (TOOL_ID === "purchase-order-generator" ? L.deliveryDate : L.dueDate);

      let headCols = `<th>${esc(L.item)}</th><th class="num">${esc(L.qty)}</th><th class="num">${esc(L.rate)}</th><th class="num">${esc(L.amount)}</th>`;
      if (TOOL_ID === "estimate-generator") {
        headCols = `<th>${esc(L.category)}</th><th>${esc(L.item)}</th><th class="num">${esc(L.qty)}</th><th class="num">${esc(L.rate)}</th><th class="num">${esc(L.amount)}</th>`;
      } else if (TOOL_ID === "purchase-order-generator") {
        headCols = `<th>${esc(L.sku)}</th><th>${esc(L.item)}</th><th class="num">${esc(L.qty)}</th><th class="num">${esc(L.rate)}</th><th class="num">${esc(L.amount)}</th>`;
      }

      const rowsHtml = lineItems.map((r) => {
        const lineTot = nonNeg(r.qty) * nonNeg(r.rate);
        if (TOOL_ID === "estimate-generator") {
          return `<tr><td><strong>${esc(r.cat || "Labor")}</strong></td><td>${esc(r.desc)}</td><td class="num">${esc(r.qty)}</td><td class="num">${esc(fmtMoney(r.rate, cur))}</td><td class="num"><strong>${esc(fmtMoney(lineTot, cur))}</strong></td></tr>`;
        }
        if (TOOL_ID === "purchase-order-generator") {
          return `<tr><td>${esc(r.sku || "-")}</td><td>${esc(r.desc)}</td><td class="num">${esc(r.qty)}</td><td class="num">${esc(fmtMoney(r.rate, cur))}</td><td class="num"><strong>${esc(fmtMoney(lineTot, cur))}</strong></td></tr>`;
        }
        return `<tr><td>${esc(r.desc)}</td><td class="num">${esc(r.qty)}</td><td class="num">${esc(fmtMoney(r.rate, cur))}</td><td class="num"><strong>${esc(fmtMoney(lineTot, cur))}</strong></td></tr>`;
      }).join("");

      const signBlock = (TOOL_ID === "purchase-order-generator" || Boolean(sigImgHtml))
        ? `<div class="doc-sign-row"><div class="doc-sign-col">${sigImgHtml}<div style="font-size:13px; font-weight:700; color:#0f172a;">${esc(valOf("authSignName", fromName))}</div><div class="doc-sign-line">${esc(L.authSign)}</div></div></div>`
        : "";

      card.innerHTML = `
        <div class="doc-card-header">
          <div class="doc-header-brand-wrap">
            ${logoHtml}
            <div>
              <div class="doc-type-kicker">${esc(docHeading)}</div>
              <div class="doc-brand-name">${esc(fromName)}</div>
              ${projectTitle ? `<div class="doc-brand-sub">${esc(projectTitle)}</div>` : ""}
            </div>
          </div>
          <div class="doc-meta-box">
            <div>${esc(L.no)}: <strong>${esc(docNo)}</strong></div>
            <div>${esc(L.date)}: <strong>${esc(docDate)}</strong></div>
            ${secondDate ? `<div>${esc(secondDateLabel)}: <strong>${esc(secondDate)}</strong></div>` : ""}
            ${timelineVal ? `<div>${esc(L.timeline)}: <strong>${esc(timelineVal)}</strong></div>` : ""}
          </div>
        </div>
        <div class="doc-card-body">
          <div class="doc-parties-grid">
            <div>
              <div class="doc-party-label">${esc(leftPartyLabel)}</div>
              <div class="doc-party-name">${esc(fromName)}</div>
              <div class="doc-party-info">${esc(fromInfo)}</div>
            </div>
            <div>
              <div class="doc-party-label">${esc(rightPartyLabel)}</div>
              <div class="doc-party-name">${esc(toName)}</div>
              <div class="doc-party-info">${esc(toInfo)}</div>
              ${deliverTo ? `<div class="doc-party-label" style="margin-top:8px;">${esc(L.deliverTo)}</div><div class="doc-party-info">${esc(deliverTo)}</div>` : ""}
            </div>
          </div>

          ${scopeNotes ? `<div class="doc-notes-box" style="margin-top:0; margin-bottom:14px;"><strong>${esc(L.scopeNotes)}</strong>${esc(scopeNotes)}</div>` : ""}

          <table class="doc-table">
            <thead><tr>${headCols}</tr></thead>
            <tbody>${rowsHtml}</tbody>
          </table>

          <div class="doc-totals-wrap">
            <div class="doc-qr-box ${qrSrc ? "visible" : ""}">
              ${qrSrc ? `<img src="${qrSrc}" alt="Payment QR" crossorigin="anonymous" />` : ""}
              <div class="doc-qr-meta">
                <strong>${esc(L.scanToPay)}</strong>
                <span>${esc(upiVal)}</span>
              </div>
            </div>
            <div class="doc-totals-table">
              <div class="doc-total-row"><span>${esc(L.subtotal)}</span><span>${esc(fmtMoney(subtotal, cur))}</span></div>
              ${discPct > 0 ? `<div class="doc-total-row"><span>${esc(L.discount)} (${discPct}%)</span><span>-${esc(fmtMoney(discAmt, cur))}</span></div>` : ""}
              ${contPct > 0 ? `<div class="doc-total-row"><span>${esc(L.contingency)} (${contPct}%)</span><span>${esc(fmtMoney(contAmt, cur))}</span></div>` : ""}
              ${taxPct > 0 ? `<div class="doc-total-row"><span>${esc(L.tax)} (${taxPct}%)</span><span>${esc(fmtMoney(taxAmt, cur))}</span></div>` : ""}
              ${shipping > 0 ? `<div class="doc-total-row"><span>${esc(L.shipping)}</span><span>${esc(fmtMoney(shipping, cur))}</span></div>` : ""}
              <div class="doc-total-row grand"><span>${esc(TOOL_ID === "estimate-generator" ? L.estTotal : L.grandTotal)}</span><span>${esc(fmtMoney(grandTotal, cur))}</span></div>
            </div>
          </div>

          ${notes ? `<div class="doc-notes-box"><strong>${esc(L.notes)}</strong>${esc(notes)}</div>` : ""}
          ${signBlock}
        </div>
        <div class="doc-card-footer">
          <span>${esc(L.footerNote)}</span>
          ${wmHtml}
        </div>
      `;

      const linesText = lineItems.map((r) => `- ${r.desc} (${r.qty} × ${fmtMoney(r.rate, cur)}) = ${fmtMoney(num(r.qty) * num(r.rate), cur)}`).join("\n");
      lastPlainText = `*${docHeading} — ${docNo}*\n${leftPartyLabel}: ${fromName}\n${rightPartyLabel}: ${toName}\n${L.date}: ${docDate}\n\n${linesText}\n\n${L.subtotal}: ${fmtMoney(subtotal, cur)}${taxPct > 0 ? `\n${L.tax} (${taxPct}%): ${fmtMoney(taxAmt, cur)}` : ""}\n*${L.grandTotal}: ${fmtMoney(grandTotal, cur)}*${upiVal ? `\nUPI / Pay: ${upiVal}` : ""}${!isProUnlocked() ? "\n\nCreated with JapiKit (japikit.com)" : ""}`;
      syncWhatsAppHref();
      return;
    }

    // ---- 4. Payment Receipt Generator ----
    if (TOOL_ID === "payment-receipt-generator") {
      const total = nonNeg(valOf("totalAmount", "5000"));
      const paid = nonNeg(valOf("paidAmount", "5000"));
      const bal = Math.max(0, total - paid);
      const isFull = bal === 0 && paid > 0;
      const fromName = valOf("fromName", "Bright Minds Academy");
      const toName = valOf("toName", "Aarav Sharma");
      const purpose = valOf("purposeText", "Monthly Tuition Fee — December 2026");
      const docNo = valOf("docNo", "REC-2026-108");
      const docDate = valOf("docDate", todayISO());
      const payMode = valOf("paymentMode", "UPI");
      const refId = valOf("refId", "");
      const notes = valOf("docNotes", "");

      card.innerHTML = `
        <div class="doc-card-header">
          <div class="doc-header-brand-wrap">
            ${logoHtml}
            <div>
              <div class="doc-type-kicker">${esc(docHeading)}</div>
              <div class="doc-brand-name">${esc(fromName)}</div>
              <div class="doc-brand-sub">${esc(purpose)}</div>
            </div>
          </div>
          <div class="doc-meta-box">
            <div>${esc(L.no)}: <strong>${esc(docNo)}</strong></div>
            <div>${esc(L.date)}: <strong>${esc(docDate)}</strong></div>
            <span class="doc-status-pill ${isFull ? "" : "partial"}">${esc(isFull ? L.paidInFull : L.partialPaid)}</span>
          </div>
        </div>
        <div class="doc-card-body">
          <div class="doc-parties-grid">
            <div>
              <div class="doc-party-label">${esc(L.receivedFrom)}</div>
              <div class="doc-party-name">${esc(toName)}</div>
              <div class="doc-party-info">${esc(valOf("toInfo", ""))}</div>
            </div>
            <div>
              <div class="doc-party-label">${esc(L.payMode)}</div>
              <div class="doc-party-name">${esc(payMode)}</div>
              ${refId ? `<div class="doc-party-info">${esc(L.refId)}: ${esc(refId)}</div>` : ""}
            </div>
          </div>

          <div class="doc-summary-highlight">
            <div class="doc-kpi-box"><div class="doc-kpi-label">${esc(L.total)}</div><div class="doc-kpi-val">${esc(fmtMoney(total, cur))}</div></div>
            <div class="doc-kpi-box net"><div class="doc-kpi-label">${esc(L.paidNow)}</div><div class="doc-kpi-val">${esc(fmtMoney(paid, cur))}</div></div>
            <div class="doc-kpi-box"><div class="doc-kpi-label">${esc(L.balanceDue)}</div><div class="doc-kpi-val">${esc(fmtMoney(bal, cur))}</div></div>
          </div>

          ${notes ? `<div class="doc-notes-box"><strong>${esc(L.notes)}</strong>${esc(notes)}</div>` : ""}

          <div class="doc-sign-row">
            <div class="doc-sign-col">
              ${sigImgHtml}
              <div style="font-size:13px; font-weight:700;">${esc(fromName)}</div>
              <div class="doc-sign-line">${esc(L.authSign)}</div>
            </div>
          </div>
        </div>
        <div class="doc-card-footer"><span>${esc(L.footerNote)}</span>${wmHtml}</div>
      `;

      lastPlainText = `*${docHeading} — ${docNo}*\n${L.issuedBy}: ${fromName}\n${L.receivedFrom}: ${toName}\nFor: ${purpose}\n${L.paidNow}: ${fmtMoney(paid, cur)} (${payMode})\n${L.balanceDue}: ${fmtMoney(bal, cur)}${refId ? `\n${L.refId}: ${refId}` : ""}\nStatus: ${isFull ? L.paidInFull : L.partialPaid}${!isProUnlocked() ? "\n\nCreated with JapiKit (japikit.com)" : ""}`;
      syncWhatsAppHref();
      return;
    }

    // ---- 7. Delivery Challan Generator ----
    if (TOOL_ID === "delivery-challan-generator") {
      const fromName = valOf("fromName", "Apex Warehouse");
      const fromInfo = valOf("fromInfo", "");
      const toName = valOf("toName", "Metro Retail Store");
      const toInfo = valOf("toInfo", "");
      const docNo = valOf("docNo", "DC-2026-412");
      const docDate = valOf("docDate", todayISO());
      const vehicle = valOf("vehicleInfo", "");
      const notes = valOf("docNotes", "");
      const totalUnits = lineItems.reduce((s, r) => s + nonNeg(r.qty), 0);

      const rowsHtml = lineItems.map((r) => `
        <tr>
          <td><strong>${esc(r.desc)}</strong></td>
          <td class="num">${esc(r.qty)}</td>
          <td>${esc(r.unit || "pcs")}</td>
          <td>${esc(r.remarks || "-")}</td>
        </tr>
      `).join("");

      card.innerHTML = `
        <div class="doc-card-header">
          <div class="doc-header-brand-wrap">
            ${logoHtml}
            <div>
              <div class="doc-type-kicker">${esc(docHeading)}</div>
              <div class="doc-brand-name">${esc(fromName)}</div>
              ${vehicle ? `<div class="doc-brand-sub">${esc(L.vehicle)}: ${esc(vehicle)}</div>` : ""}
            </div>
          </div>
          <div class="doc-meta-box">
            <div>${esc(L.no)}: <strong>${esc(docNo)}</strong></div>
            <div>${esc(L.date)}: <strong>${esc(docDate)}</strong></div>
            <div>${esc(L.totalQty)}: <strong>${esc(totalUnits)}</strong></div>
          </div>
        </div>
        <div class="doc-card-body">
          <div class="doc-parties-grid">
            <div>
              <div class="doc-party-label">${esc(L.consignor)}</div>
              <div class="doc-party-name">${esc(fromName)}</div>
              <div class="doc-party-info">${esc(fromInfo)}</div>
            </div>
            <div>
              <div class="doc-party-label">${esc(L.consignee)}</div>
              <div class="doc-party-name">${esc(toName)}</div>
              <div class="doc-party-info">${esc(toInfo)}</div>
            </div>
          </div>

          <table class="doc-table">
            <thead><tr><th>${esc(L.item)}</th><th class="num">${esc(L.qty)}</th><th>${esc(L.unit)}</th><th>${esc(L.remarks)}</th></tr></thead>
            <tbody>${rowsHtml}</tbody>
          </table>

          ${notes ? `<div class="doc-notes-box"><strong>${esc(L.notes)}</strong>${esc(notes)}</div>` : ""}

          <div class="doc-sign-row">
            <div class="doc-sign-col">${sigImgHtml}<div class="doc-sign-line">${esc(L.authSign)}</div></div>
            <div class="doc-sign-col"><div class="doc-sign-line">${esc(L.receiverSign)}</div></div>
          </div>
        </div>
        <div class="doc-card-footer"><span>${esc(L.footerNote)}</span>${wmHtml}</div>
      `;

      const goodsText = lineItems.map((r) => `- ${r.desc}: ${r.qty} ${r.unit || "pcs"}${r.remarks ? ` (${r.remarks})` : ""}`).join("\n");
      lastPlainText = `*${docHeading} — ${docNo}*\n${L.consignor}: ${fromName}\n${L.consignee}: ${toName}\n${L.date}: ${docDate}${vehicle ? `\n${L.vehicle}: ${vehicle}` : ""}\n\n${goodsText}\n\n${L.totalQty}: ${totalUnits}${!isProUnlocked() ? "\n\nCreated with JapiKit (japikit.com)" : ""}`;
      syncWhatsAppHref();
      return;
    }

    // ---- 8. Salary Slip Generator ----
    if (TOOL_ID === "salary-slip-generator") {
      const company = valOf("companyName", "Northstar Tech Pvt. Ltd.");
      const companyAddr = valOf("companyAddr", "Bengaluru, India");
      const payMonth = valOf("payMonth", "December 2026");
      const empName = valOf("empName", "Priya Nair");
      const empId = valOf("empId", "EMP-2048");
      const empRole = valOf("empRole", "Senior Product Designer");
      const basic = nonNeg(valOf("earnBasic", "45000"));
      const hra = nonNeg(valOf("earnHra", "18000"));
      const allow = nonNeg(valOf("earnAllow", "12000"));
      const pf = nonNeg(valOf("dedPf", "3600"));
      const pt = nonNeg(valOf("dedPt", "200"));
      const tds = nonNeg(valOf("dedTds", "4200"));
      const otherDed = nonNeg(valOf("dedOther", "0"));

      const gross = basic + hra + allow;
      const totDed = pf + pt + tds + otherDed;
      const net = Math.max(0, gross - totDed);

      card.innerHTML = `
        <div class="doc-card-header">
          <div class="doc-header-brand-wrap">
            ${logoHtml}
            <div>
              <div class="doc-type-kicker">${esc(docHeading)}</div>
              <div class="doc-brand-name">${esc(company)}</div>
              <div class="doc-brand-sub">${esc(companyAddr)}</div>
            </div>
          </div>
          <div class="doc-meta-box">
            <div>${esc(L.payPeriod)}: <strong>${esc(payMonth)}</strong></div>
            <div>ID: <strong>${esc(empId)}</strong></div>
          </div>
        </div>
        <div class="doc-card-body">
          <div class="doc-parties-grid">
            <div>
              <div class="doc-party-label">Employee</div>
              <div class="doc-party-name">${esc(empName)}</div>
              <div class="doc-party-info">${esc(empRole)}</div>
            </div>
            <div>
              <div class="doc-party-label">${esc(L.payPeriod)}</div>
              <div class="doc-party-name">${esc(payMonth)}</div>
              <div class="doc-party-info">Employee ID: ${esc(empId)}</div>
            </div>
          </div>

          <div class="doc-summary-highlight">
            <div class="doc-kpi-box"><div class="doc-kpi-label">${esc(L.grossPay)}</div><div class="doc-kpi-val">${esc(fmtMoney(gross, cur))}</div></div>
            <div class="doc-kpi-box"><div class="doc-kpi-label">${esc(L.totalDeductions)}</div><div class="doc-kpi-val">${esc(fmtMoney(totDed, cur))}</div></div>
            <div class="doc-kpi-box net"><div class="doc-kpi-label">${esc(L.netPay)}</div><div class="doc-kpi-val">${esc(fmtMoney(net, cur))}</div></div>
          </div>

          <div class="doc-parties-grid" style="border-bottom:none; padding-bottom:0; margin-bottom:0;">
            <div>
              <table class="doc-table">
                <thead><tr><th>${esc(L.earnings)}</th><th class="num">${esc(L.amount)}</th></tr></thead>
                <tbody>
                  <tr><td>Basic Salary</td><td class="num">${esc(fmtMoney(basic, cur))}</td></tr>
                  <tr><td>HRA</td><td class="num">${esc(fmtMoney(hra, cur))}</td></tr>
                  <tr><td>Allowances</td><td class="num">${esc(fmtMoney(allow, cur))}</td></tr>
                  <tr><td><strong>${esc(L.grossPay)}</strong></td><td class="num"><strong>${esc(fmtMoney(gross, cur))}</strong></td></tr>
                </tbody>
              </table>
            </div>
            <div>
              <table class="doc-table">
                <thead><tr><th>${esc(L.deductions)}</th><th class="num">${esc(L.amount)}</th></tr></thead>
                <tbody>
                  <tr><td>Provident Fund (PF)</td><td class="num">${esc(fmtMoney(pf, cur))}</td></tr>
                  <tr><td>Professional Tax</td><td class="num">${esc(fmtMoney(pt, cur))}</td></tr>
                  <tr><td>TDS / Income Tax</td><td class="num">${esc(fmtMoney(tds, cur))}</td></tr>
                  ${otherDed > 0 ? `<tr><td>Other Deductions</td><td class="num">${esc(fmtMoney(otherDed, cur))}</td></tr>` : ""}
                  <tr><td><strong>${esc(L.totalDeductions)}</strong></td><td class="num"><strong>${esc(fmtMoney(totDed, cur))}</strong></td></tr>
                </tbody>
              </table>
            </div>
          </div>

          <div class="doc-sign-row">
            <div class="doc-sign-col">${sigImgHtml}<div class="doc-sign-line">${esc(L.authSign)}</div></div>
          </div>
        </div>
        <div class="doc-card-footer"><span>${esc(L.footerNote)}</span>${wmHtml}</div>
      `;

      lastPlainText = `*${docHeading} — ${payMonth}*\nCompany: ${company}\nEmployee: ${empName} (${empId} • ${empRole})\n${L.grossPay}: ${fmtMoney(gross, cur)}\n${L.totalDeductions}: ${fmtMoney(totDed, cur)}\n*${L.netPay}: ${fmtMoney(net, cur)}*${!isProUnlocked() ? "\n\nCreated with JapiKit (japikit.com)" : ""}`;
      syncWhatsAppHref();
      return;
    }

    // ---- 9. Freelance Contract Generator ----
    if (TOOL_ID === "freelance-contract-generator") {
      const freelancer = valOf("fromName", "Rohan Das Studio");
      const client = valOf("toName", "Acme Ventures");
      const title = valOf("projectTitle", "SaaS Landing Page Redesign");
      const docDate = valOf("docDate", todayISO());
      const timeline = valOf("contractTimeline", "3 Weeks (Milestone 1: Week 1, Final: Week 3)");
      const fee = nonNeg(valOf("totalFee", "45000"));
      const schedule = valOf("paySchedule", "50% Advance, 50% Upon Final Approval");
      const revisions = valOf("revLimit", "2 Free Revision Rounds");
      const delivs = valOf("deliverablesText", "").split("\n").map((s) => s.trim()).filter(Boolean);

      const clauses = [];
      if (checkedOf("clIp")) clauses.push("Intellectual Property: Full commercial ownership transfers to Client only after 100% final balance clearance.");
      if (checkedOf("clNda")) clauses.push("Confidentiality: Both parties agree to keep proprietary files, pricing, and business information strictly confidential.");
      if (checkedOf("clKill")) clauses.push("Cancellation: Advance deposit is non-refundable once work begins; completed milestones are billed pro-rata.");
      if (checkedOf("clLate")) clauses.push("Late Payment: Overdue balances past 7 days may pause delivery and incur a 5% late fee.");

      card.innerHTML = `
        <div class="doc-card-header">
          <div class="doc-header-brand-wrap">
            ${logoHtml}
            <div>
              <div class="doc-type-kicker">${esc(docHeading)}</div>
              <div class="doc-brand-name">${esc(title)}</div>
              <div class="doc-brand-sub">${esc(freelancer)} ↔ ${esc(client)}</div>
            </div>
          </div>
          <div class="doc-meta-box">
            <div>${esc(L.date)}: <strong>${esc(docDate)}</strong></div>
            <div>${esc(L.total)}: <strong>${esc(fmtMoney(fee, cur))}</strong></div>
          </div>
        </div>
        <div class="doc-card-body">
          <div class="doc-parties-grid">
            <div>
              <div class="doc-party-label">${esc(L.freelancer)}</div>
              <div class="doc-party-name">${esc(freelancer)}</div>
              <div class="doc-party-info">${esc(valOf("fromInfo", ""))}</div>
            </div>
            <div>
              <div class="doc-party-label">${esc(L.client)}</div>
              <div class="doc-party-name">${esc(client)}</div>
              <div class="doc-party-info">${esc(valOf("toInfo", ""))}</div>
            </div>
          </div>

          <div class="doc-summary-highlight">
            <div class="doc-kpi-box net"><div class="doc-kpi-label">${esc(L.total)}</div><div class="doc-kpi-val">${esc(fmtMoney(fee, cur))}</div></div>
            <div class="doc-kpi-box"><div class="doc-kpi-label">${esc(L.revisions)}</div><div class="doc-kpi-val" style="font-size:0.95rem;">${esc(revisions)}</div></div>
            <div class="doc-kpi-box"><div class="doc-kpi-label">${esc(L.timeline)}</div><div class="doc-kpi-val" style="font-size:0.88rem;">${esc(timeline)}</div></div>
          </div>

          <div class="doc-notes-box" style="margin-top:0;">
            <strong>${esc(L.paySchedule)}</strong>
            ${esc(schedule)}
          </div>

          <div class="doc-notes-box">
            <strong>${esc(L.deliverables)}</strong>
            <ul class="doc-clauses-list">${delivs.map((item) => `<li>${esc(item)}</li>`).join("")}</ul>
          </div>

          ${clauses.length ? `<div class="doc-notes-box"><strong>${esc(L.clauses)}</strong><ul class="doc-clauses-list">${clauses.map((c) => `<li>${esc(c)}</li>`).join("")}</ul></div>` : ""}

          <div class="doc-sign-row">
            <div class="doc-sign-col">${sigImgHtml}<div style="font-size:12.5px; font-weight:700;">${esc(freelancer)}</div><div class="doc-sign-line">${esc(L.freelancerSign)}</div></div>
            <div class="doc-sign-col"><div style="font-size:12.5px; font-weight:700;">${esc(client)}</div><div class="doc-sign-line">${esc(L.clientSign)}</div></div>
          </div>
        </div>
        <div class="doc-card-footer"><span>${esc(L.footerNote)}</span>${wmHtml}</div>
      `;

      lastPlainText = `*${docHeading} — ${title}*\n${L.freelancer}: ${freelancer}\n${L.client}: ${client}\n${L.total}: ${fmtMoney(fee, cur)} (${schedule})\n${L.timeline}: ${timeline}\n${L.revisions}: ${revisions}\n\n${L.deliverables}:\n${delivs.map((x) => `- ${x}`).join("\n")}${!isProUnlocked() ? "\n\nCreated with JapiKit (japikit.com)" : ""}`;
      syncWhatsAppHref();
      return;
    }

    // ---- 10. Rent Receipt Generator ----
    if (TOOL_ID === "rent-receipt-generator") {
      const docNo = valOf("docNo", "RR-2026-12");
      const docDate = valOf("docDate", todayISO());
      const tenant = valOf("tenantName", "Ananya Verma");
      const landlord = valOf("landlordName", "Rajesh Kulkarni");
      const pan = valOf("landlordPan", "").trim();
      const prop = valOf("propertyAddr", "Flat 402, Skyview Residency, Koramangala, Bengaluru");
      const rent = nonNeg(valOf("rentAmount", "22000"));
      const fromDate = valOf("periodFrom", todayISO(-30));
      const toDate = valOf("periodTo", todayISO());
      const payMode = valOf("paymentMode", "UPI / Bank Transfer");

      card.innerHTML = `
        <div class="doc-card-header">
          <div class="doc-header-brand-wrap">
            ${logoHtml}
            <div>
              <div class="doc-type-kicker">${esc(docHeading)}</div>
              <div class="doc-brand-name">${esc(fmtMoney(rent, cur))} / Month</div>
              <div class="doc-brand-sub">${esc(L.rentPeriod)}: ${esc(fromDate)} → ${esc(toDate)}</div>
            </div>
          </div>
          <div class="doc-meta-box">
            <div>${esc(L.no)}: <strong>${esc(docNo)}</strong></div>
            <div>${esc(L.date)}: <strong>${esc(docDate)}</strong></div>
            <div>${esc(L.payMode)}: <strong>${esc(payMode)}</strong></div>
          </div>
        </div>
        <div class="doc-card-body">
          <div class="doc-notes-box doc-prose-box" style="margin-top:0; font-size:13.8px; color:#0f172a; background:#f0f9ff; border-color:#bae6fd; line-height:1.65;">
            Received a sum of <strong>${esc(fmtMoney(rent, cur))}</strong> from <strong>${esc(tenant)}</strong> towards house rent for the property located at <strong>${esc(prop)}</strong> for the period from <strong>${esc(fromDate)}</strong> to <strong>${esc(toDate)}</strong> via <strong>${esc(payMode)}</strong>.
          </div>
          ${rent * 12 > 100000 && !pan ? `<div class="sc-hra-alert">⚠ Annual rent (${esc(fmtMoney(rent * 12, cur))}/yr) exceeds ₹1,00,000 — Landlord PAN is mandatory for claiming HRA tax exemption.</div>` : ""}

          <div class="doc-parties-grid" style="margin-top:16px;">
            <div>
              <div class="doc-party-label">${esc(L.tenant)}</div>
              <div class="doc-party-name">${esc(tenant)}</div>
              <div class="doc-party-label" style="margin-top:10px;">${esc(L.property)}</div>
              <div class="doc-party-info">${esc(prop)}</div>
            </div>
            <div>
              <div class="doc-party-label">${esc(L.landlord)}</div>
              <div class="doc-party-name">${esc(landlord)}</div>
              ${pan ? `<div class="doc-party-info" style="margin-top:4px;"><strong>${esc(L.pan)}:</strong> ${esc(pan)}</div>` : ""}
            </div>
          </div>

          <div class="doc-sign-row">
            <div class="revenue-stamp-box">${esc(L.revStamp)}</div>
            <div class="doc-sign-col align-right" style="text-align:right;">
              ${sigImgHtml}
              <div style="font-size:13px; font-weight:700;">${esc(landlord)}</div>
              <div class="doc-sign-line">${esc(L.landlordSign)}</div>
            </div>
          </div>
        </div>
        <div class="doc-card-footer"><span>${esc(L.footerNote)}</span>${wmHtml}</div>
      `;

      lastPlainText = `*${docHeading} — ${docNo}*\n${L.tenant}: ${tenant}\n${L.landlord}: ${landlord}${pan ? ` (PAN: ${pan})` : ""}\n${L.property}: ${prop}\nRent Paid: ${fmtMoney(rent, cur)} (${payMode})\n${L.rentPeriod}: ${fromDate} to ${toDate}${!isProUnlocked() ? "\n\nCreated with JapiKit (japikit.com)" : ""}`;
      syncWhatsAppHref();
    }
  }

  function syncWhatsAppHref() {
    const wa = document.getElementById("toolWhatsAppBtn");
    if (wa) {
      wa.href = `https://wa.me/?text=${encodeURIComponent(lastPlainText)}`;
    }
  }

  // ==================== EXPORT: PNG, PDF, COPY, RESET ====================
  async function ensureHtml2Canvas() {
    if (typeof window.html2canvas === "function") return window.html2canvas;
    const src = "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js";
    await new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[src="${src}"]`);
      if (existing) {
        existing.addEventListener("load", resolve);
        existing.addEventListener("error", reject);
        return;
      }
      const s = document.createElement("script");
      s.src = src;
      s.async = true;
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    }).catch(() => {});
    return window.html2canvas;
  }

  async function downloadPng() {
    const card = document.getElementById("toolPreviewCard");
    if (!card) return;
    const filename = `JapiKit-${TOOL_ID}-${(valOf("docNo", "doc") || "doc").replace(/[^a-zA-Z0-9_-]/g, "")}.png`;
    try { await ensureHtml2Canvas(); } catch {}
    if (typeof window.html2canvas === "function") {
      try {
        const canvas = await window.html2canvas(card, { scale: 2, useCORS: true, backgroundColor: "#ffffff" });
        const link = document.createElement("a");
        link.download = filename;
        link.href = canvas.toDataURL("image/png");
        link.click();
        showToast(tDict().toastPng);
        return;
      } catch (e) {}
    }
    // Pure Canvas Fallback when offline
    const c = document.createElement("canvas");
    c.width = 900;
    c.height = 680;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, c.width, 84);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 26px Inter, sans-serif";
    ctx.fillText(tDict().docHeaders[TOOL_ID] || "JapiKit Document", 32, 52);
    ctx.fillStyle = "#1e293b";
    ctx.font = "16px Inter, sans-serif";
    lastPlainText.split("\n").slice(0, 22).forEach((ln, idx) => {
      ctx.fillText(ln.replace(/\*/g, ""), 32, 126 + idx * 24);
    });
    const link = document.createElement("a");
    link.download = filename;
    link.href = c.toDataURL("image/png");
    link.click();
    showToast(tDict().toastPng);
  }

  function applyToolLanguage(lang) {
    const valid = window.SC_I18N_14 ? window.SC_I18N_14.LANG_CODES.includes(lang) : Boolean(TOOL_I18N[lang]);
    currentLang = valid ? lang : "en";
    try { localStorage.setItem(LANG_KEY, currentLang); } catch (e) {}
    if (typeof window.applyPlatformI18n === "function") window.applyPlatformI18n(currentLang);
    const d = tDict();
    const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    setTxt("toolGenerateBtn", d.btnGenerate);
    setTxt("toolDownloadPdfBtn", d.btnPdf);
    setTxt("toolDownloadPngBtn", d.btnPng);
    setTxt("toolCopyTextBtn", d.btnCopy);
    setTxt("toolWhatsAppBtn", d.btnWa);
    setTxt("toolResetBtn", d.btnReset);
    setTxt("convertQuoteToInvoiceBtn", d.btnConvertInv);
    setTxt("addLineItemBtn", d.btnAddRow);
    setTxt("saveInvoiceBtn", d.btnSaveInv);
    setTxt("nextInvNoBtn", d.btnNextNo);
    setTxt("lblSavedVault", d.lblSavedVault);
    setTxt("secInstructionsTitle", d.secInstructions);
    setTxt("secFaqTitle", d.secFaq);
    setTxt("secRelatedTitle", d.secRelated);

    const sel = document.getElementById("headerLangSelect");
    if (sel && sel.value !== currentLang) sel.value = currentLang;
    syncAgencyLabelsI18n();
    applyProState();
    renderDocument();
  }

    // ==================== BOOT ====================
  function runExportWithProGate(type, runFn) {
    if (isProUnlocked() || !isUsingProBrandPerks()) {
      runFn();
      return;
    }
    openProModal({
      featureTitle: "Custom Brand Logo, Accent Color & Signature Export",
      featureDesc: "You are previewing Pro branding (logo, accent color, or signature/stamp). Unlock Pro ($7 / ₹499 one-time) to export unbranded, or download the free version with a subtle JapiKit watermark.",
      onFreeFallback: async () => {
        forceFreeRenderOnce = true;
        renderDocument();
        try {
          await runFn();
        } finally {
          forceFreeRenderOnce = false;
          renderDocument();
        }
      },
      onUnlocked: () => {
        renderDocument();
        runFn();
      }
    });
  }

  function initToolPage() {
    loadBrandState();
    // Populate default dates cleanly
    const dateEl = document.getElementById("docDate");
    if (dateEl && !dateEl.value) dateEl.value = todayISO();
    const dueEl = document.getElementById("dueDate");
    if (dueEl && !dueEl.value) dueEl.value = todayISO(14);
    const pFrom = document.getElementById("periodFrom");
    if (pFrom && !pFrom.value) pFrom.value = todayISO(-30);
    const pTo = document.getElementById("periodTo");
    if (pTo && !pTo.value) pTo.value = todayISO();

    // Auto-incrementing invoice number for /invoice-generator
    if (TOOL_ID === "invoice-generator") {
      const invNoEl = document.getElementById("docNo");
      if (invNoEl) invNoEl.value = getNextInvoiceNumber(false);
    }

    lineItems = getDefaultLineItems();
    maybeImportFromQuote();
    renderLineItemsEditor();
    renderSavedInvoicesVault();

    // Snapshot initial form values for clean Reset
    const form = document.getElementById("toolEditorForm");
    const defaultSnapshot = {};
    if (form) {
      form.querySelectorAll("input, select, textarea").forEach((el) => {
        if (!el.id) return;
        defaultSnapshot[el.id] = el.type === "checkbox" ? el.checked : el.value;
        el.addEventListener("input", renderDocument);
        el.addEventListener("change", renderDocument);
      });
    }

    // Mount Pro Brand Kit, Signature & Saved Profiles panel
    mountBusinessProPanel();

    document.getElementById("addLineItemBtn")?.addEventListener("click", () => {
      if (TOOL_ID === "estimate-generator") lineItems.push({ cat: "Service", desc: "Additional Line Item", qty: 1, rate: 1000 });
      else if (TOOL_ID === "purchase-order-generator") lineItems.push({ sku: `SKU-${300 + lineItems.length}`, desc: "New Order Item", qty: 1, rate: 1000 });
      else if (TOOL_ID === "delivery-challan-generator") lineItems.push({ desc: "Additional Package", qty: 1, unit: "box", remarks: "Checked" });
      else lineItems.push({ desc: "Additional Service / Item", qty: 1, rate: 1000 });
      renderLineItemsEditor();
      renderDocument();
    });

    document.getElementById("nextInvNoBtn")?.addEventListener("click", () => {
      const el = document.getElementById("docNo");
      if (el) el.value = getNextInvoiceNumber(true);
      renderDocument();
      showToast("✓ Generated next sequential invoice number");
    });

    document.getElementById("saveInvoiceBtn")?.addEventListener("click", saveCurrentInvoice);
    document.getElementById("convertQuoteToInvoiceBtn")?.addEventListener("click", convertQuoteToInvoice);

    document.getElementById("toolGenerateBtn")?.addEventListener("click", () => {
      renderDocument();
      showToast(tDict().toastUpdated);
    });
    document.getElementById("toolDownloadPdfBtn")?.addEventListener("click", () => {
      runExportWithProGate("pdf", () => window.print());
    });
    document.getElementById("toolDownloadPngBtn")?.addEventListener("click", () => {
      runExportWithProGate("png", downloadPng);
    });
    document.getElementById("toolCopyTextBtn")?.addEventListener("click", () => {
      const onDone = () => {
        const b = document.getElementById("toolCopyTextBtn");
        if (b) {
          b.textContent = tDict().btnCopied;
          setTimeout(() => { b.textContent = tDict().btnCopy; }, 1800);
        }
        showToast(tDict().toastCopied);
      };
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        navigator.clipboard.writeText(lastPlainText).then(onDone).catch(onDone);
      } else {
        const ta = document.createElement("textarea");
        ta.value = lastPlainText;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        onDone();
      }
    });
    document.getElementById("toolResetBtn")?.addEventListener("click", () => {
      if (form) {
        Object.keys(defaultSnapshot).forEach((id) => {
          const el = document.getElementById(id);
          if (!el) return;
          if (el.type === "checkbox") el.checked = defaultSnapshot[id];
          else el.value = defaultSnapshot[id];
        });
      }
      lineItems = getDefaultLineItems();
      renderLineItemsEditor();
      renderDocument();
      showToast(tDict().toastReset);
    });

    // Language switcher (synced via localStorage across all pages)
    if (typeof window.getSavedJapiKitLang === "function") {
      currentLang = window.getSavedJapiKitLang();
    }
    const langSel = document.getElementById("headerLangSelect");
    if (langSel) {
      langSel.value = currentLang;
      langSel.addEventListener("change", (e) => applyToolLanguage(e.target.value));
    }

    // Mobile drawer toggle
    const mobToggle = document.getElementById("mobileNavToggle");
    const mobDrawer = document.getElementById("mobileNavDrawer");
    mobToggle?.addEventListener("click", () => {
      const isOpen = mobDrawer?.classList.toggle("open");
      mobToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
      mobDrawer?.setAttribute("aria-hidden", isOpen ? "false" : "true");
    });

    // Pro Modal wiring (centralized via window.SC_PRO_MGR when loaded)
    if (!window.SC_PRO_MGR) {
      document.querySelectorAll("#proUnlockBtn, .open-pro-trigger").forEach((el) => {
        el.addEventListener("click", (e) => { e.preventDefault(); openProModal(); });
      });
      document.getElementById("closeProModalBtn")?.addEventListener("click", closeProModal);
      document.getElementById("proModal")?.addEventListener("click", (e) => {
        if (e.target.id === "proModal") closeProModal();
      });
      document.getElementById("confirmUnlockProBtn")?.addEventListener("click", unlockProNow);
      document.getElementById("verifyProKeyBtn")?.addEventListener("click", () => {
        const k = (document.getElementById("proKeyInput")?.value || "").trim().toUpperCase();
        if (["SCOPEPRO2026", "SCOPE-PRO-2026", "JAPIKITPRO", "JAPIKITPRO2026", "JAPIKIT-PRO-2026"].includes(k)) unlockProNow();
        else if (k === "RESETFREE") {
          try { localStorage.removeItem(PRO_KEY); localStorage.removeItem(PRO_ACTIVE_KEY); } catch (e) {}
          window.SC_PRO = false;
          applyProState();
          closeProModal();
          renderDocument();
        } else {
          const st = document.getElementById("proKeyStatus");
          if (st) { st.style.color = "#dc2626"; st.textContent = "Invalid unlock key."; }
        }
      });
    }

    window.addEventListener("japikit:prochange", () => {
      applyProState();
      renderBrandSwitcherUI();
      renderDocument();
    });

    window.addEventListener("japikit:agencychange", (e) => {
      if (e && e.detail && e.detail.reason === "brand-media") {
        loadBrandState();
        syncBrandPanelUI();
        return;
      }
      renderBrandSwitcherUI();
      renderClientProfilesChips();
    });

    applyToolLanguage(currentLang);
  }

  initToolPage();
})();
