/* ==========================================================================
   JapiKit — Studio-Grade Client-Side Typing Speed Test Engine (Zero Uploads)
   - 5 Progressive Govt Exam Levels + Independent 3/5/10/15/20/30 Min Durations
   - 13 Unicode Languages (English, Hindi, Assamese + 10 Regional/Urdu RTL)
   - Split-View Textarea with IME Composition & Dynamic 1,500+ Word Cycling
   - 3 Eye-Friendly Studio Themes (Studio Light, Exam Paper, Focus Dark) + Focus Mode
   - Web Audio API Sound Synthesizer + SVG Result Dashboard & HD PNG Certificate
   ========================================================================== */
(function () {
  "use strict";

  const STORAGE_KEY_PROGRESS = "japikit_typing_progress_v1";
  const STORAGE_KEY_HISTORY = "japikit_typing_history_v1";
  const STORAGE_KEY_PREFS = "japikit_typing_prefs_v1";

  // Monetization-Ready Placeholder (Hidden by default when url is empty)
  const SUPPORT_CONFIG = {
    enabled: false,
    url: "",
    label: "Support JapiKit / Download Offline Practice Pack"
  };

  const DURATION_PILLS = [
    { sec: 180, label: "3 Min" },
    { sec: 300, label: "5 Min" },
    { sec: 600, label: "10 Min" },
    { sec: 900, label: "15 Min" },
    { sec: 1200, label: "20 Min" },
    { sec: 1800, label: "30 Min" }
  ];

  const THEMES = [
    { id: "studio-light", label: "Studio Light" },
    { id: "exam-paper", label: "Exam Paper" },
    { id: "focus-dark", label: "Focus Dark" }
  ];

  const EXAM_PRESETS = [
    {
      id: "ssc",
      label: "SSC (CGL / CHSL / Steno)",
      levelId: 4,
      durationSec: 900,
      backspaceAllowed: true,
      backspaceToggleable: true,
      highlightKdph: true,
      note: "SSC Practice Preset: 15 min formal office/editorial passage, Backspace toggleable (Strict Off switch available), KDPH highlighted. Typical benchmark: ~35 WPM Eng / ~30 WPM Hindi (~10,500 / ~9,000 KDPH; verify latest notification)."
    },
    {
      id: "railway",
      label: "Railway (RRB NTPC)",
      levelId: 2,
      durationSec: 600,
      backspaceAllowed: false,
      backspaceToggleable: false,
      highlightKdph: false,
      note: "Railway (RRB NTPC) Preset: 10 min neutral prose with Backspace locked Off by default (switch to Custom / Free to toggle). Typical benchmark: ~30 WPM Eng / ~25 WPM Hindi (verify latest notification)."
    },
    {
      id: "adre",
      label: "ADRE (Assam Govt)",
      badge: "Assam SLRC",
      levelId: 4,
      durationSec: 600,
      backspaceAllowed: true,
      backspaceToggleable: true,
      highlightKdph: false,
      note: "ADRE (Assam Direct Recruitment / SLRC Grade III & Jr. Asst.) Preset: 10 min default (switch to 15 min anytime), formal administrative passage, Backspace toggleable. Note: Typical Grade III / Junior Assistant typing rules, durations, speeds, and layouts vary by post and official SLRC notification — always verify the latest advertisement."
    },
    {
      id: "state-govt",
      label: "State Govt (LDC / Clerk)",
      levelId: 4,
      durationSec: 600,
      backspaceAllowed: true,
      backspaceToggleable: true,
      highlightKdph: false,
      note: "State Govt Jobs (LDC / Clerk / Jr. Asst.) Preset: 10 min default (switch to 15 or 20 min anytime) in your chosen regional Unicode language (Assamese, Hindi, Bengali, Marathi, etc.)."
    },
    {
      id: "high-court",
      label: "High Court / Judicial Clerk",
      levelId: 4,
      durationSec: 900,
      backspaceAllowed: true,
      backspaceToggleable: true,
      highlightKdph: false,
      note: "High Court / Judicial Clerk Preset: 15 min formal legal/editorial text with high-accuracy focus (~95%+ target). Verify exact court notification for speed and error rules."
    },
    {
      id: "data-entry",
      label: "CPCT / Police / Data Entry",
      levelId: 3,
      durationSec: 900,
      backspaceAllowed: true,
      backspaceToggleable: true,
      highlightKdph: true,
      note: "CPCT / Police / Data Entry Preset: 15 min numbers, dates & punctuation-heavy passage with KDPH tracking. Verify official notification for exact qualifying rules."
    },
    {
      id: "custom",
      label: "General / Free Practice",
      levelId: null,
      durationSec: null,
      backspaceAllowed: null,
      backspaceToggleable: true,
      highlightKdph: false,
      note: "General / Free Practice: Choose any level, 3–30 min duration, and language freely."
    }
  ];

  const LEVELS = [
    {
      id: 1,
      code: "L1",
      name: "Level 1: Beginner",
      subtitle: "Home Row & Basic Words",
      defaultDurationSec: 180,
      backspaceAllowed: true,
      backspaceToggleable: false,
      targetWpm: 18,
      targetAcc: 85,
      badge: "Beginner",
      desc: "Warm-up drills with short common words. Backspace enabled."
    },
    {
      id: 2,
      code: "L2",
      name: "Level 2: Elementary",
      subtitle: "Simple Sentences",
      defaultDurationSec: 180,
      backspaceAllowed: true,
      backspaceToggleable: false,
      targetWpm: 25,
      targetAcc: 90,
      badge: "Elementary",
      desc: "Everyday simple sentences to build steady finger rhythm."
    },
    {
      id: 3,
      code: "L3",
      name: "Level 3: Intermediate",
      subtitle: "Numbers, Dates & Punctuation",
      defaultDurationSec: 300,
      backspaceAllowed: true,
      backspaceToggleable: false,
      targetWpm: 30,
      targetAcc: 92,
      badge: "Intermediate",
      desc: "Office dates, reference numbers, commas, and mixed punctuation."
    },
    {
      id: 4,
      code: "L4",
      name: "Level 4: Advanced",
      subtitle: "Administrative & Editorial",
      defaultDurationSec: 300,
      backspaceAllowed: true,
      backspaceToggleable: true,
      targetWpm: 35,
      targetAcc: 95,
      badge: "Advanced",
      desc: "Formal administrative and editorial passages. Backspace toggleable."
    },
    {
      id: 5,
      code: "L5",
      name: "Level 5: Hard (Exam Mock)",
      subtitle: "Govt Exam Mock Mode",
      defaultDurationSec: 600,
      backspaceAllowed: false,
      backspaceToggleable: true,
      targetWpm: 35,
      targetWpmHindi: 30,
      targetAcc: 95,
      badge: "Exam Mock",
      desc: "SSC/State PSC style mock. Backspace locked off by default."
    }
  ];

  const LANGUAGES = [
    { code: "en", name: "English", native: "English", dir: "ltr", indic: false },
    { code: "hi", name: "Hindi", native: "हिन्दी", dir: "ltr", indic: true },
    { code: "as", name: "Assamese", native: "অসমীয়া", dir: "ltr", indic: true },
    { code: "mr", name: "Marathi", native: "मराठी", dir: "ltr", indic: true },
    { code: "pa", name: "Punjabi", native: "ਪੰਜਾਬੀ", dir: "ltr", indic: true },
    { code: "bn", name: "Bengali", native: "বাংলা", dir: "ltr", indic: true },
    { code: "gu", name: "Gujarati", native: "ગુજરાતી", dir: "ltr", indic: true },
    { code: "ta", name: "Tamil", native: "தமிழ்", dir: "ltr", indic: true },
    { code: "te", name: "Telugu", native: "తెలుగు", dir: "ltr", indic: true },
    { code: "kn", name: "Kannada", native: "ಕನ್ನಡ", dir: "ltr", indic: true },
    { code: "ml", name: "Malayalam", native: "മലയാളം", dir: "ltr", indic: true },
    { code: "or", name: "Odia", native: "ଓଡ଼ିଆ", dir: "ltr", indic: true },
    { code: "ur", name: "Urdu", native: "اردو", dir: "rtl", indic: true }
  ];

  const PASSAGES = {
    en: {
      1: [
        "ask dad fall lad sad all as glass half shall flask dash ask fall sad lad dad hall ash glad flag",
        "fast last past cast vast task mask ask half fall call tall wall small ball hall all sad glad",
        "home work desk book pen note page file form card date time name list read type save send"
      ],
      2: [
        "The morning train arrived on time at the central station. Students carried their admit cards and walked calmly toward the examination hall. Clear instructions were displayed on the notice board near the main gate.",
        "Good typing speed grows from steady daily practice rather than rushing. Keep your wrists relaxed, look at the screen instead of the keys, and focus on hitting every letter cleanly."
      ],
      3: [
        "Circular No. 14/2026 dated 18-12-2026: All candidates appearing for Skill Test Batch-II (10:30 AM to 11:15 AM) must report at Counter #4 with Roll No. 2409-8812 and 2 passport photos.",
        "Section 7(b) states that 85.5% of records from 01-04-2025 to 31-03-2026 were verified online; remaining 14.5% (about 1,240 files) require physical verification before 5:00 PM on Friday."
      ],
      4: [
        "Public administration relies on accurate documentation, transparent record keeping, and timely citizen service delivery. When clerical staff process applications with precision, errors decline and public trust increases. Digital portals have simplified routine submissions, yet careful verification of names, dates, and supporting certificates remains essential at every desk.",
        "Editorial review emphasizes clarity over complexity. A concise memorandum communicates policy decisions without ambiguity, allowing regional offices to implement directives uniformly across districts. Regular skill assessments encourage staff to maintain high accuracy under realistic time constraints."
      ],
      5: [
        "In accordance with the Department of Personnel guidelines issued for clerical and data entry recruitment, candidates are evaluated on both gross speed and net accuracy over a sustained ten to thirty minute session. Every full word omitted, substituted, or misspelled reduces the net keystroke score, while excessive reliance on corrections slows overall rhythm. Consistent posture, steady breathing, and disciplined eyes-on-copy habits enable applicants to maintain thirty-five to forty words per minute comfortably even under examination hall conditions. Practice with diverse administrative vocabulary, numerical tables, dates, and formal correspondence prepares candidates for unexpected passage styles without panic. Remember that calm accuracy during the first two minutes sets a reliable pace for the remainder of the test.",
        "Regional skill test centers require candidates to verify their keyboard layout and seating comfort before the countdown begins. Maintaining steady finger placement on the home row reduces unnecessary wrist movement during extended fifteen to thirty minute typing sessions."
      ]
    },
    hi: {
      1: [
        "कमल घर चल जल भर फल रख नल पर मत ठहर अब पढ़ लिख कर बन सफल सब जन मिल कर काम कर",
        "आज कल सब सच कह मन लग कर पढ़ समय पर उठ कर चल फल जल अन्न सब धन से बढ़ कर हैं"
      ],
      2: [
        "सुबह की पहली किरण के साथ विद्यार्थी अपने परीक्षा केंद्र की ओर चल पड़े। सभी ने समय से पहले अपनी सीट संभाल ली और शांत मन से निर्देश पढ़े।",
        "नियमित अभ्यास से हिंदी टाइपिंग की गति और शुद्धता दोनों में सुधार होता है। कीबोर्ड पर देखने के बजाय स्क्रीन पर ध्यान केंद्रित रखना सबसे अच्छा तरीका है।"
      ],
      3: [
        "आदेश संख्या 28/2026 दिनांक 18-12-2026: सभी अभ्यर्थी प्रातः 09:30 बजे कक्ष क्रमांक 12 में प्रवेश पत्र (रोल नं. 450192) एवं 2 फोटो के साथ उपस्थित हों।",
        "वित्तीय वर्ष 2025-26 के अंतर्गत कुल 1,450 आवेदनों में से 92.4% का ऑनलाइन निपटान 31-03-2026 से पूर्व पूरा कर लिया गया है।"
      ],
      4: [
        "सरकारी कार्यालयों में पत्राचार की भाषा सरल, स्पष्ट और तथ्यपरक होनी चाहिए। जब लिपिक और सहायक कर्मचारी समयबद्ध ढंग से अभिलेखों का संधारण करते हैं, तो आम नागरिकों को योजनाओं का लाभ शीघ्र प्राप्त होता है। डिजिटल माध्यमों के विस्तार ने कार्यप्रणाली को पारदर्शी बनाया है, तथापि वर्तनी और आंकड़ों की शुद्धता आज भी सर्वोपरि है।",
        "प्रशासनिक दक्षता केवल तेज गति से टाइप करने में नहीं, बल्कि बिना त्रुटि के सटीक प्रारूप तैयार करने में निहित है। नियमित परीक्षण और आत्ममूल्यांकन से कार्य की गुणवत्ता निरंतर बेहतर होती जाती है।"
      ],
      5: [
        "कर्मचारी चयन एवं राज्य स्तरीय लिपिक भर्ती परीक्षाओं में हिंदी टंकण कौशल का मूल्यांकन निर्धारित समय सीमा के भीतर शुद्ध शब्दों की संख्या और कुल की-डिप्रेशन के आधार पर किया जाता है। दस से तीस मिनट की निरंतर परीक्षा में प्रारंभिक गति को संतुलित रखना अत्यंत आवश्यक है। यदि अभ्यर्थी बिना घबराए प्रत्येक मात्रा, अनुस्वार और विराम चिह्न का ध्यान रखते हुए अभ्यास करें, तो तीस से पैंतीस शब्द प्रति मिनट की शुद्ध गति सहजता से प्राप्त की जा सकती है। प्रशासनिक शब्दावली, दिनांक, संख्यात्मक विवरण और औपचारिक पत्रों का नियमित अभ्यास परीक्षा कक्ष के दबाव को कम करता है और आत्मविश्वास बढ़ाता है।"
      ]
    },
    as: {
      1: [
        "অসম আমাৰ দেশ ঘৰ পদ ফুল জল ফল মন ধন কাম নাম সমান গাঁও নদী বতাহ পোহৰ",
        "কথা কবা সত্য পথত চলা মন দি পঢ়া সময়ত উঠা কাম কৰা নিজৰ দায়িত্ব পালন কৰা"
      ],
      2: [
        "ৰাতিপুৱা বেলি ওলোৱাৰ লগে লগে ছাত্ৰ-ছাত্ৰীসকল পৰীক্ষা কেন্দ্ৰলৈ ৰাওনা হ'ল। সকলোৱে সময়মতে আসন গ্ৰহণ কৰি শান্ত মনেৰে নিয়মবোৰ পঢ়িলে।",
        "দৈনিক নিয়মিত অভ্যাসে অসমীয়া টাইপিঙৰ গতি আৰু শুদ্ধতা দুয়োটা বৃদ্ধি কৰে। কীবৰ্ডলৈ নোচোৱাকৈ পৰ্দালৈ চাই টাইপ কৰাটো উত্তম অভ্যাস।"
      ],
      3: [
        "জাননী নং 12/2026 তাৰিখ 18-12-2026: সকলো প্ৰাৰ্থীয়ে পুৱা 10:00 বজাত কোঠা নং 05 ত প্ৰৱেশ পত্ৰ (ৰোল নং 780412) আৰু 2 খন ফটো লৈ উপস্থিত হ'ব লাগিব।",
        "2025-26 বিত্তীয় বৰ্ষত মুঠ 1,280 খন আবেদনৰ ভিতৰত 94.5% আবেদন 31-03-2026 ৰ পূৰ্বে সফলতাৰে নিষ্পত্তি কৰা হৈছে।"
      ],
      4: [
        "চৰকাৰী কাৰ্যালয়ৰ নথি-পত্ৰত ভাষা স্পষ্ট, সংক্ষিপ্ত আৰু তথ্যসমৃদ্ধ হোৱাটো অতি প্ৰয়োজনীয়। কাৰ্যালয় সহায়কসকলে যেতিয়া নিখুঁতভাৱে নথি সংৰক্ষণ কৰে, তেতিয়া সাধাৰণ নাগৰিকে সেৱা লাভ কৰাত সুবিধা হয়। ডিজিটেল ব্যৱস্থাই কাম-কাজত স্বচ্ছতা আনিছে যদিও বানান আৰু সংখ্যাৰ শুদ্ধতা এতিয়াও আটাইতকৈ গুৰুত্বপূৰ্ণ।",
        "প্ৰশাসনিক দক্ষতা কেৱল দ্ৰুত গতিত টাইপ কৰাতে সীমাবদ্ধ নহয়, বৰঞ্চ ভুল নোহোৱাকৈ সঠিক খচৰা প্ৰস্তুত কৰাতহে নিহিত থাকে।"
      ],
      5: [
        "ৰাজ্যিক আৰু কেন্দ্ৰীয় পৰ্যায়ৰ তৃতীয় আৰু চতুৰ্থ বৰ্গৰ নিযুক্তি পৰীক্ষাত টাইপিং দক্ষতা পৰীক্ষা এক গুৰুত্বপূৰ্ণ স্তৰ। দহৰ পৰা ত্ৰিশ মিনিটৰ নিৰৱচ্ছিন্ন পৰীক্ষাত প্ৰাৰ্থীয়ে শান্তভাৱে শুদ্ধ বানান আৰু যতি চিহ্নৰ প্ৰতি লক্ষ্য ৰাখি টাইপ কৰা উচিত। যুক্তাক্ষৰ, কাৰ-চিহ্ন আৰু সংখ্যাৰ সঠিক ব্যৱহাৰে নেট গতি বৃদ্ধি কৰে। নিয়মিত অনুশীলনৰ দ্বাৰা প্ৰাৰ্থীয়ে পৰীক্ষাগৃহৰ চাপ অতিক্ৰম কৰি সহজেই ৩০ৰ পৰা ৩৫ শব্দ প্ৰতি মিনিট গতি লাভ কৰিব পাৰে।"
      ]
    },
    mr: {
      1: [
        "घर मन काम नाव फळ जल पान हात पाय काम वेळ सण गाव वारा प्रकाश",
        "सत्य बोल नेहमी वाच लवकर उठ काम पूर्ण कर सर्वांशी प्रेमाने बोल"
      ],
      2: [
        "सकाळी वेळेवर सर्व विद्यार्थी परीक्षा केंद्रावर पोहोचले. शांत मनाने त्यांनी सूचना वाचल्या आणि टंकलेखन सुरू केले.",
        "दररोज नियमित सराव केल्याने मराठी टंकलेखनाचा वेग आणि अचूकता दोन्ही सहज वाढतात."
      ],
      3: [
        "परिपत्रक क्र. 09/2026 दिनांक 18-12-2026: सर्व उमेदवारांनी सकाळी 10:30 वाजता कक्ष क्र. 03 मध्ये प्रवेशपत्रासह (क्र. 330912) हजर राहावे.",
        "सन 2025-26 मध्ये प्राप्त 980 अर्जांपैकी 91.2% अर्जांची ऑनलाइन तपासणी 31-03-2026 पूर्वी पूर्ण झाली आहे."
      ],
      4: [
        "शासकीय कार्यालयांमध्ये अचूक नोंदणी आणि स्पष्ट पत्रव्यवहार अत्यंत महत्त्वाचा असतो. डिजिटल प्रणालीमुळे नागरिकांची कामे जलद होत असली तरी शुद्धलेखन आणि आकडेवारीची अचूकता राखणे आवश्यक आहे.",
        "प्रशासकीय कार्यक्षमता वाढवण्यासाठी वेळेचे नियोजन आणि अचूक टंकलेखन सराव उपयुक्त ठरतो."
      ],
      5: [
        "राज्यस्तरीय लिपिक आणि टंकलेखक भरती परीक्षेत उमेदवारांचा वेग आणि अचूकता तपासली जाते. दहा ते पंधरा मिनिटांच्या सत्रात शांतपणे काना, मात्रा, वेलांटी व विरामचिन्हे अचूक टाइप केल्यास अपेक्षित निव्वळ वेग सहज गाठता येतो. नियमित सरावामुळे परीक्षेतील ताण कमी होतो."
      ]
    },
    pa: {
      1: [
        "ਘਰ ਮਨ ਕੰਮ ਨਾਮ ਫਲ ਜਲ ਹਵਾ ਧੁੱਪ ਸੱਚ ਸਮਾਂ ਪਿੰਡ ਸ਼ਹਿਰ",
        "ਸਵੇਰੇ ਉੱਠ ਕੇ ਪੜ੍ਹੋ ਸੱਚ ਬੋਲੋ ਮਿਹਨਤ ਕਰੋ ਅਤੇ ਆਪਣਾ ਕੰਮ ਸਮੇਂ ਸਿਰ ਪੂਰਾ ਕਰੋ"
      ],
      2: [
        "ਸਵੇਰੇ ਸਾਰੇ ਵਿਦਿਆਰਥੀ ਸਮੇਂ ਸਿਰ ਪ੍ਰੀਖਿਆ ਕੇਂਦਰ ਪਹੁੰਚੇ। ਉਨ੍ਹਾਂ ਨੇ ਸ਼ਾਂਤ ਮਨ ਨਾਲ ਹਦਾਇਤਾਂ ਪੜ੍ਹੀਆਂ ਅਤੇ ਟਾਈਪਿੰਗ ਸ਼ੁਰੂ ਕੀਤੀ।",
        "ਰੋਜ਼ਾਨਾ ਅਭਿਆਸ ਨਾਲ ਪੰਜਾਬੀ ਟਾਈਪਿੰਗ ਦੀ ਰਫ਼ਤਾਰ ਅਤੇ ਸ਼ੁੱਧਤਾ ਦੋਵਾਂ ਵਿੱਚ ਸੁਧਾਰ ਹੁੰਦਾ ਹੈ।"
      ],
      3: [
        "ਹੁਕਮ ਨੰ. 15/2026 ਮਿਤੀ 18-12-2026: ਸਾਰੇ ਉਮੀਦਵਾਰ ਸਵੇਰੇ 10:00 ਵਜੇ ਕਮਰਾ ਨੰ. 07 ਵਿੱਚ ਰੋਲ ਨੰ. 512094 ਸਮੇਤ ਹਾਜ਼ਰ ਹੋਣ।",
        "ਵਿੱਤੀ ਸਾਲ 2025-26 ਦੌਰਾਨ 1,120 ਅਰਜ਼ੀਆਂ ਵਿੱਚੋਂ 93.8% ਦਾ ਨਿਪਟਾਰਾ 31-03-2026 ਤੋਂ ਪਹਿਲਾਂ ਕੀਤਾ ਗਿਆ।"
      ],
      4: [
        "ਸਰਕਾਰੀ ਦਫ਼ਤਰਾਂ ਵਿੱਚ ਸਹੀ ਦਸਤਾਵੇਜ਼ ਅਤੇ ਸਪੱਸ਼ਟ ਲਿਖਤ ਬਹੁਤ ਜ਼ਰੂਰੀ ਹਨ। ਜਦੋਂ ਕਰਮਚਾਰੀ ਸਮੇਂ ਸਿਰ ਰਿਕਾਰਡ ਤਿਆਰ ਕਰਦੇ ਹਨ ਤਾਂ ਨਾਗਰਿਕਾਂ ਨੂੰ ਸੇਵਾਵਾਂ ਆਸਾਨੀ ਨਾਲ ਮਿਲਦੀਆਂ ਹਨ।",
        "ਡਿਜੀਟਲ ਪ੍ਰਣਾਲੀ ਨੇ ਕੰਮ ਨੂੰ ਪਾਰਦਰਸ਼ੀ ਬਣਾਇਆ ਹੈ ਪਰ ਸ਼ਬਦ-ਜੋੜ ਅਤੇ ਅੰਕੜਿਆਂ ਦੀ ਸ਼ੁੱਧਤਾ ਹਮੇਸ਼ਾ ਮੁੱਖ ਰਹਿੰਦੀ ਹੈ।"
      ],
      5: [
        "ਸਰਕਾਰੀ ਕਲਰਕ ਭਰਤੀ ਪ੍ਰੀਖਿਆਵਾਂ ਵਿੱਚ ਪੰਜਾਬੀ ਟਾਈਪਿੰਗ ਦੀ ਸ਼ੁੱਧਤਾ ਅਤੇ ਗਤੀ ਦਾ ਮੁਲਾਂਕਣ ਨਿਰਧਾਰਤ ਸਮੇਂ ਵਿੱਚ ਕੀਤਾ ਜਾਂਦਾ ਹੈ। ਦਸ ਤੋਂ ਪੰਦਰਾਂ ਮਿੰਟ ਦੇ ਅਭਿਆਸ ਵਿੱਚ ਲਗਾਂ-ਮਾਤਰਾਵਾਂ ਅਤੇ ਵਿਰਾਮ ਚਿੰਨ੍ਹਾਂ ਦੀ ਸਹੀ ਵਰਤੋਂ ਨਾਲ ਵਧੀਆ ਨਤੀਜਾ ਪ੍ਰਾਪਤ ਹੁੰਦਾ ਹੈ।"
      ]
    },
    bn: {
      1: [
        "ঘর মন কাজ নাম ফল জল আলো বাতাস গ্রাম নদী সময় সত্য",
        "সকালে ঘুম থেকে ওঠো মন দিয়ে পড়ো সত্য কথা বলো এবং সময়মতো কাজ করো"
      ],
      2: [
        "সকালবেলা সব পরীক্ষার্থী সময়মতো কেন্দ্রে পৌঁছে গেল। তারা শান্ত মনে নির্দেশাবলী পড়ে টাইপিং শুরু করল।",
        "প্রতিদিন নিয়মিত অনুশীলন করলে বাংলা টাইপিংয়ের গতি ও নির্ভুলতা দুটোই দ্রুত বাড়ে।"
      ],
      3: [
        "বিজ্ঞপ্তি নং 18/2026 তারিখ 18-12-2026: সকল প্রার্থীকে সকাল 10:30 টায় কক্ষ নং 04-এ প্রবেশপত্র (রোল নং 640219) সহ উপস্থিত থাকতে হবে।",
        "2025-26 অর্থবর্ষে মোট 1,340 টি আবেদনের মধ্যে 95.1% আবেদন 31-03-2026-এর আগে নিষ্পত্তি হয়েছে।"
      ],
      4: [
        "সরকারি দপ্তরের নথিপত্রে ভাষা সহজ, স্পষ্ট ও তথ্যনির্ভর হওয়া প্রয়োজন। কর্মচারীরা নির্ভুলভাবে নথি সংরক্ষণ করলে সাধারণ মানুষ দ্রুত পরিষেবা পান।",
        "ডিজিটাল ব্যবস্থার ফলে কাজে স্বচ্ছতা বেড়েছে, তবে বানান ও সংখ্যার সঠিকতা বজায় রাখা এখনও অত্যন্ত জরুরি।"
      ],
      5: [
        "সরকারি নিয়োগ পরীক্ষায় বাংলা টাইপিং দক্ষতা যাচাইয়ের সময় গতি এবং নির্ভুলতা উভয়ই সমান গুরুত্ব পায়। দশ থেকে পনেরো মিনিটের ধারাবাহিক পরীক্ষায় যুক্তাক্ষর, কার-চিহ্ন ও যতিচিহ্নের সঠিক ব্যবহার নিশ্চিত করলে সহজেই লক্ষ্যমাত্রা অর্জন করা যায়।"
      ]
    },
    gu: {
      1: [
        "ઘર મન કામ નામ ફળ જળ હવા પ્રકાશ ગામ નદી સમય સત્ય",
        "સવારે વહેલા ઊઠો મન લગાવીને વાંચો સાચું બોલો અને સમયસર કામ પૂર્ણ કરો"
      ],
      2: [
        "સવારે બધા વિદ્યાર્થીઓ સમયસર પરીક્ષા કેન્દ્ર પર પહોંચ્યા. શાંત મનથી સૂચનાઓ વાંચીને ટાઇપિંગ શરૂ કર્યું.",
        "દરરોજ નિયમિત મહાવરો કરવાથી ગુજરાતી ટાઇપિંગની ઝડપ અને ચોકસાઈ બંને સુધરે છે."
      ],
      3: [
        "પરિપત્ર ક્ર. 21/2026 તા. 18-12-2026: તમામ ઉમેદવારોએ સવારે 10:00 કલાકે રૂમ નં. 06 માં પ્રવેશપત્ર (રોલ નં. 820145) સાથે હાજર રહેવું.",
        "નાણાકીય વર્ષ 2025-26 માં કુલ 1,050 અરજીઓમાંથી 91.8% નો નિકાલ 31-03-2026 પહેલાં પૂર્ણ થયો છે."
      ],
      4: [
        "સરકારી કચેરીઓમાં સ્પષ્ટ પત્રવ્યવહાર અને ચોક્કસ નોંધણી ખૂબ જરૂરી છે. ડિજિટલ પોર્ટલથી કામગીરી ઝડપી બની છે છતાં જોડણી અને આંકડાની ચોકસાઈ અનિવાર્ય છે.",
        "નિયમિત અભ્યાસથી વહીવટી લખાણ ઝડપથી અને ભૂલ વગર તૈયાર કરી શકાય છે."
      ],
      5: [
        "સરકારી ભરતી પરીક્ષાઓમાં ગુજરાતી ટાઇપિંગની ગતિ અને શુદ્ધતાનું મૂલ્યાંકન નિશ્ચિત સમયમાં કરવામાં આવે છે. દસથી પંદર મિનિટના સતત સત્રમાં માત્રાઓ અને વિરામચિહ્નોની ચોકસાઈ જાળવવાથી સારો સ્કોર મેળવી શકાય છે."
      ]
    },
    ta: {
      1: [
        "வீடு மனம் வேலை பெயர் பழம் நீர் காற்று ஒளி ஊர் நதி நேரம்",
        "காலை எழுந்து படி உண்மை பேசு நேரத்தில் வேலையை முடி"
      ],
      2: [
        "காலை நேரத்தில் மாணவர்கள் அனைவரும் தேர்வு மையத்திற்கு வந்தனர். அமைதியாக வழிமுறைகளைப் படித்து தட்டச்சு செய்யத் தொடங்கினர்.",
        "தினமும் தொடர்ந்து பயிற்சி செய்தால் தமிழ் தட்டச்சு வேகமும் துல்லியமும் அதிகரிக்கும்."
      ],
      3: [
        "சுற்றறிக்கை எண் 11/2026 நாள் 18-12-2026: அனைத்து விண்ணப்பதாரர்களும் காலை 10:30 மணிக்கு அறை எண் 02-இல் (வரிசை எண் 910422) ஆஜராக வேண்டும்.",
        "2025-26 நிதியாண்டில் பெறப்பட்ட 1,210 விண்ணப்பங்களில் 93.4% விண்ணப்பங்கள் 31-03-2026-க்குள் முடிக்கப்பட்டன."
      ],
      4: [
        "அரசு அலுவலகங்களில் தெளிவான கடிதப் போக்குவரத்தும் துல்லியமான ஆவணப் பதிவும் மிக அவசியம். டிஜிட்டல் சேவைகள் வேலையை எளிதாக்கினாலும் எழுத்துப்பிழையின்மை முக்கியமானது.",
        "தொடர்ச்சியான பயிற்சி மூலம் நிர்வாகப் பத்திகளைப் பிழையின்றி வேகமாகத் தட்டச்சு செய்ய முடியும்."
      ],
      5: [
        "அரசுப் பணியாளர் தேர்வுகளில் தமிழ் தட்டச்சுத் திறன் குறிப்பிட்ட நேரத்திற்குள் வேகம் மற்றும் துல்லியத்தின் அடிப்படையில் மதிப்பிடப்படுகிறது. பத்து முதல் பதினைந்து நிமிடத் தேர்வில் நிறுத்தற்குறிகள் மற்றும் உயிர்மெய் எழுத்துக்களைச் சரியாகப் பதிவு செய்வது அவசியம்."
      ]
    },
    te: {
      1: [
        "ఇల్లు మనసు పని పేరు పండు నీరు గాలి వెలుగు ఊరు నది సమయం",
        "ఉదయం లేచి చదువు నిజం చెప్పు సమయానికి పని పూర్తి చేయి"
      ],
      2: [
        "ఉదయాన్నే విద్యార్థులందరూ పరీక్షా కేంద్రానికి చేరుకున్నారు. ప్రశాంతంగా సూచనలు చదివి టైపింగ్ ప్రారంభించారు.",
        "రోజూ క్రమం తప్పకుండా సాధన చేస్తే తెలుగు టైపింగ్ వేగం మరియు ఖచ్చితత్వం పెరుగుతాయి."
      ],
      3: [
        "ఉత్తర్వు సంఖ్య 16/2026 తేదీ 18-12-2026: అభ్యర్థులందరూ ఉదయం 10:00 గంటలకు గది నం. 08 లో హాల్ టికెట్ (నం. 730519) తో హాజరుకావాలి.",
        "2025-26 ఆర్థిక సంవత్సరంలో మొత్తం 1,180 దరఖాస్తులలో 92.6% దరఖాస్తులు 31-03-2026 లోపు పరిష్కరించబడ్డాయి."
      ],
      4: [
        "ప్రభుత్వ కార్యాలయాల్లో స్పష్టమైన ఉత్తర ప్రత్యుత్తరాలు మరియు ఖచ్చితమైన రికార్డుల నిర్వహణ ఎంతో అవసరం. డిజిటల్ విధానాల వల్ల పనులు వేగవంతమైనా అక్షర దోషాలు లేకుండా రాయడం ముఖ్యమైనది.",
        "నిరంతర సాధన ద్వారా పరిపాలనా పత్రాలను తప్పులు లేకుండా వేగంగా టైప్ చేయవచ్చు."
      ],
      5: [
        "ప్రభుత్వ ఉద్యోగ నియామక పరీక్షల్లో తెలుగు టైపింగ్ నైపుణ్యాన్ని నిర్ణీత సమయంలో వేగం మరియు ఖచ్చితత్వం ఆధారంగా అంచనా వేస్తారు. పది నుండి పదిహేను నిమిషాల పరీక్షలో ఒత్తులు, పొల్లులు మరియు విరామ చిహ్నాలను సరిగ్గా టైప్ చేయడం వల్ల ఉత్తమ ఫలితం వస్తుంది."
      ]
    },
    kn: {
      1: [
        "ಮನೆ ಮನಸ್ಸು ಕೆಲಸ ಹೆಸರು ಹಣ್ಣು ನೀರು ಗಾಳಿ ಬೆಳಕು ಊರು ನದಿ ಸಮಯ",
        "ಬೆಳಿಗ್ಗೆ ಎದ್ದು ಓದು ಸತ್ಯ ಹೇಳು ಸಮಯಕ್ಕೆ ಸರಿಯಾಗಿ ಕೆಲಸ ಮಾಡು"
      ],
      2: [
        "ಬೆಳಿಗ್ಗೆ ಎಲ್ಲಾ ವಿದ್ಯಾರ್ಥಿಗಳು ಸಮಯಕ್ಕೆ ಸರಿಯಾಗಿ ಪರೀಕ್ಷಾ ಕೇಂದ್ರಕ್ಕೆ ತಲುಪಿದರು. ಶಾಂತ ಮನಸ್ಸಿನಿಂದ ಸೂಚನೆಗಳನ್ನು ಓದಿ ಟೈಪಿಂಗ್ ಪ್ರಾರಂಭಿಸಿದರು.",
        "ಪ್ರತಿದಿನ ನಿಯಮಿತ ಅಭ್ಯಾಸದಿಂದ ಕನ್ನಡ ಟೈಪಿಂಗ್ ವೇಗ ಮತ್ತು ನಿಖರತೆ ಎರಡೂ ಹೆಚ್ಚಾಗುತ್ತವೆ."
      ],
      3: [
        "ಸುತ್ತೋಲೆ ಸಂಖ್ಯೆ 19/2026 ದಿನಾಂಕ 18-12-2026: ಎಲ್ಲಾ ಅಭ್ಯರ್ಥಿಗಳು ಬೆಳಿಗ್ಗೆ 10:30 ಕ್ಕೆ ಕೊಠಡಿ ಸಂಖ್ಯೆ 04 ರಲ್ಲಿ (ನೋಂದಣಿ ಸಂಖ್ಯೆ 620814) ಹಾಜರಾಗಬೇಕು.",
        "2025-26 ನೇ ಸಾಲಿನಲ್ಲಿ ಸ್ವೀಕೃತವಾದ 1,090 ಅರ್ಜಿಗಳಲ್ಲಿ 94.0% ಅರ್ಜಿಗಳನ್ನು 31-03-2026 ರೊಳಗೆ ವಿಲೇವಾರಿ ಮಾಡಲಾಗಿದೆ."
      ],
      4: [
        "ಸರ್ಕಾರಿ ಕಚೇರಿಗಳಲ್ಲಿ ಸ್ಪಷ್ಟ ಪತ್ರವ್ಯವಹಾರ ಮತ್ತು ನಿಖರ ದಾಖಲೆ ನಿರ್ವಹಣೆ ಅತ್ಯಗತ್ಯ. ಡಿಜಿಟಲ್ ಸೇವೆಗಳು ಕಾರ್ಯವನ್ನು ಸುಲಭಗೊಳಿಸಿದ್ದರೂ ಕಾಗುಣಿತ ಮತ್ತು ಅಂಕಿಅಂಶಗಳ ನಿಖರತೆ ಬಹಳ ಮುಖ್ಯ.",
        "ನಿರಂತರ ಅಭ್ಯಾಸದಿಂದ ಆಡಳಿತಾತ್ಮಕ ಲೇಖನಗಳನ್ನು ದೋಷರಹಿತವಾಗಿ ವೇಗವಾಗಿ ಟೈಪ್ ಮಾಡಬಹುದು."
      ],
      5: [
        "ಸರ್ಕಾರಿ ನೇಮಕಾತಿ ಪರೀಕ್ಷೆಗಳಲ್ಲಿ ಕನ್ನಡ ಟೈಪಿಂಗ್ ಕೌಶಲ್ಯವನ್ನು ನಿಗದಿತ ಅವಧಿಯಲ್ಲಿ ವೇಗ ಮತ್ತು ನಿಖರತೆಯ ಆಧಾರದ ಮೇಲೆ ಮೌಲ್ಯಮಾಪನ ಮಾಡಲಾಗುತ್ತದೆ. ಹತ್ತರಿಂದ ಹದಿನೈದು ನಿಮಿಷಗಳ ಅವಧಿಯಲ್ಲಿ ಒತ್ತಕ್ಷರ ಮತ್ತು ವಿರಾಮ ಚಿಹ್ನೆಗಳನ್ನು ಸರಿಯಾಗಿ ಬಳಸುವುದರಿಂದ ಉತ್ತಮ ಅಂಕ ಪಡೆಯಬಹುದು."
      ]
    },
    ml: {
      1: [
        "വീട് മനസ്സ് ജോലി പേര് പഴം വെള്ളം കാറ്റ് വെളിച്ചം നാട് പുഴ സമയം",
        "രാവിലെ എഴുന്നേറ്റ് പഠിക്കുക സത്യം പറയുക കൃത്യസമയത്ത് ജോലി ചെയ്യുക"
      ],
      2: [
        "രാവിലെ തന്നെ എല്ലാ വിദ്യാർത്ഥികളും പരീക്ഷാ കേന്ദ്രത്തിൽ എത്തി. ശാന്തമായി നിർദ്ദേശങ്ങൾ വായിച്ച ശേഷം ടൈപ്പിംഗ് ആരംഭിച്ചു.",
        "ദിവസവും കൃത്യമായി പരിശീലിച്ചാൽ മലയാളം ടൈപ്പിംഗ് വേഗതയും കൃത്യതയും വർദ്ധിക്കും."
      ],
      3: [
        "ഉത്തരവ് നം. 22/2026 തീയതി 18-12-2026: എല്ലാ ഉദ്യോഗാർത്ഥികളും രാവിലെ 10:00 മണിക്ക് റൂം നം. 05-ൽ (റോൾ നം. 540918) ഹാജരാകേണ്ടതാണ്.",
        "2025-26 വർഷത്തിൽ ലഭിച്ച 1,140 അപേക്ഷകളിൽ 93.2% എണ്ണവും 31-03-2026-ന് മുമ്പ് തീർപ്പാക്കി."
      ],
      4: [
        "സർക്കാർ ഓഫീസുകളിൽ വ്യക്തമായ കത്തിടപാടുകളും കൃത്യമായ രേഖാ സൂക്ഷിപ്പും അത്യന്താപേക്ഷിതമാണ്. ഡിജിറ്റൽ സംവിധാനങ്ങൾ വേഗത കൂട്ടിയെങ്കിലും അക്ഷരശുദ്ധി ഇപ്പോഴും പ്രധാനമാണ്.",
        "നിരന്തരമായ പരിശീലനത്തിലൂടെ ഭരണപരമായ കുറിപ്പുകൾ തെറ്റില്ലാതെ വേഗത്തിൽ ടൈപ്പ് ചെയ്യാം."
      ],
      5: [
        "സർക്കാർ റിക്രൂട്ട്മെന്റ് പരീക്ഷകളിൽ മലയാളം ടൈപ്പിംഗ് മികവ് നിശ്ചിത സമയത്തിനുള്ളിലെ വേഗതയും കൃത്യതയും നോക്കിയാണ് വിലയിരുത്തുന്നത്. പത്ത് മുതൽ പതിനഞ്ച് മിനിറ്റ് വരെയുള്ള പരീക്ഷയിൽ ചിഹ്നങ്ങളും കൂട്ടക്ഷരങ്ങളും തെറ്റാതെ ടൈപ്പ് ചെയ്യുന്നത് ഉയർന്ന സ്കോർ നേടാൻ സഹായിക്കും."
      ]
    },
    or: {
      1: [
        "ଘର ମନ କାମ ନାମ ଫଳ ଜଳ ପବନ ଆଲୋକ ଗାଁ ନଦୀ ସମୟ ସତ୍ୟ",
        "ସକାଳୁ ଉଠି ପଢ଼ ସତ କଥା କୁହ ଏବଂ ସମୟରେ କାମ ଶେଷ କର"
      ],
      2: [
        "ସକାଳୁ ସମସ୍ତ ପରୀକ୍ଷାର୍ଥୀ ସମୟ ଅନୁସାରେ ପରୀକ୍ଷା କେନ୍ଦ୍ରରେ ପହଞ୍ଚିଲେ। ଶାନ୍ତ ମନରେ ନିର୍ଦ୍ଦେଶାବଳୀ ପଢ଼ି ଟାଇପିଂ ଆରମ୍ଭ କଲେ।",
        "ପ୍ରତିଦିନ ନିୟମିତ ଅଭ୍ୟାସ କଲେ ଓଡ଼ିଆ ଟାଇପିଂର ଗତି ଓ ସଠିକତା ଉଭୟ ବୃଦ୍ଧି ପାଏ।"
      ],
      3: [
        "ବିଜ୍ଞପ୍ତି ନଂ 24/2026 ତା. 18-12-2026: ସମସ୍ତ ପ୍ରାର୍ଥୀ ସକାଳ 10:30 ରେ କକ୍ଷ ନଂ 02 ରେ ପ୍ରବେଶ ପତ୍ର (ରୋଲ୍ ନଂ 480217) ସହ ଉପସ୍ଥିତ ରୁହନ୍ତୁ।",
        "2025-26 ଆର୍ଥିକ ବର୍ଷରେ ମୋଟ 1,020 ଆବେଦନରୁ 92.9% ଆବେଦନ 31-03-2026 ପୂର୍ବରୁ ସମାଧାନ ହୋଇଛି।"
      ],
      4: [
        "ସରକାରୀ କାର୍ଯ୍ୟାଳୟରେ ସ୍ପଷ୍ଟ ପତ୍ରାଳାପ ଓ ସଠିକ୍ ନଥିପତ୍ର ପରିଚାଳନା ଅତ୍ୟନ୍ତ ଜରୁରୀ। ଡିଜିଟାଲ୍ ବ୍ୟବସ୍ଥା କାମକୁ ସହଜ କରିଥିଲେ ମଧ୍ୟ ବନାନ ଓ ସଂଖ୍ୟାର ଶୁଦ୍ଧତା ଗୁରୁତ୍ୱପୂର୍ଣ୍ଣ।",
        "ନିୟମିତ ଅଭ୍ୟାସ ଦ୍ୱାରା ପ୍ରଶାସନିକ ଲେଖା ବିନା ତ୍ରୁଟିରେ ଦ୍ରୁତ ଗତିରେ ଟାଇପ୍ କରାଯାଇପାରିବ।"
      ],
      5: [
        "ସରକାରୀ ନିଯୁକ୍ତି ପରୀକ୍ଷାରେ ଓଡ଼ିଆ ଟାଇପିଂ ଦକ୍ଷତା ନିର୍ଦ୍ଧାରିତ ସମୟରେ ଗତି ଓ ଶୁଦ୍ଧତା ଆଧାରରେ ମୂଲ୍ୟାଙ୍କନ କରାଯାଏ। ଦଶରୁ ପନ୍ଦର ମିନିଟ୍ ପରୀକ୍ଷାରେ ଯୁକ୍ତାକ୍ଷର, ମାତ୍ରା ଓ ବିରାମ ଚିହ୍ନର ସଠିକ୍ ବ୍ୟବହାର ଭଲ ଫଳାଫଳ ଦେଇଥାଏ।"
      ]
    },
    ur: {
      1: [
        "گھر من کام نام پھل پانی ہوا روشنی گاؤں ندی وقت سچ",
        "صبح جلدی اٹھو دل لگا کر پڑھو سچ بولو اور وقت پر کام پورا کرو"
      ],
      2: [
        "صبح تمام طلبہ وقت پر امتحانی مرکز پہنچ گئے۔ انہوں نے پرسکون ذہن کے ساتھ ہدایات پڑھیں اور ٹائپنگ شروع کی۔",
        "روزانہ باقاعدہ مشق سے اردو ٹائپنگ کی رفتار اور درستگی دونوں میں نمایاں بہتری آتی ہے۔"
      ],
      3: [
        "حکم نامہ نمبر 27/2026 مورخہ 18-12-2026: تمام امیدوار صبح 10:30 بجے کمرہ نمبر 04 میں رول نمبر 390814 کے ساتھ حاضر ہوں۔",
        "مالی سال 2025-26 کے دوران موصول ہونے والی 1,150 درخواستوں میں سے 94.2 فیصد 31-03-2026 سے پہلے نمٹا دی گئیں۔"
      ],
      4: [
        "سرکاری دفاتر میں واضح خط و کتابت اور درست ریکارڈ کی حفاظت نہایت ضروری ہے۔ ڈیجیٹل نظام نے کام کو آسان بنا دیا ہے لیکن املا اور اعداد و شمار کی درستگی آج بھی سب سے اہم ہے۔",
        "مسلسل مشق سے دفتری تحریریں بغیر غلطی کے تیز رفتاری سے ٹائپ کی جا سکتی ہیں۔"
      ],
      5: [
        "سرکاری ملازمت کے امتحانات میں اردو ٹائپنگ کی مہارت کو مقررہ وقت کے اندر رفتار اور درستگی کی بنیاد پر جانچا جاتا ہے۔ دس سے پندرہ منٹ کے امتحان میں اعراب اور رموز اوقاف کا درست استعمال کامیابی کی ضمانت ہے۔"
      ]
    }
  };

  /* ------------------------------------------------------------------------
     Web Audio API Sound Synthesizer (Zero external MP3 downloads)
     ------------------------------------------------------------------------ */
  const SoundEngine = {
    ctx: null,
    mode: "soft",
    volume: 0.45,
    muted: false,
    ensureCtx() {
      if (this.mode === "off" || this.muted) return null;
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    },
    playKey(isError) {
      if (this.mode === "off" || this.muted) return;
      const ctx = this.ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const vol = Math.max(0.01, Math.min(1, this.volume));

      if (isError) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(190, now);
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.055);
        gain.gain.setValueAtTime(vol * 0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.065);
        return;
      }

      if (this.mode === "typewriter") {
        const bufSize = Math.floor(ctx.sampleRate * 0.025);
        const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < bufSize; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.25));
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buf;
        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(2200 + Math.random() * 400, now);
        filter.Q.setValueAtTime(1.8, now);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(vol * 0.35, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        noise.start(now);
      } else {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(340 + Math.random() * 40, now);
        osc.frequency.exponentialRampToValueAtTime(120, now + 0.028);
        gain.gain.setValueAtTime(vol * 0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.035);
      }
    },
    playChime() {
      if (this.mode === "off" || this.muted) return;
      const ctx = this.ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const vol = Math.max(0.01, Math.min(1, this.volume));
      [523.25, 659.25, 783.99].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        const t = now + idx * 0.09;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(vol * 0.16, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.34);
      });
    }
  };

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */
  const hasSegmenter = typeof Intl !== "undefined" && typeof Intl.Segmenter === "function";
  function segmentGraphemes(str) {
    if (!str) return [];
    if (hasSegmenter) {
      const seg = new Intl.Segmenter(undefined, { granularity: "grapheme" });
      return Array.from(seg.segment(str), (s) => s.segment);
    }
    return Array.from(str);
  }

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function saveJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (_) {}
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return String(m).padStart(2, "0") + ":" + String(r).padStart(2, "0");
  }

  /* ------------------------------------------------------------------------
     Application State
     ------------------------------------------------------------------------ */
  const savedPrefs = loadJson(STORAGE_KEY_PREFS, {
    soundMode: "soft",
    volume: 0.45,
    muted: false,
    typingThemeV3: "studio-light"
  });
  if (!savedPrefs.typingThemeV3) {
    savedPrefs.typingThemeV3 = "studio-light";
  }
  const savedProgress = loadJson(STORAGE_KEY_PROGRESS, {
    bestByLevel: {},
    bestByLevelDuration: {},
    passedLevels: []
  });
  if (!savedProgress.bestByLevelDuration) savedProgress.bestByLevelDuration = {};

  const state = {
    examPreset: "custom",
    levelId: 1,
    lang: "en",
    passageIndex: 0,
    cycleCounter: 0,
    durationSec: 180,
    userPickedDuration: false,
    backspaceAllowed: true,
    focusMode: false,
    theme: savedPrefs.typingThemeV3 || "studio-light",
    started: false,
    finished: false,
    startTimeMs: 0,
    remainingSec: 180,
    timerHandle: null,
    targetWords: [],
    typedWords: [],
    currentInput: "",
    lastRawVal: "",
    isComposing: false,
    totalKeystrokes: 0,
    correctKeystrokes: 0,
    wrongKeystrokes: 0,
    backspaceCount: 0,
    progress: savedProgress,
    history: loadJson(STORAGE_KEY_HISTORY, []),
    prefs: savedPrefs
  };

  /* ------------------------------------------------------------------------
     DOM Cache
     ------------------------------------------------------------------------ */
  const els = {};
  function cacheEls() {
    const ids = [
      "ttStudioShell", "ttExamSelect", "ttLevelSelect", "ttDurationSelect",
      "ttExamNote", "ttAdreQuickLang", "ttAdreEnBtn", "ttAdreAsBtn",
      "ttKdphCard", "ttBackspaceToggleBtn", "ttQuickThemeBtn", "ttSettingsWrap", "ttSettingsBtn",
      "ttSettingsPopover", "ttHudTimerBox", "ttHudAccBox", "ttHudErrBox",
      "ttThemeSwitcher", "ttFocusModeBtn", "ttLangSelect",
      "ttSoundMode", "ttVolume", "ttMuteBtn", "ttIndicNote", "ttSupportWrap",
      "ttTimerProgressFill", "ttTimer", "ttGrossWpm", "ttNetWpm", "ttAccuracy",
      "ttErrors", "ttBackspaces", "ttPassageDisplay", "ttTypingInput",
      "ttStartHint", "ttRestartBtn", "ttNextPassageBtn", "ttSubmitBtn",
      "ttResetProgressBtn", "ttResultPanel", "ttResultBadge", "ttSkillTier",
      "ttNewBestBadge", "ttResultTitle", "ttResultTip", "ttResNetWpm",
      "ttResGrossWpm", "ttResKdph", "ttResAccuracy", "ttAccuracyRingCircle",
      "ttAccuracyRingText", "ttTargetSpeedBarFill", "ttTargetSpeedLabel",
      "ttResTotalKeys", "ttResCorrectWrong", "ttResWordErrors", "ttResExtraMissed",
      "ttResBackspaces", "ttResTimeTaken", "ttResLangLevel", "ttResBackspaceRule",
      "ttNextLevelBtn", "ttRetryBtn", "ttDownloadCardBtn", "ttPrintReportBtn",
      "ttShareWrap", "ttTrendBars", "ttHistoryList", "ttClearHistoryBtn"
    ];
    ids.forEach((id) => {
      els[id] = document.getElementById(id);
    });
  }

  function getCurrentLevel() {
    return LEVELS.find((l) => l.id === state.levelId) || LEVELS[0];
  }

  function getCurrentLang() {
    return LANGUAGES.find((l) => l.code === state.lang) || LANGUAGES[0];
  }

  function appendNextPassageChunk() {
    const langBank = PASSAGES[state.lang] || PASSAGES.en;
    const list = langBank[state.levelId] || langBank[1];
    const text = list[(state.passageIndex + state.cycleCounter) % list.length];
    state.cycleCounter++;
    const words = text.trim().split(/\s+/);
    state.targetWords = state.targetWords.concat(words);
  }

  function buildInitialWords() {
    state.targetWords = [];
    state.cycleCounter = 0;
    while (state.targetWords.length < 180) {
      appendNextPassageChunk();
    }
  }

  /* ------------------------------------------------------------------------
     Theme & Focus Mode
     ------------------------------------------------------------------------ */
  function applyTheme(themeId) {
    const valid = THEMES.some((t) => t.id === themeId) ? themeId : "studio-light";
    state.theme = valid;
    state.prefs.typingThemeV3 = valid;
    saveJson(STORAGE_KEY_PREFS, state.prefs);

    if (els.ttStudioShell) {
      els.ttStudioShell.setAttribute("data-tt-theme", valid);
    }
    document.body.setAttribute("data-tt-page-theme", valid);

    if (els.ttQuickThemeBtn) {
      const isDark = valid === "focus-dark";
      els.ttQuickThemeBtn.textContent = isDark ? "☀️ Light" : "🌙 Dark";
      els.ttQuickThemeBtn.setAttribute("aria-pressed", isDark ? "true" : "false");
      els.ttQuickThemeBtn.title = isDark ? "Switch to Light Mode" : "Switch to Dark Mode";
    }

    if (els.ttThemeSwitcher) {
      els.ttThemeSwitcher.querySelectorAll("button[data-theme]").forEach((btn) => {
        const active = btn.getAttribute("data-theme") === valid;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      });
    }
  }

  function toggleFocusMode(forceState) {
    state.focusMode = typeof forceState === "boolean" ? forceState : !state.focusMode;
    document.body.classList.toggle("tt-focus-active", state.focusMode);
    if (els.ttStudioShell) {
      els.ttStudioShell.classList.toggle("tt-focus-mode", state.focusMode);
    }
    if (els.ttFocusModeBtn) {
      els.ttFocusModeBtn.textContent = state.focusMode ? "✕ Exit Focus" : "⛶ Focus Mode";
      els.ttFocusModeBtn.setAttribute("aria-pressed", state.focusMode ? "true" : "false");
    }
    if (els.ttTypingInput && !state.finished) {
      els.ttTypingInput.focus({ preventScroll: true });
    }
  }

  /* ------------------------------------------------------------------------
     Rendering: Exam Presets, Levels, Duration Pills, Passage, Live HUD
     ------------------------------------------------------------------------ */
  function renderExamPresets() {
    if (els.ttExamSelect) {
      if (!els.ttExamSelect.options.length) {
        EXAM_PRESETS.forEach((p) => {
          const opt = document.createElement("option");
          opt.value = p.id;
          opt.textContent = p.badge ? `${p.label} (${p.badge})` : p.label;
          els.ttExamSelect.appendChild(opt);
        });
      }
      els.ttExamSelect.value = state.examPreset;
    }
    const cur = EXAM_PRESETS.find((p) => p.id === state.examPreset) || EXAM_PRESETS[EXAM_PRESETS.length - 1];
    if (els.ttExamNote) {
      els.ttExamNote.textContent = cur.note;
    }
    if (els.ttAdreQuickLang) {
      els.ttAdreQuickLang.hidden = cur.id !== "adre";
      if (els.ttAdreEnBtn) els.ttAdreEnBtn.classList.toggle("active", state.lang === "en");
      if (els.ttAdreAsBtn) els.ttAdreAsBtn.classList.toggle("active", state.lang === "as");
    }
    if (els.ttKdphCard) {
      els.ttKdphCard.classList.toggle("tt-kdph-highlight", !!cur.highlightKdph);
    }
  }

  function applyExamPreset(examId) {
    const preset = EXAM_PRESETS.find((p) => p.id === examId) || EXAM_PRESETS[EXAM_PRESETS.length - 1];
    state.examPreset = preset.id;
    if (preset.levelId !== null) {
      state.levelId = preset.levelId;
    }
    if (preset.durationSec !== null) {
      state.durationSec = preset.durationSec;
      state.userPickedDuration = false;
    }
    const lvl = getCurrentLevel();
    state.backspaceAllowed = preset.backspaceAllowed !== null ? preset.backspaceAllowed : lvl.backspaceAllowed;
    renderExamPresets();
    renderLevelButtons();
    renderDurationPills();
    resetSession(false);
    focusTypingInput();
  }

  function renderLevelButtons() {
    if (!els.ttLevelSelect) return;
    els.ttLevelSelect.innerHTML = "";
    LEVELS.forEach((lvl) => {
      const isPassed = state.progress.passedLevels.includes(lvl.id);
      const opt = document.createElement("option");
      opt.value = String(lvl.id);
      opt.textContent = `${lvl.code} — ${lvl.badge} (${lvl.targetWpm}+ WPM)${isPassed ? " ✓" : ""}`;
      els.ttLevelSelect.appendChild(opt);
    });
    els.ttLevelSelect.value = String(state.levelId);
  }

  function renderDurationPills() {
    if (!els.ttDurationSelect) return;
    if (!els.ttDurationSelect.options.length) {
      DURATION_PILLS.forEach((d) => {
        const opt = document.createElement("option");
        opt.value = String(d.sec);
        opt.textContent = d.label;
        els.ttDurationSelect.appendChild(opt);
      });
    }
    els.ttDurationSelect.value = String(state.durationSec);
  }

  function renderPassage() {
    if (!els.ttPassageDisplay) return;
    const langObj = getCurrentLang();
    els.ttPassageDisplay.setAttribute("dir", langObj.dir);
    els.ttPassageDisplay.classList.toggle("tt-rtl", langObj.dir === "rtl");

    if (els.ttTypingInput) {
      els.ttTypingInput.setAttribute("dir", langObj.dir);
      els.ttTypingInput.classList.toggle("tt-rtl", langObj.dir === "rtl");
    }

    const activeIdx = state.typedWords.length;
    // Dynamically append fresh paragraphs so 20-30 min tests (1,500+ words) never run out
    while (state.targetWords.length - activeIdx < 100) {
      appendNextPassageChunk();
    }

    // Windowed DOM rendering around active word for zero-lag performance even at 1,500+ words
    const startIdx = Math.max(0, activeIdx - 28);
    const endIdx = Math.min(state.targetWords.length, activeIdx + 92);
    const frag = document.createDocumentFragment();

    if (startIdx > 0) {
      const ellipsis = document.createElement("span");
      ellipsis.className = "tt-word tt-word-past-marker";
      ellipsis.textContent = "… ";
      frag.appendChild(ellipsis);
    }

    for (let i = startIdx; i < endIdx; i++) {
      const targetWord = state.targetWords[i];
      const wordSpan = document.createElement("span");
      wordSpan.className = "tt-word";

      if (i < activeIdx) {
        const typed = state.typedWords[i] || "";
        wordSpan.classList.add(typed === targetWord ? "tt-word-ok" : "tt-word-err");
        wordSpan.textContent = targetWord;
      } else if (i === activeIdx) {
        wordSpan.classList.add("tt-word-active");
        wordSpan.id = "ttActiveWord";
        const targetGraphemes = segmentGraphemes(targetWord);
        const typedGraphemes = segmentGraphemes(state.currentInput);

        targetGraphemes.forEach((ch, gIdx) => {
          const chSpan = document.createElement("span");
          if (gIdx < typedGraphemes.length) {
            chSpan.className = typedGraphemes[gIdx] === ch ? "tt-ch-ok" : "tt-ch-err";
          } else if (gIdx === typedGraphemes.length) {
            chSpan.className = "tt-ch-curr";
          }
          chSpan.textContent = ch;
          wordSpan.appendChild(chSpan);
        });

        if (typedGraphemes.length > targetGraphemes.length) {
          const extra = document.createElement("span");
          extra.className = "tt-ch-extra";
          extra.textContent = typedGraphemes.slice(targetGraphemes.length).join("");
          wordSpan.appendChild(extra);
        }
        if (typedGraphemes.length >= targetGraphemes.length) {
          const caretEnd = document.createElement("span");
          caretEnd.className = "tt-caret-end";
          wordSpan.appendChild(caretEnd);
        }
      } else {
        wordSpan.textContent = targetWord;
      }

      frag.appendChild(wordSpan);
      frag.appendChild(document.createTextNode(" "));
    }

    els.ttPassageDisplay.innerHTML = "";
    els.ttPassageDisplay.appendChild(frag);
    scrollActiveWordIntoView();
  }

  function scrollActiveWordIntoView() {
    const active = document.getElementById("ttActiveWord");
    const wrap = els.ttPassageDisplay;
    if (!active || !wrap) return;
    const activeTop = active.offsetTop;
    const wrapHeight = wrap.clientHeight;
    const desiredScroll = Math.max(0, activeTop - wrapHeight * 0.34);
    if (Math.abs(wrap.scrollTop - desiredScroll) > 10) {
      wrap.scrollTop = desiredScroll;
    }
  }

  function computeMetrics() {
    const elapsedSec = state.started
      ? Math.max(1, (Date.now() - state.startTimeMs) / 1000)
      : 0;
    const elapsedMin = elapsedSec > 0 ? elapsedSec / 60 : 0;

    let wordErrors = 0;
    let completedTypedChars = 0;
    let extraMissedChars = 0;

    for (let i = 0; i < state.typedWords.length; i++) {
      const target = state.targetWords[i] || "";
      const typed = state.typedWords[i] || "";
      completedTypedChars += typed.length + 1;
      if (typed !== target) {
        wordErrors++;
        extraMissedChars += Math.abs(segmentGraphemes(target).length - segmentGraphemes(typed).length);
      }
    }

    const totalTypedChars = completedTypedChars + state.currentInput.length;
    const grossWpm = elapsedMin > 0 ? Math.round((totalTypedChars / 5) / elapsedMin) : 0;
    const netWpm = elapsedMin > 0 ? Math.max(0, Math.round(((totalTypedChars / 5) - wordErrors) / elapsedMin)) : 0;
    const kdph = elapsedSec > 0 ? Math.round((state.totalKeystrokes / elapsedSec) * 3600) : 0;
    const accuracy = state.totalKeystrokes > 0
      ? Math.max(0, Math.min(100, Math.round((state.correctKeystrokes / state.totalKeystrokes) * 100)))
      : 100;

    return {
      elapsedSec,
      grossWpm,
      netWpm,
      kdph,
      accuracy,
      wordErrors,
      extraMissedChars,
      totalKeystrokes: state.totalKeystrokes,
      correctKeys: state.correctKeystrokes,
      wrongKeys: state.wrongKeystrokes,
      backspaces: state.backspaceCount
    };
  }

  function updateTimerBar() {
    if (!els.ttTimerProgressFill) return;
    const pct = state.durationSec > 0 ? Math.max(0, Math.min(100, (state.remainingSec / state.durationSec) * 100)) : 100;
    els.ttTimerProgressFill.style.width = pct.toFixed(1) + "%";
    els.ttTimerProgressFill.classList.remove("warn-amber", "warn-rose");
    if (state.started && state.remainingSec <= 30) {
      els.ttTimerProgressFill.classList.add("warn-rose");
    } else if (state.started && pct <= 20) {
      els.ttTimerProgressFill.classList.add("warn-amber");
    }
  }

  function updateLiveBar() {
    const m = computeMetrics();
    if (els.ttTimer) els.ttTimer.textContent = formatTime(state.remainingSec);
    if (els.ttGrossWpm) els.ttGrossWpm.textContent = String(m.grossWpm);
    if (els.ttNetWpm) els.ttNetWpm.textContent = String(m.netWpm);
    if (els.ttAccuracy) els.ttAccuracy.textContent = m.accuracy + "%";
    if (els.ttErrors) els.ttErrors.textContent = String(m.wordErrors);
    if (els.ttBackspaces) els.ttBackspaces.textContent = String(m.backspaces);

    if (els.ttHudTimerBox) {
      const pct = state.durationSec > 0 ? (state.remainingSec / state.durationSec) * 100 : 100;
      els.ttHudTimerBox.classList.toggle("hud-warn-rose", state.started && state.remainingSec <= 30);
      els.ttHudTimerBox.classList.toggle("hud-warn-amber", state.started && state.remainingSec > 30 && pct <= 20);
    }
    if (els.ttHudAccBox) {
      els.ttHudAccBox.classList.toggle("hud-warn-rose", state.totalKeystrokes > 0 && m.accuracy < 85);
      els.ttHudAccBox.classList.toggle("hud-warn-amber", state.totalKeystrokes > 0 && m.accuracy >= 85 && m.accuracy < 92);
    }
    if (els.ttHudErrBox) {
      els.ttHudErrBox.classList.toggle("hud-has-errors", m.wordErrors > 0);
    }
    if (els.ttBackspaceToggleBtn) {
      els.ttBackspaceToggleBtn.textContent = state.backspaceAllowed ? "Backspace: ON" : "Backspace: LOCKED";
      els.ttBackspaceToggleBtn.className = "tt-bs-btn " + (state.backspaceAllowed ? "on" : "locked");
      els.ttBackspaceToggleBtn.setAttribute("aria-pressed", state.backspaceAllowed ? "true" : "false");
    }
    updateTimerBar();
  }

  /* ------------------------------------------------------------------------
     Session Lifecycle
     ------------------------------------------------------------------------ */
  function resetSession(keepPassage) {
    if (state.timerHandle) {
      clearInterval(state.timerHandle);
      state.timerHandle = null;
    }

    if (els.ttStudioShell) {
      els.ttStudioShell.classList.remove("tt-is-typing");
    }

    state.started = false;
    state.finished = false;
    state.startTimeMs = 0;
    state.remainingSec = state.durationSec;
    state.typedWords = [];
    state.currentInput = "";
    state.lastRawVal = "";
    state.totalKeystrokes = 0;
    state.correctKeystrokes = 0;
    state.wrongKeystrokes = 0;
    state.backspaceCount = 0;

    if (!keepPassage) {
      buildInitialWords();
    }

    if (els.ttTypingInput) {
      els.ttTypingInput.value = "";
      els.ttTypingInput.disabled = false;
    }
    if (els.ttResultPanel) els.ttResultPanel.hidden = true;
    if (els.ttStartHint) els.ttStartHint.hidden = false;

    renderPassage();
    updateLiveBar();
  }

  function selectLevel(id) {
    state.levelId = id;
    const lvl = getCurrentLevel();
    if (!state.userPickedDuration) {
      state.durationSec = lvl.defaultDurationSec;
    }
    state.backspaceAllowed = lvl.backspaceAllowed;
    renderLevelButtons();
    renderDurationPills();
    resetSession(false);
    focusTypingInput();
  }

  function startTimerIfNeeded() {
    if (state.started || state.finished) return;
    state.started = true;
    state.startTimeMs = Date.now();
    if (els.ttStartHint) els.ttStartHint.hidden = true;
    if (els.ttStudioShell) els.ttStudioShell.classList.add("tt-is-typing");

    state.timerHandle = setInterval(() => {
      const elapsed = Math.floor((Date.now() - state.startTimeMs) / 1000);
      state.remainingSec = Math.max(0, state.durationSec - elapsed);
      updateLiveBar();
      if (state.remainingSec <= 0) {
        finishTest();
      }
    }, 250);
  }

  function focusTypingInput() {
    if (els.ttTypingInput && !state.finished) {
      els.ttTypingInput.focus({ preventScroll: true });
    }
  }

  function handleKeyDown(e) {
    if (state.finished) return;
    if (e.key === "Backspace" || e.key === "Delete") {
      if (!state.backspaceAllowed) {
        e.preventDefault();
        SoundEngine.playKey(true);
        return;
      }
      if (state.started && state.lastRawVal.length > 0) {
        state.backspaceCount++;
      }
    }
  }

  function processTextareaValue(rawVal) {
    if (state.finished) return;
    let normalized = rawVal.replace(/\r?\n/g, " ");

    // If Backspace is locked in strict exam mode, disallow shrinking text
    if (!state.backspaceAllowed && normalized.length < state.lastRawVal.length) {
      normalized = state.lastRawVal;
      if (els.ttTypingInput) els.ttTypingInput.value = normalized;
      SoundEngine.playKey(true);
      return;
    }

    if (normalized.length > 0) {
      startTimerIfNeeded();
    }

    // Detect newly added characters for sound & keystroke accuracy
    const prevG = segmentGraphemes(state.lastRawVal);
    const nextG = segmentGraphemes(normalized);

    if (normalized.endsWith(" ")) {
      const tokens = normalized.trim() ? normalized.trim().split(/\s+/) : [];
      if (tokens.length > state.typedWords.length) {
        const justCommitted = tokens[tokens.length - 1];
        const target = state.targetWords[state.typedWords.length] || "";
        state.totalKeystrokes++;
        if (justCommitted === target) {
          state.correctKeystrokes++;
          SoundEngine.playKey(false);
        } else {
          state.wrongKeystrokes++;
          SoundEngine.playKey(true);
        }
      }
      state.typedWords = tokens;
      state.currentInput = "";
    } else {
      const parts = normalized.split(/\s+/);
      const curr = parts.pop() || "";
      const committed = parts.filter(Boolean);
      state.typedWords = committed;
      state.currentInput = curr;

      if (nextG.length > prevG.length) {
        const targetWord = state.targetWords[state.typedWords.length] || "";
        const targetG = segmentGraphemes(targetWord);
        const currG = segmentGraphemes(curr);
        const idx = currG.length - 1;
        const isOk = idx >= 0 && idx < targetG.length && currG[idx] === targetG[idx];
        state.totalKeystrokes++;
        if (isOk) {
          state.correctKeystrokes++;
          SoundEngine.playKey(false);
        } else {
          state.wrongKeystrokes++;
          SoundEngine.playKey(true);
        }
      }
    }

    state.lastRawVal = normalized;
    if (els.ttTypingInput) {
      els.ttTypingInput.scrollTop = els.ttTypingInput.scrollHeight;
    }

    renderPassage();
    updateLiveBar();
  }

  function getSkillTier(netWpm) {
    if (netWpm >= 50) return "Exam Ready";
    if (netWpm >= 35) return "Pro";
    if (netWpm >= 20) return "Steady";
    return "Beginner";
  }

  function getActionableTip(m, requiredWpm, targetAcc, passed) {
    if (m.accuracy < targetAcc) {
      return `Focus on hitting ${targetAcc}%+ accuracy before pushing speed — slow down slightly on punctuation and complex words.`;
    }
    if (m.netWpm < requiredWpm) {
      return `Your accuracy is solid (${m.accuracy}%). Maintain a steady rhythm without pausing between words to reach ${requiredWpm}+ Net WPM.`;
    }
    if (passed) {
      return "Strong balance of speed and accuracy! Try the next level or switch to 15–30 Min Exam Mock mode.";
    }
    return "Keep practicing daily in 10–15 minute sessions for consistent exam-hall confidence.";
  }

  function finishTest() {
    if (state.finished) return;
    state.finished = true;
    if (state.timerHandle) {
      clearInterval(state.timerHandle);
      state.timerHandle = null;
    }
    if (els.ttTypingInput) els.ttTypingInput.disabled = true;
    if (els.ttStudioShell) els.ttStudioShell.classList.remove("tt-is-typing");
    if (state.focusMode) toggleFocusMode(false);

    const m = computeMetrics();
    const lvl = getCurrentLevel();
    const langObj = getCurrentLang();
    const requiredWpm = (lvl.id === 5 && langObj.indic && lvl.targetWpmHindi)
      ? lvl.targetWpmHindi
      : lvl.targetWpm;
    const passed = m.netWpm >= requiredWpm && m.accuracy >= lvl.targetAcc;

    const comboKey = `${lvl.id}_${state.durationSec}`;
    const prevComboBest = state.progress.bestByLevelDuration[comboKey];
    const isNewPersonalBest = m.totalKeystrokes > 0 && (!prevComboBest || m.netWpm > prevComboBest.netWpm);
    if (isNewPersonalBest) {
      state.progress.bestByLevelDuration[comboKey] = { netWpm: m.netWpm, accuracy: m.accuracy };
    }

    const prevLvlBest = state.progress.bestByLevel[lvl.id];
    if (!prevLvlBest || m.netWpm > prevLvlBest.netWpm) {
      state.progress.bestByLevel[lvl.id] = { netWpm: m.netWpm, accuracy: m.accuracy };
    }
    if (passed && !state.progress.passedLevels.includes(lvl.id)) {
      state.progress.passedLevels.push(lvl.id);
    }
    saveJson(STORAGE_KEY_PROGRESS, state.progress);

    state.history.unshift({
      ts: new Date().toISOString(),
      levelId: lvl.id,
      levelName: lvl.code,
      durationMin: Math.round(state.durationSec / 60),
      lang: langObj.name,
      netWpm: m.netWpm,
      grossWpm: m.grossWpm,
      kdph: m.kdph,
      accuracy: m.accuracy,
      passed
    });
    state.history = state.history.slice(0, 10);
    saveJson(STORAGE_KEY_HISTORY, state.history);

    SoundEngine.playChime();
    renderLevelButtons();
    renderHistory();
    renderTrendBars();
    showResultPanel(m, lvl, langObj, requiredWpm, passed, isNewPersonalBest);
  }

  function showResultPanel(m, lvl, langObj, requiredWpm, passed, isNewPersonalBest) {
    if (!els.ttResultPanel) return;
    els.ttResultPanel.hidden = false;
    els.ttResultPanel.classList.toggle("is-passed", passed);

    if (els.ttResultBadge) {
      els.ttResultBadge.textContent = passed ? "PASSED" : "KEEP PRACTICING";
      els.ttResultBadge.className = "tt-result-badge " + (passed ? "pass" : "practice");
    }
    if (els.ttSkillTier) {
      els.ttSkillTier.textContent = `Tier: ${getSkillTier(m.netWpm)}`;
    }
    if (els.ttNewBestBadge) {
      els.ttNewBestBadge.hidden = !isNewPersonalBest;
    }
    if (els.ttResultTitle) {
      els.ttResultTitle.textContent = `${lvl.name} • ${langObj.native} (${Math.round(state.durationSec / 60)} Min)`;
    }
    if (els.ttResultTip) {
      els.ttResultTip.textContent = getActionableTip(m, requiredWpm, lvl.targetAcc, passed);
    }

    if (els.ttResNetWpm) els.ttResNetWpm.textContent = String(m.netWpm);
    if (els.ttResGrossWpm) els.ttResGrossWpm.textContent = String(m.grossWpm);
    if (els.ttResKdph) els.ttResKdph.textContent = m.kdph.toLocaleString();
    if (els.ttResAccuracy) els.ttResAccuracy.textContent = m.accuracy + "%";

    // SVG Accuracy Ring (r=42, circumference ~ 263.89)
    if (els.ttAccuracyRingCircle) {
      const circ = 263.89;
      const offset = circ - (circ * m.accuracy) / 100;
      els.ttAccuracyRingCircle.style.strokeDashoffset = String(offset);
      els.ttAccuracyRingCircle.style.stroke = m.accuracy >= 95 ? "#16a34a" : m.accuracy >= 85 ? "#d97706" : "#dc2626";
    }
    if (els.ttAccuracyRingText) {
      els.ttAccuracyRingText.textContent = m.accuracy + "%";
    }

    // Target Speed vs Your Speed Bar
    if (els.ttTargetSpeedBarFill) {
      const pct = Math.min(100, Math.round((m.netWpm / Math.max(1, requiredWpm)) * 100));
      els.ttTargetSpeedBarFill.style.width = pct + "%";
      els.ttTargetSpeedBarFill.style.background = m.netWpm >= requiredWpm ? "#16a34a" : "#0284c7";
    }
    if (els.ttTargetSpeedLabel) {
      els.ttTargetSpeedLabel.textContent = `${m.netWpm} WPM vs ${requiredWpm} WPM Target`;
    }

    if (els.ttResTotalKeys) els.ttResTotalKeys.textContent = String(m.totalKeystrokes);
    if (els.ttResCorrectWrong) els.ttResCorrectWrong.textContent = `${m.correctKeys} / ${m.wrongKeys}`;
    if (els.ttResWordErrors) els.ttResWordErrors.textContent = String(m.wordErrors);
    if (els.ttResExtraMissed) els.ttResExtraMissed.textContent = String(m.extraMissedChars);
    if (els.ttResBackspaces) els.ttResBackspaces.textContent = String(m.backspaces);
    if (els.ttResTimeTaken) els.ttResTimeTaken.textContent = `${formatTime(Math.round(m.elapsedSec))} / ${Math.round(state.durationSec / 60)}m`;
    if (els.ttResLangLevel) els.ttResLangLevel.textContent = `${langObj.name} (${lvl.code})`;
    if (els.ttResBackspaceRule) els.ttResBackspaceRule.textContent = state.backspaceAllowed ? "Allowed" : "Strict Locked";

    if (els.ttNextLevelBtn) {
      els.ttNextLevelBtn.hidden = lvl.id >= LEVELS.length;
    }

    if (els.ttShareWrap && window.SC_UX && typeof window.SC_UX.showWhatsAppShare === "function") {
      window.SC_UX.showWhatsAppShare(
        els.ttShareWrap,
        `JapiKit Typing Speed Test (${m.netWpm} Net WPM, ${m.accuracy}% accuracy, ${m.kdph.toLocaleString()} KDPH)`
      );
    }

    state.lastResult = { m, lvl, langObj, requiredWpm, passed, isNewPersonalBest };
    els.ttResultPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  /* ------------------------------------------------------------------------
     HD Certificate PNG Scorecard (HTML5 Canvas)
     ------------------------------------------------------------------------ */
  function downloadScoreCardPng() {
    if (!state.lastResult) return;
    const { m, lvl, langObj, passed } = state.lastResult;
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 675;
    const ctx = canvas.getContext("2d");

    // Soft studio background
    const grad = ctx.createLinearGradient(0, 0, 1200, 675);
    grad.addColorStop(0, "#ecfdf5");
    grad.addColorStop(0.5, "#f0f9ff");
    grad.addColorStop(1, "#ffffff");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1200, 675);

    // Outer & inner certificate frames
    ctx.strokeStyle = "#163300";
    ctx.lineWidth = 5;
    ctx.strokeRect(24, 24, 1152, 627);
    ctx.strokeStyle = "#bae6fd";
    ctx.lineWidth = 2;
    ctx.strokeRect(36, 36, 1128, 603);

    // JapiKit emblem + Header
    ctx.fillStyle = "#163300";
    ctx.fillRect(64, 62, 48, 48);
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 24px Inter, Arial, sans-serif";
    ctx.fillText("JK", 72, 95);

    ctx.fillStyle = "#0f172a";
    ctx.font = "800 32px Inter, Arial, sans-serif";
    ctx.fillText("JapiKit Typing Skill Certificate", 128, 92);

    ctx.fillStyle = "#475569";
    ctx.font = "600 19px Inter, Arial, sans-serif";
    ctx.fillText(
      `${lvl.name}  •  ${langObj.name} (${langObj.native})  •  ${Math.round(state.durationSec / 60)} Min Mode`,
      64,
      146
    );

    // Status pill
    ctx.fillStyle = passed ? "#dcfce7" : "#fef3c7";
    ctx.fillRect(910, 64, 224, 46);
    ctx.fillStyle = passed ? "#14532d" : "#92400e";
    ctx.font = "800 18px Inter, Arial, sans-serif";
    ctx.fillText(passed ? "STATUS: PASSED" : "KEEP PRACTICING", 936, 93);

    // 4 Primary KPI boxes
    const cards = [
      { label: "NET WPM", val: String(m.netWpm) },
      { label: "ACCURACY", val: m.accuracy + "%" },
      { label: "KDPH", val: m.kdph.toLocaleString() },
      { label: "GROSS WPM", val: String(m.grossWpm) }
    ];
    cards.forEach((c, idx) => {
      const x = 64 + idx * 272;
      const y = 190;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(x, y, 250, 152);
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, 250, 152);

      ctx.fillStyle = "#64748b";
      ctx.font = "700 15px Inter, Arial, sans-serif";
      ctx.fillText(c.label, x + 22, y + 42);

      ctx.fillStyle = "#0f172a";
      ctx.font = "800 46px Inter, Arial, sans-serif";
      ctx.fillText(c.val, x + 22, y + 112);
    });

    // Breakdown strip
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(64, 382, 1070, 126);
    ctx.strokeStyle = "#e2e8f0";
    ctx.strokeRect(64, 382, 1070, 126);

    ctx.fillStyle = "#1e293b";
    ctx.font = "600 18px Inter, Arial, sans-serif";
    ctx.fillText(
      `Total Keystrokes: ${m.totalKeystrokes}   |   Correct Keys: ${m.correctKeys}   |   Wrong Keys: ${m.wrongKeys}   |   Word Errors: ${m.wordErrors}`,
      88,
      432
    );
    ctx.fillText(
      `Backspaces Used: ${m.backspaces} (${state.backspaceAllowed ? "Allowed" : "Strict Locked"})   |   Time Taken: ${formatTime(Math.round(m.elapsedSec))}   |   Tier: ${getSkillTier(m.netWpm)}`,
      88,
      474
    );

    ctx.fillStyle = "#64748b";
    ctx.font = "500 15px Inter, Arial, sans-serif";
    ctx.fillText("100% Client-Side Practice Certificate • https://japikit.com/typing-speed-test/", 64, 596);
    ctx.fillText(`Issued: ${new Date().toLocaleDateString()}`, 985, 596);

    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `japikit-typing-certificate-${lvl.code.toLowerCase()}-${m.netWpm}wpm.png`;
    a.click();
  }

  /* ------------------------------------------------------------------------
     History & Trend Bars
     ------------------------------------------------------------------------ */
  function renderTrendBars() {
    if (!els.ttTrendBars) return;
    els.ttTrendBars.innerHTML = "";
    const recent = state.history.slice(0, 10).reverse();
    if (!recent.length) {
      els.ttTrendBars.textContent = "Complete a session to see your 10-attempt WPM trend.";
      return;
    }
    const maxWpm = Math.max(40, ...recent.map((r) => r.netWpm));
    recent.forEach((r) => {
      const col = document.createElement("div");
      col.className = "tt-trend-col";
      col.title = `${r.levelName} (${r.lang}): ${r.netWpm} WPM, ${r.accuracy}% acc`;

      const val = document.createElement("span");
      val.className = "tt-trend-val";
      val.textContent = String(r.netWpm);

      const bar = document.createElement("div");
      bar.className = "tt-trend-bar " + (r.passed ? "pass" : "prac");
      bar.style.height = Math.max(14, Math.round((r.netWpm / maxWpm) * 68)) + "px";

      const lbl = document.createElement("span");
      lbl.className = "tt-trend-lbl";
      lbl.textContent = r.levelName;

      col.append(val, bar, lbl);
      els.ttTrendBars.appendChild(col);
    });
  }

  function renderHistory() {
    if (!els.ttHistoryList) return;
    els.ttHistoryList.innerHTML = "";
    if (!state.history.length) {
      const empty = document.createElement("div");
      empty.className = "tt-history-empty";
      empty.textContent = "No completed attempts yet. Start typing above to record your first score locally.";
      els.ttHistoryList.appendChild(empty);
      return;
    }
    state.history.forEach((item) => {
      const row = document.createElement("div");
      row.className = "tt-history-row";
      const left = document.createElement("span");
      const durLabel = item.durationMin ? `${item.durationMin}m` : "";
      left.textContent = `${item.levelName} ${durLabel} • ${item.lang} — ${item.netWpm} WPM (${item.accuracy}% acc, ${item.kdph.toLocaleString()} KDPH)`;
      const right = document.createElement("span");
      right.className = item.passed ? "tt-hist-pass" : "tt-hist-prac";
      right.textContent = item.passed ? "Passed" : "Practice";
      row.append(left, right);
      els.ttHistoryList.appendChild(row);
    });
  }

  function renderSupportPlaceholder() {
    if (!els.ttSupportWrap) return;
    if (!SUPPORT_CONFIG.enabled || !SUPPORT_CONFIG.url) {
      els.ttSupportWrap.hidden = true;
      return;
    }
    els.ttSupportWrap.hidden = false;
    const link = els.ttSupportWrap.querySelector("a");
    if (link) {
      link.href = SUPPORT_CONFIG.url;
      link.textContent = SUPPORT_CONFIG.label;
    }
  }

  /* ------------------------------------------------------------------------
     Initialization
     ------------------------------------------------------------------------ */
  function init() {
    cacheEls();
    if (!els.ttPassageDisplay) return;

    // Theme switcher + quick Moon/Sun toggle
    applyTheme(state.theme);
    if (els.ttQuickThemeBtn) {
      els.ttQuickThemeBtn.addEventListener("click", () => {
        applyTheme(state.theme === "focus-dark" ? "studio-light" : "focus-dark");
        focusTypingInput();
      });
    }
    applyTheme(state.theme);
    if (els.ttThemeSwitcher) {
      els.ttThemeSwitcher.querySelectorAll("button[data-theme]").forEach((btn) => {
        btn.addEventListener("click", () => {
          applyTheme(btn.getAttribute("data-theme"));
          focusTypingInput();
        });
      });
    }

    // Focus mode
    if (els.ttFocusModeBtn) {
      els.ttFocusModeBtn.addEventListener("click", () => toggleFocusMode());
    }
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && state.focusMode) {
        toggleFocusMode(false);
      }
    });

    // Resolve page default language from data-default-lang (overrides any stale state)
    const rawDefaultLang = (els.ttStudioShell && els.ttStudioShell.getAttribute("data-default-lang")) || document.documentElement.getAttribute("lang") || "en";
    const normDefaultLang = rawDefaultLang.toLowerCase().split("-")[0].trim();
    if (LANGUAGES.some((l) => l.code === normDefaultLang)) {
      state.lang = normDefaultLang;
    }

    // Language dropdown
    if (els.ttLangSelect) {
      els.ttLangSelect.innerHTML = "";
      LANGUAGES.forEach((l) => {
        const opt = document.createElement("option");
        opt.value = l.code;
        opt.textContent = `${l.name} (${l.native})`;
        els.ttLangSelect.appendChild(opt);
      });
      els.ttLangSelect.value = state.lang;
      const initLangObj = getCurrentLang();
      if (els.ttIndicNote) els.ttIndicNote.hidden = !initLangObj.indic;
      els.ttLangSelect.addEventListener("change", () => {
        state.lang = els.ttLangSelect.value;
        const langObj = getCurrentLang();
        if (els.ttIndicNote) els.ttIndicNote.hidden = !langObj.indic;
        resetSession(false);
        focusTypingInput();
      });
    }

    // Sound preferences
    SoundEngine.mode = state.prefs.soundMode || "soft";
    SoundEngine.volume = typeof state.prefs.volume === "number" ? state.prefs.volume : 0.45;
    SoundEngine.muted = !!state.prefs.muted;

    if (els.ttSoundMode) {
      els.ttSoundMode.value = SoundEngine.mode;
      els.ttSoundMode.addEventListener("change", () => {
        SoundEngine.mode = els.ttSoundMode.value;
        state.prefs.soundMode = SoundEngine.mode;
        saveJson(STORAGE_KEY_PREFS, state.prefs);
        SoundEngine.playKey(false);
        focusTypingInput();
      });
    }
    if (els.ttVolume) {
      els.ttVolume.value = String(Math.round(SoundEngine.volume * 100));
      els.ttVolume.addEventListener("input", () => {
        SoundEngine.volume = Number(els.ttVolume.value) / 100;
        state.prefs.volume = SoundEngine.volume;
        saveJson(STORAGE_KEY_PREFS, state.prefs);
      });
    }
    if (els.ttMuteBtn) {
      const syncMuteUi = () => {
        els.ttMuteBtn.textContent = SoundEngine.muted ? "🔇 Unmute" : "🔊 Mute";
        els.ttMuteBtn.setAttribute("aria-pressed", SoundEngine.muted ? "true" : "false");
      };
      syncMuteUi();
      els.ttMuteBtn.addEventListener("click", () => {
        SoundEngine.muted = !SoundEngine.muted;
        state.prefs.muted = SoundEngine.muted;
        saveJson(STORAGE_KEY_PREFS, state.prefs);
        syncMuteUi();
        focusTypingInput();
      });
    }

    // Exam, Level, Duration dropdown listeners
    if (els.ttExamSelect) {
      els.ttExamSelect.addEventListener("change", () => applyExamPreset(els.ttExamSelect.value));
    }
    if (els.ttLevelSelect) {
      els.ttLevelSelect.addEventListener("change", () => selectLevel(Number(els.ttLevelSelect.value)));
    }
    if (els.ttDurationSelect) {
      els.ttDurationSelect.addEventListener("change", () => {
        state.durationSec = Number(els.ttDurationSelect.value) || 180;
        state.userPickedDuration = true;
        resetSession(false);
        focusTypingInput();
      });
    }

    // Settings popover open/close (outside click + Esc)
    if (els.ttSettingsBtn && els.ttSettingsPopover) {
      const closePopover = () => {
        els.ttSettingsPopover.hidden = true;
        els.ttSettingsBtn.setAttribute("aria-expanded", "false");
      };
      els.ttSettingsBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const willOpen = els.ttSettingsPopover.hidden;
        els.ttSettingsPopover.hidden = !willOpen;
        els.ttSettingsBtn.setAttribute("aria-expanded", willOpen ? "true" : "false");
      });
      document.addEventListener("click", (e) => {
        if (!els.ttSettingsPopover.hidden && els.ttSettingsWrap && !els.ttSettingsWrap.contains(e.target)) {
          closePopover();
        }
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && !els.ttSettingsPopover.hidden) {
          closePopover();
        }
      });
    }

    // Backspace pill toggle button
    if (els.ttBackspaceToggleBtn) {
      els.ttBackspaceToggleBtn.addEventListener("click", () => {
        state.backspaceAllowed = !state.backspaceAllowed;
        updateLiveBar();
        focusTypingInput();
      });
    }

    const switchQuickLang = (code) => {
      state.lang = code;
      if (els.ttLangSelect) els.ttLangSelect.value = code;
      const langObj = getCurrentLang();
      if (els.ttIndicNote) els.ttIndicNote.hidden = !langObj.indic;
      renderExamPresets();
      resetSession(false);
      focusTypingInput();
    };
    if (els.ttAdreEnBtn) {
      els.ttAdreEnBtn.addEventListener("click", () => switchQuickLang("en"));
    }
    if (els.ttAdreAsBtn) {
      els.ttAdreAsBtn.addEventListener("click", () => switchQuickLang("as"));
    }

    // Split-view textarea input handlers (with IME composition support)
    els.ttPassageDisplay.addEventListener("click", focusTypingInput);
    if (els.ttTypingInput) {
      els.ttTypingInput.addEventListener("keydown", handleKeyDown);
      els.ttTypingInput.addEventListener("compositionstart", () => {
        state.isComposing = true;
      });
      els.ttTypingInput.addEventListener("compositionend", (e) => {
        state.isComposing = false;
        processTextareaValue(e.target.value);
      });
      els.ttTypingInput.addEventListener("input", (e) => {
        if (state.isComposing) return;
        processTextareaValue(e.target.value);
      });
    }

    // Action buttons
    if (els.ttRestartBtn) {
      els.ttRestartBtn.addEventListener("click", () => {
        resetSession(true);
        focusTypingInput();
      });
    }
    if (els.ttNextPassageBtn) {
      els.ttNextPassageBtn.addEventListener("click", () => {
        state.passageIndex++;
        resetSession(false);
        focusTypingInput();
      });
    }
    if (els.ttSubmitBtn) {
      els.ttSubmitBtn.addEventListener("click", () => {
        if (!state.started) {
          state.started = true;
          state.startTimeMs = Date.now() - 1000;
        }
        finishTest();
      });
    }
    if (els.ttRetryBtn) {
      els.ttRetryBtn.addEventListener("click", () => {
        resetSession(true);
        focusTypingInput();
      });
    }
    if (els.ttNextLevelBtn) {
      els.ttNextLevelBtn.addEventListener("click", () => {
        if (state.levelId < LEVELS.length) {
          selectLevel(state.levelId + 1);
        }
      });
    }
    if (els.ttDownloadCardBtn) {
      els.ttDownloadCardBtn.addEventListener("click", downloadScoreCardPng);
    }
    if (els.ttPrintReportBtn) {
      els.ttPrintReportBtn.addEventListener("click", () => window.print());
    }
    if (els.ttResetProgressBtn) {
      els.ttResetProgressBtn.addEventListener("click", () => {
        state.progress = { bestByLevel: {}, bestByLevelDuration: {}, passedLevels: [] };
        saveJson(STORAGE_KEY_PROGRESS, state.progress);
        renderLevelButtons();
      });
    }
    if (els.ttClearHistoryBtn) {
      els.ttClearHistoryBtn.addEventListener("click", () => {
        state.history = [];
        saveJson(STORAGE_KEY_HISTORY, state.history);
        renderHistory();
        renderTrendBars();
      });
    }

    renderSupportPlaceholder();
    renderHistory();
    renderTrendBars();

    // Check URL ?exam= parameter for direct exam preset pre-selection
    let initialExam = "custom";
    try {
      const params = new URLSearchParams(window.location.search);
      const qExam = (params.get("exam") || "").toLowerCase().trim();
      if (EXAM_PRESETS.some((p) => p.id === qExam)) {
        initialExam = qExam;
      }
    } catch (_) {}

    if (initialExam !== "custom") {
      applyExamPreset(initialExam);
    } else {
      renderExamPresets();
      selectLevel(1);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
