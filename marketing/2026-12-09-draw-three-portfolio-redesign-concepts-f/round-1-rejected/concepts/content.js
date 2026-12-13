/*
 * PROPOSAL CONTENT — every string below is copied from the live portfolio's
 * src/data/content.ts (repo commit 7a83471). Nothing here is new copy except
 * the "proposal" labels and the clearly marked layout headings.
 * Employers appear as plain text only: no logos or employer imagery.
 */
window.PORTFOLIO = {
  email: "rayantaj2016@gmail.com",
  linkedin: "https://www.linkedin.com/in/rayantaj",
  developer: "https://apps.apple.com/sa/developer/rayan-taj/id1663625791",
  apps: [
    { id: "run4milk", name: "Run4Milk", year: "2026", url: "https://apps.apple.com/sa/app/run4milk/id6757766195",
      genre: { en: "Productivity", ar: "الإنتاجية" },
      subtitle: { en: "AI powered shared grocery list", ar: "قائمة بقالة مشتركة بالذكاء الاصطناعي" },
      summary: { en: "Create lists, invite others, and let AI help you shop smarter — even when you're apart.",
                 ar: "أنشئ القوائم، وادعُ غيرك، ودع الذكاء الاصطناعي يساعدك على التسوق بذكاء حتى وأنتم متباعدون." },
      tags: ["SwiftUI", "Firebase", "WidgetKit", "Speech", "RTL"] },
    { id: "the-nook", name: "The Nook - Journal", year: "2026", url: "https://apps.apple.com/sa/app/the-nook-journal/id6759346449",
      genre: { en: "Health & Fitness", ar: "الصحة واللياقة" },
      subtitle: { en: "Private journaling sanctuary", ar: "ملاذ خاص لكتابة اليوميات" },
      summary: { en: "Daily writing, mood, photos, and voice notes, locked with Face ID. Data stays on the device. English and Arabic.",
                 ar: "كتابة يومية ومزاج وصور وملاحظات صوتية، مع قفل Face ID. البيانات تبقى على الجهاز. بالعربية والإنجليزية." },
      tags: ["Face ID", "On-device", "RTL"] },
    { id: "just-for-meee", name: "just for meee", year: "2026", url: "https://apps.apple.com/sa/app/just-for-meee/id6760918634",
      genre: { en: "Lifestyle", ar: "نمط الحياة" },
      subtitle: { en: "Your Personal Wishlist", ar: "قائمة أمنياتك الشخصية" },
      summary: { en: "Save wishes from any app, organize them into spaces, and keep titles, images, and notes on the device.",
                 ar: "احفظ أمنياتك من أي تطبيق، ونظّمها في مساحات، وأبقِ العناوين والصور والملاحظات على الجهاز." },
      tags: ["Share Sheet", "On-device"] },
    { id: "pennythewise", name: "PennyTheWise", year: "2026", url: "https://apps.apple.com/sa/app/pennythewise/id6763113265",
      genre: { en: "Finance", ar: "المالية" },
      subtitle: { en: "Stop impulse buying", ar: "أوقف الشراء الاندفاعي" },
      summary: { en: "Log something you want, wait 24, 48, or 72 hours, and see the price as hours of your life. It lives offline on your phone.",
                 ar: "سجّل ما تريد شراءه، وانتظر 24 أو 48 أو 72 ساعة، وشاهد السعر بساعات من وقتك. يعمل دون اتصال على هاتفك." },
      tags: ["Offline"] },
    { id: "planner", name: "بلانر | Planner", year: "2023", url: "https://apps.apple.com/sa/app/%D8%A8%D9%84%D8%A7%D9%86%D8%B1-planner/id6452393221",
      genre: { en: "Productivity", ar: "الإنتاجية" },
      subtitle: { en: "All-in-one organization hub", ar: "مركز واحد لتنظيم يومك" },
      summary: { en: "Tasks, a calendar with reminders, a university schedule, and a GPA calculator. English and Arabic.",
                 ar: "مهام، وتقويم مع تذكيرات، وجدول جامعي، وحاسبة معدل. بالعربية والإنجليزية." },
      tags: ["SwiftUI", "RTL"] },
  ],
  run4milk: {
    en: ["Shared lists on Firebase Auth, Firestore real-time listeners, Cloud Functions, and push notifications.",
         "AI recipe-to-ingredients with OpenAI, voice input through Speech, and WidgetKit home-screen widgets.",
         "A fully bilingual English and Arabic experience, including RTL. MVVM with @MainActor view models, Combine, and async/await."],
    ar: ["قوائم مشتركة على Firebase Auth ومستمعي Firestore اللحظيين وCloud Functions والإشعارات.",
         "توليد مكوّنات الوصفات بالذكاء الاصطناعي (OpenAI)، وإدخال صوتي عبر Speech، وودجات الشاشة الرئيسية بـ WidgetKit.",
         "تجربة ثنائية اللغة بالكامل، عربية وإنجليزية مع RTL. معمارية MVVM ونماذج @MainActor، مع Combine وasync/await."],
  },
  jobs: [
    { org: { en: "Tawakkalna (SDAIA)", ar: "توكلنا (سدايا)" }, role: { en: "Senior iOS Engineer", ar: "مهندس iOS أول" },
      dates: { en: "Feb 2026 – Present", ar: "فبراير 2026 – الآن" },
      line: { en: "I build the embedded-services (mini-app) platform that lets government and partner services run inside the super app.",
              ar: "أبني منصة الخدمات المضمّنة (التطبيقات المصغّرة) التي تتيح للجهات الحكومية والشركاء تشغيل خدماتهم داخل التطبيق." } },
    { org: { en: "Tabby", ar: "تابي" }, role: { en: "Senior iOS Engineer", ar: "مهندس iOS أول" }, dates: null,
      line: { en: "I developed and maintained Pay-in-4 (PNBL) and Cards features for Tabby customers across GCC markets.",
              ar: "طوّرت وصنت ميزات التقسيط على 4 دفعات (Pay-in-4) والبطاقات لعملاء تابي في أسواق الخليج." } },
    { org: { en: "STC Bank (formerly STC Pay)", ar: "بنك STC (سابقًا STC Pay)" }, role: { en: "iOS Developer", ar: "مطوّر iOS" },
      dates: { en: "2022 – Jun 2025", ar: "2022 – يونيو 2025" },
      line: { en: "I established clean architecture patterns (MVVM with Coordinators/Mediator), improving readability, testability, and onboarding speed across the iOS team.",
              ar: "رسّخت أنماط معمارية نظيفة (MVVM مع Coordinators/Mediator)، فتحسّنت القراءة وقابلية الاختبار وسرعة انضمام فريق iOS." } },
  ],
  t: {
    en: {
      name: "Rayan Taj", role: "Senior iOS Engineer", location: "Riyadh, Saudi Arabia",
      vp: "I build native iOS apps that feel finished — SwiftUI, a calm architecture, and Arabic and English that both feel at home.",
      support: "Five years in fintech and government, on Saudi Arabia's national super app and a SAMA-regulated digital bank. I like the work, and I like shipping it.",
      cta: "Hire me / Start a project", ctaSecondary: "See the apps", headerCta: "Hire me",
      nav: ["Work", "Experience", "Contact"], lang: "عربي",
      proof: [["Tawakkalna · SDAIA", "National super app"], ["STC Bank", "SAMA-regulated digital bank"], ["Tabby", "Pay-in-4 and cards across the GCC"]],
      workTitle: "Selected apps", expTitle: "Experience", story: "What I shipped",
      challenge: "Indie release, part of a personal 12 Apps in 12 Months challenge.",
      boardTitle: "12 apps in 12 months", boardLead: "A personal challenge, out in public. Five are live on the App Store — tap an icon and say hello.",
      contactTitle: "Start a project",
      contactBody: "Mostaql, Upwork, or a direct note. Tell me what the app should do, who it's for, and when you want a first build.",
      linkedin: "Rayan Taj on LinkedIn", store: "App Store", storeAll: "All apps by Rayan Taj on the App Store",
      footer: "Made in Riyadh. Built to ship.",
      proposal: "Design proposal — not the live site",
    },
    ar: {
      name: "ريان تاج", role: "مهندس iOS أول", location: "الرياض، المملكة العربية السعودية",
      vp: "أبني تطبيقات iOS أصلية تحس إنها جاهزة — SwiftUI، معمارية هادية، وعربية وإنجليزية كل وحدة في بيتها.",
      support: "خمس سنوات في التقنية المالية والقطاع الحكومي، على التطبيق الوطني الأشمل في السعودية وبنك رقمي خاضع لرقابة ساما. أحب الشغل، وأحب أوصّله للناس.",
      cta: "وظّفني / ابدأ مشروعًا", ctaSecondary: "شوف التطبيقات", headerCta: "وظّفني",
      nav: ["الأعمال", "الخبرة", "تواصل"], lang: "EN",
      proof: [["توكلنا · سدايا", "التطبيق الوطني الأشمل"], ["بنك STC", "بنك رقمي خاضع لرقابة ساما"], ["تابي", "التقسيط والبطاقات في الخليج"]],
      workTitle: "أعمال مختارة", expTitle: "الخبرة", story: "ما الذي شحنته",
      challenge: "إصدار مستقل، ضمن تحدي شخصي: 12 تطبيقًا في 12 شهرًا.",
      boardTitle: "12 تطبيقًا في 12 شهرًا", boardLead: "تحدي شخصي، على الملأ. خمسة تطبيقات حيّة على المتجر — اضغط الأيقونة وشوفها.",
      contactTitle: "ابدأ مشروعًا",
      contactBody: "مستقل، أو Upwork، أو رسالة مباشرة. قل لي ماذا يفعل التطبيق، ولمن، ومتى تريد أول نسخة.",
      linkedin: "ريان تاج على LinkedIn", store: "App Store", storeAll: "كل تطبيقات ريان تاج على متجر التطبيقات",
      footer: "صُنع في الرياض. وبُني ليُشحن.",
      proposal: "مقترح تصميم — ليس الموقع الحالي",
    },
  },
};

/* Shared helpers for the three concept pages. ?lang=ar switches to Arabic RTL. */
window.ctx = function () {
  const lang = new URLSearchParams(location.search).get("lang") === "ar" ? "ar" : "en";
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  const P = window.PORTFOLIO;
  const subject = lang === "ar" ? "مشروع iOS" : "iOS project";
  return { lang, P, t: P.t[lang], mail: "mailto:" + P.email + "?subject=" + encodeURIComponent(subject),
    other: "?lang=" + (lang === "ar" ? "en" : "ar"), a: (id) => "../assets/" + id + "/" };
};
