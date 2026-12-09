export type Locale = "en" | "ar";

export const email = "rayantaj2016@gmail.com";

export const linkedinUrl = "https://www.linkedin.com/in/rayantaj";

export const developerUrl = "https://apps.apple.com/sa/developer/rayan-taj/id1663625791";

export function mailto(locale: Locale) {
  const subject = locale === "ar" ? "مشروع iOS" : "iOS project";
  return `mailto:${email}?subject=${encodeURIComponent(subject)}`;
}

export function otherLocalePath(locale: Locale) {
  return locale === "en" ? "/ar" : "/";
}

type Copy = Record<Locale, string>;

export interface Shot {
  src: string;
  width: number;
  height: number;
  alt: Copy;
}

export interface AppEntry {
  id: string;
  name: string;
  url: string;
  year: string;
  /** App Store release date (ISO), from the public listing. */
  released: string;
  /** Sampled from the app icon, used as the card accent. */
  accent: string;
  genre: Copy;
  subtitle: Copy;
  summary: Copy;
  tags: Copy[];
  languages: Copy;
  icon: string;
  shots: Shot[];
}

export const challengeSlots = 12;

/**
 * App names, subtitles, summaries, icons, and screenshots come from the
 * public Saudi App Store listings (pages + iTunes Lookup), fetched Dec 2026.
 * Stack tags are limited to what the CV or the listing itself supports.
 * Run4Milk's case-study bullets are from Rayan's CV, not invented metrics.
 */
export const apps: AppEntry[] = [
  {
    id: "run4milk",
    name: "Run4Milk",
    url: "https://apps.apple.com/sa/app/run4milk/id6757766195",
    year: "2026",
    released: "2026-01-23",
    accent: "#ff7a2f",
    genre: { en: "Productivity", ar: "الإنتاجية" },
    subtitle: {
      en: "AI powered shared grocery list",
      ar: "قائمة بقالة مشتركة بالذكاء الاصطناعي",
    },
    summary: {
      en: "Create lists, invite others, and let AI help you shop smarter — even when you're apart.",
      ar: "أنشئ القوائم، وادعُ غيرك، ودع الذكاء الاصطناعي يساعدك على التسوق بذكاء حتى وأنتم متباعدون.",
    },
    tags: [
      { en: "SwiftUI", ar: "SwiftUI" },
      { en: "Firebase", ar: "Firebase" },
      { en: "WidgetKit", ar: "WidgetKit" },
      { en: "Speech", ar: "Speech" },
      { en: "RTL", ar: "RTL" },
    ],
    languages: { en: "English and Arabic", ar: "العربية والإنجليزية" },
    icon: "/media/run4milk/icon.webp",
    shots: [
      {
        src: "/media/run4milk/1.webp",
        width: 720,
        height: 1558,
        alt: {
          en: "Run4Milk App Store screenshot: all your lists in one place",
          ar: "لقطة من متجر التطبيقات لـ Run4Milk: كل قوائمك في مكان واحد",
        },
      },
      {
        src: "/media/run4milk/2.webp",
        width: 720,
        height: 1558,
        alt: {
          en: "Run4Milk App Store screenshot: shop together in real time, with categories",
          ar: "لقطة من متجر التطبيقات لـ Run4Milk: تسوق مشترك في الوقت الفعلي مع تصنيفات",
        },
      },
      {
        src: "/media/run4milk/3.webp",
        width: 720,
        height: 1558,
        alt: {
          en: "Run4Milk App Store screenshot: add recipe ingredients instantly with AI",
          ar: "لقطة من متجر التطبيقات لـ Run4Milk: إضافة مكوّنات الوصفة فورًا بالذكاء الاصطناعي",
        },
      },
      {
        src: "/media/run4milk/4.webp",
        width: 720,
        height: 1558,
        alt: {
          en: "Run4Milk screenshot from the App Store listing",
          ar: "لقطة لـ Run4Milk من صفحة متجر التطبيقات",
        },
      },
    ],
  },
  {
    id: "pennythewise",
    name: "PennyTheWise",
    url: "https://apps.apple.com/sa/app/pennythewise/id6763113265",
    year: "2026",
    released: "2026-04-25",
    accent: "#ff4d1c",
    genre: { en: "Finance", ar: "المالية" },
    subtitle: { en: "Stop impulse buying", ar: "أوقف الشراء الاندفاعي" },
    summary: {
      en: "Log something you want, wait 24, 48, or 72 hours, and see the price as hours of your life. It lives offline on your phone.",
      ar: "سجّل ما تريد شراءه، وانتظر 24 أو 48 أو 72 ساعة، وشاهد السعر بساعات من وقتك. يعمل دون اتصال على هاتفك.",
    },
    tags: [{ en: "Offline", ar: "دون اتصال" }],
    languages: { en: "English", ar: "الإنجليزية" },
    icon: "/media/pennythewise/icon.webp",
    shots: [
      {
        src: "/media/pennythewise/1.webp",
        width: 720,
        height: 1558,
        alt: {
          en: "PennyTheWise App Store screenshot: a wish list on a waiting timer",
          ar: "لقطة من متجر التطبيقات لـ PennyTheWise: قائمة أمنيات على مؤقت انتظار",
        },
      },
    ],
  },
  {
    id: "just-for-meee",
    name: "just for meee",
    url: "https://apps.apple.com/sa/app/just-for-meee/id6760918634",
    year: "2026",
    released: "2026-03-24",
    accent: "#ff8c42",
    genre: { en: "Lifestyle", ar: "نمط الحياة" },
    subtitle: { en: "Your Personal Wishlist", ar: "قائمة أمنياتك الشخصية" },
    summary: {
      en: "Save wishes from any app, organize them into spaces, and keep titles, images, and notes on the device.",
      ar: "احفظ أمنياتك من أي تطبيق، ونظّمها في مساحات، وأبقِ العناوين والصور والملاحظات على الجهاز.",
    },
    tags: [
      { en: "Share Sheet", ar: "ورقة المشاركة" },
      { en: "On-device", ar: "على الجهاز" },
    ],
    languages: { en: "English", ar: "الإنجليزية" },
    icon: "/media/just-for-meee/icon.webp",
    shots: [
      {
        src: "/media/just-for-meee/1.webp",
        width: 720,
        height: 1558,
        alt: {
          en: "just for meee App Store screenshot: a personal wishlist of saved products",
          ar: "لقطة من متجر التطبيقات لـ just for meee: قائمة أمنيات شخصية لمنتجات محفوظة",
        },
      },
    ],
  },
  {
    id: "the-nook",
    name: "The Nook - Journal",
    url: "https://apps.apple.com/sa/app/the-nook-journal/id6759346449",
    year: "2026",
    released: "2026-02-24",
    accent: "#f0926a",
    genre: { en: "Health & Fitness", ar: "الصحة واللياقة" },
    subtitle: {
      en: "Private journaling sanctuary",
      ar: "ملاذ خاص لكتابة اليوميات",
    },
    summary: {
      en: "Daily writing, mood, photos, and voice notes, locked with Face ID. Data stays on the device. English and Arabic.",
      ar: "كتابة يومية ومزاج وصور وملاحظات صوتية، مع قفل Face ID. البيانات تبقى على الجهاز. بالعربية والإنجليزية.",
    },
    tags: [
      { en: "Face ID", ar: "Face ID" },
      { en: "On-device", ar: "على الجهاز" },
      { en: "RTL", ar: "RTL" },
    ],
    languages: { en: "English and Arabic", ar: "العربية والإنجليزية" },
    icon: "/media/the-nook/icon.webp",
    shots: [
      {
        src: "/media/the-nook/1.webp",
        width: 720,
        height: 1558,
        alt: {
          en: "The Nook App Store screenshot: a private journal with mood and daily entries",
          ar: "لقطة من متجر التطبيقات لـ The Nook: يوميات خاصة مع المزاج والكتابات اليومية",
        },
      },
    ],
  },
  {
    id: "planner",
    name: "بلانر | Planner",
    url: "https://apps.apple.com/sa/app/%D8%A8%D9%84%D8%A7%D9%86%D8%B1-planner/id6452393221",
    year: "2023",
    released: "2023-10-03",
    accent: "#5b93d6",
    genre: { en: "Productivity", ar: "الإنتاجية" },
    subtitle: {
      en: "All-in-one organization hub",
      ar: "مركز واحد لتنظيم يومك",
    },
    summary: {
      en: "Tasks, a calendar with reminders, a university schedule, and a GPA calculator. English and Arabic.",
      ar: "مهام، وتقويم مع تذكيرات، وجدول جامعي، وحاسبة معدل. بالعربية والإنجليزية.",
    },
    tags: [
      { en: "SwiftUI", ar: "SwiftUI" },
      { en: "RTL", ar: "RTL" },
    ],
    languages: { en: "English and Arabic", ar: "العربية والإنجليزية" },
    icon: "/media/planner/icon.webp",
    shots: [
      {
        src: "/media/planner/1.webp",
        width: 720,
        height: 1561,
        alt: {
          en: "Planner App Store screenshot: tasks, prayer times, and today's appointment",
          ar: "لقطة من متجر التطبيقات لبلانر: المهام ومواقيت الصلاة وموعد اليوم",
        },
      },
    ],
  },
];

export function appsByRelease() {
  return [...apps].sort((a, b) => a.released.localeCompare(b.released));
}

export const caseStudy = {
  en: {
    kicker: "The full story",
    challenge: "Indie release, part of a personal 12 Apps in 12 Months challenge.",
    lead: "A real-time collaborative shopping list for families and roommates. I designed and shipped it in SwiftUI, with instant sync.",
    built: "What I shipped",
    points: [
      "Shared lists on Firebase Auth, Firestore real-time listeners, Cloud Functions, and push notifications.",
      "AI recipe-to-ingredients with OpenAI, voice input through Speech, and WidgetKit home-screen widgets.",
      "Smart categorization into 20+ grocery categories, achievements, and 10 themes.",
      "A fully bilingual English and Arabic experience, including RTL. MVVM with @MainActor view models, Combine, and async/await.",
    ],
  },
  ar: {
    kicker: "القصة كاملة",
    challenge: "إصدار مستقل، ضمن تحدي شخصي: 12 تطبيقًا في 12 شهرًا.",
    lead: "قائمة تسوق تعاونية في الوقت الفعلي للعائلات وزملاء السكن. صممتها وشحنتها بـ SwiftUI مع مزامنة فورية.",
    built: "ما الذي شحنته",
    points: [
      "قوائم مشتركة على Firebase Auth ومستمعي Firestore اللحظيين وCloud Functions والإشعارات.",
      "توليد مكوّنات الوصفات بالذكاء الاصطناعي (OpenAI)، وإدخال صوتي عبر Speech، وودجات الشاشة الرئيسية بـ WidgetKit.",
      "تصنيف ذكي إلى أكثر من 20 قسم بقالة، مع إنجازات و10 سمات.",
      "تجربة ثنائية اللغة بالكامل، عربية وإنجليزية مع RTL. معمارية MVVM ونماذج @MainActor، مع Combine وasync/await.",
    ],
  },
};

export interface Job {
  id: string;
  org: Copy;
  role: Copy;
  place: Copy;
  dates?: Copy;
  badge?: Copy;
  points: Record<Locale, string[]>;
}

export const jobs: Job[] = [
  {
    id: "tawakkalna",
    org: { en: "Tawakkalna (SDAIA)", ar: "توكلنا (سدايا)" },
    role: { en: "Senior iOS Engineer", ar: "مهندس iOS أول" },
    place: { en: "Riyadh, Saudi Arabia", ar: "الرياض، المملكة العربية السعودية" },
    dates: { en: "Feb 2026 – Present", ar: "فبراير 2026 – الآن" },
    badge: { en: "National scale", ar: "نطاق وطني" },
    points: {
      en: [
        "I develop and maintain Tawakkalna, Saudi Arabia's national super app and its most widely used application, serving millions of citizens and residents daily.",
        "I build the embedded-services (mini-app) platform that lets government and partner services run inside the super app.",
      ],
      ar: [
        "أطوّر وأصون توكلنا، التطبيق الوطني الأشمل في السعودية وأكثر تطبيقاتها استخدامًا، ويخدم ملايين المواطنين والمقيمين يوميًا.",
        "أبني منصة الخدمات المضمّنة (التطبيقات المصغّرة) التي تتيح للجهات الحكومية والشركاء تشغيل خدماتهم داخل التطبيق.",
      ],
    },
  },
  {
    id: "tabby",
    org: { en: "Tabby", ar: "تابي" },
    role: { en: "Senior iOS Engineer", ar: "مهندس iOS أول" },
    place: { en: "Riyadh, Saudi Arabia", ar: "الرياض، المملكة العربية السعودية" },
    points: {
      en: [
        "I developed and maintained Pay-in-4 (PNBL) and Cards features for Tabby customers across GCC markets.",
      ],
      ar: [
        "طوّرت وصنت ميزات التقسيط على 4 دفعات (Pay-in-4) والبطاقات لعملاء تابي في أسواق الخليج.",
      ],
    },
  },
  {
    id: "stc",
    org: {
      en: "STC Bank (formerly STC Pay)",
      ar: "بنك STC (سابقًا STC Pay)",
    },
    role: { en: "iOS Developer", ar: "مطوّر iOS" },
    place: { en: "Riyadh, Saudi Arabia", ar: "الرياض، المملكة العربية السعودية" },
    dates: { en: "2022 – Jun 2025", ar: "2022 – يونيو 2025" },
    badge: { en: "SAMA-regulated", ar: "خاضع لرقابة ساما" },
    points: {
      en: [
        "I delivered core banking features end to end: Local Transfers (IPS and RTGS), SADAD and MOI payments, Marketplace, account management, digital bank statements, and the app facelift (Home, Login, Registration, and password flows).",
        "I established clean architecture patterns (MVVM with Coordinators/Mediator), improving readability, testability, and onboarding speed across the iOS team.",
        "I owned the shared UI component library — custom navigation bars, toasts, and socket-driven live updates — planning, reviewing, and maintaining components while deprecating legacy ones and paying down tech debt.",
        "I mentored junior iOS engineers through pairing, review checklists, and architecture walkthroughs, and supported hiring and onboarding.",
        "I partnered with Security and Compliance on SAMA-aligned practices for permissions, secure storage, and data handling.",
        "I represented STC Bank at GITEX Dubai 2024, in AI and cybersecurity sessions.",
      ],
      ar: [
        "سلّمت ميزات مصرفية أساسية من البداية حتى النهاية: الحوالات المحلية (IPS وRTGS)، ومدفوعات SADAD وMOI، والسوق، وإدارة الحساب، وكشوف الحساب الرقمية، وتجديد الواجهة (الرئيسية، وتسجيل الدخول، والتسجيل، وتدفقات كلمة المرور).",
        "رسّخت أنماط معمارية نظيفة (MVVM مع Coordinators/Mediator)، فتحسّنت القراءة وقابلية الاختبار وسرعة انضمام فريق iOS.",
        "تولّيت مكتبة مكوّنات الواجهة المشتركة — أشرطة تنقل مخصصة، وتنبيهات، وتحديثات مباشرة عبر sockets — تخطيطًا ومراجعة وصيانة، مع إيقاف المكوّنات القديمة وخفض الدين التقني.",
        "أرشدت مهندسي iOS المبتدئين عبر البرمجة الثنائية وقوائم المراجعة وشرح المعمارية، ودعمت التوظيف والانضمام.",
        "عملت مع الأمن والالتزام على ممارسات متوافقة مع ساما في الصلاحيات والتخزين الآمن والتعامل مع البيانات.",
        "مثّلت بنك STC في GITEX دبي 2024، في جلسات الذكاء الاصطناعي والأمن السيبراني.",
      ],
    },
  },
  {
    id: "tuwaiq",
    org: { en: "Tuwaiq Academy", ar: "أكاديمية طويق" },
    role: { en: "iOS Developer Trainee", ar: "متدرب تطوير iOS" },
    place: { en: "Riyadh, Saudi Arabia", ar: "الرياض، المملكة العربية السعودية" },
    dates: { en: "Oct 2021 – Jan 2022", ar: "أكتوبر 2021 – يناير 2022" },
    points: {
      en: [
        "I completed an intensive, expert-led iOS development bootcamp covering Swift, UIKit, and app architecture.",
      ],
      ar: [
        "أتممت معسكرًا مكثفًا بقيادة خبراء يغطي Swift وUIKit ومعمارية التطبيقات.",
      ],
    },
  },
];

export const education = {
  degree: {
    en: "Bachelor of Information Technology",
    ar: "بكالوريوس تقنية المعلومات",
  },
  school: {
    en: "King Abdulaziz University, Jeddah",
    ar: "جامعة الملك عبدالعزيز، جدة",
  },
};

export const services: { title: Copy; body: Copy }[] = [
  {
    title: { en: "Native iOS apps in SwiftUI", ar: "تطبيقات iOS أصلية بـ SwiftUI" },
    body: {
      en: "New products and major features in SwiftUI, with UIKit where a screen still needs it. From discovery and UX collaboration through architecture, testing, and App Store release.",
      ar: "منتجات جديدة وميزات كبيرة بـ SwiftUI، مع UIKit حيث تحتاجه الشاشة. من الاكتشاف والتعاون على التجربة حتى المعمارية والاختبار والإطلاق على المتجر.",
    },
  },
  {
    title: { en: "MVP builds", ar: "بناء منتج أولي" },
    body: {
      en: "A tight first version: the core flow, a codebase you can grow, and a build ready for TestFlight or the App Store.",
      ar: "نسخة أولى مركّزة: التدفق الأساسي، وشفرة قابلة للنمو، وبناء جاهز لـ TestFlight أو متجر التطبيقات.",
    },
  },
  {
    title: { en: "Firebase backends", ar: "واجهات Firebase الخلفية" },
    body: {
      en: "Auth, Firestore, Cloud Functions, and push notifications when a product needs realtime data without a large backend team. This is the stack behind Run4Milk.",
      ar: "مصادقة وFirestore وCloud Functions وإشعارات عندما يحتاج المنتج بيانات فورية دون فريق خلفية كبير. هذا هو أساس Run4Milk.",
    },
  },
  {
    title: { en: "Arabic and English, RTL", ar: "عربية وإنجليزية، باتجاهين" },
    body: {
      en: "Layouts, type, and flows that hold in both directions, for products used in Saudi Arabia and beyond.",
      ar: "تخطيط وخطوط وتدفقات تصمد في الاتجاهين، لمنتجات تُستخدم في السعودية وخارجها.",
    },
  },
  {
    title: { en: "App rescue and refactor", ar: "إنقاذ التطبيقات وإعادة الهيكلة" },
    body: {
      en: "MVVM with coordinators, a shared component library, tests, and less legacy code. The same kind of work I did on a SAMA-regulated banking app.",
      ar: "MVVM مع Coordinators، ومكتبة مكوّنات مشتركة، واختبارات، ودين تقني أقل. من نوع العمل الذي قدّمته في تطبيق بنكي خاضع لرقابة ساما.",
    },
  },
];

export const skillGroups: { title: Copy; items: string[] }[] = [
  {
    title: { en: "Languages & UI", ar: "اللغات والواجهات" },
    items: ["Swift", "SwiftUI", "UIKit", "Combine", "async/await"],
  },
  {
    title: { en: "Architecture", ar: "المعمارية" },
    items: ["MVVM", "Coordinators/Mediator", "Modular design systems", "Shared component libraries"],
  },
  {
    title: { en: "Data & backend", ar: "البيانات والخلفية" },
    items: ["SwiftData", "CloudKit", "Firebase Auth", "Firestore", "Cloud Functions", "REST", "WebSockets"],
  },
  {
    title: { en: "Tooling & quality", ar: "الأدوات والجودة" },
    items: ["Xcode", "Tuist", "Swift Package Manager", "SwiftLint", "Unit testing", "Code review", "CI"],
  },
  {
    title: { en: "Platform", ar: "المنصة" },
    items: ["WidgetKit", "Speech", "Push notifications", "Arabic/English RTL", "App Store release"],
  },
];

export const copy = {
  en: {
    seoTitle: "Rayan Taj — Senior iOS Engineer in Riyadh",
    seoDescription:
      "Senior iOS engineer in Riyadh. Native SwiftUI apps, Firebase backends, and Arabic/English RTL — from prototype to the App Store. Hire Rayan Taj.",
    ogAlt: "Rayan Taj, Senior iOS Engineer in Riyadh",
    skip: "Skip to content",
    navLabel: "Primary",
    langLabel: "Language",
    theme: "Toggle color theme",
    nav: [
      { href: "#work", label: "Work" },
      { href: "#experience", label: "Experience" },
      { href: "#services", label: "Services" },
      { href: "#skills", label: "Skills" },
      { href: "#contact", label: "Contact" },
    ],
    headerCta: "Hire me",
    role: "Senior iOS Engineer",
    location: "Riyadh, Saudi Arabia",
    name: "Rayan Taj",
    vp: "I build native iOS apps that feel finished — SwiftUI, a calm architecture, and Arabic and English that both feel at home.",
    support:
      "Five years in fintech and government, on Saudi Arabia's national super app and a SAMA-regulated digital bank. I like the work, and I like shipping it.",
    cta: "Hire me / Start a project",
    ctaSecondary: "See the apps",
    proof: [
      { org: "Tawakkalna · SDAIA", note: "National super app" },
      { org: "STC Bank", note: "SAMA-regulated digital bank" },
      { org: "Tabby", note: "Pay-in-4 and cards across the GCC" },
    ],
    boardKicker: "The challenge",
    boardTitle: "12 apps in 12 months",
    boardLead:
      "A personal challenge, out in public. Five are live on the App Store — tap an icon and say hello.",
    slotLive: "Live on the App Store",
    slotOpen: "Open slot in the challenge",
    workKicker: "01 — Work",
    workTitle: "Selected apps",
    workIntro:
      "Indie apps, under my own name, sitting on the App Store. Run4Milk gets the long version — it's part of that 12-month challenge.",
    shotsLabel: "App Store screenshots",
    store: "App Store",
    storeAll: "All apps by Rayan Taj on the App Store",
    expKicker: "02 — Experience",
    expTitle: "Experience",
    expIntro: "The serious chapter: a national super app, a regulated bank, and the people I built with.",
    eduLabel: "Education",
    svcKicker: "03 — Services",
    svcTitle: "Services for clients",
    svcIntro: "Freelance, without the fog. A first version, a rescued codebase, or Arabic and English your users can actually live in.",
    svcCta: "Tell me about the product",
    skillKicker: "04 — Skills",
    skillTitle: "Skills",
    skillIntro: "The tools I actually reach for.",
    contactKicker: "05 — Contact",
    contactTitle: "Start a project",
    contactBody:
      "Mostaql, Upwork, or a direct note. Tell me what the app should do, who it's for, and when you want a first build.",
    linkedin: "Rayan Taj on LinkedIn",
    contactMeta: "Riyadh, Saudi Arabia · Senior iOS Engineer",
    footerNote: "Made in Riyadh. Built to ship.",
    notFoundTitle: "This page wandered off",
    notFoundBody: "Nothing lives here. The apps are still on the homepage, promise.",
    notFoundHome: "Back to the homepage",
  },
  ar: {
    seoTitle: "ريان تاج — مهندس iOS أول في الرياض",
    seoDescription:
      "مهندس iOS أول في الرياض. تطبيقات SwiftUI أصلية، وواجهات Firebase، وعربية وإنجليزية باتجاه صحيح، من النموذج الأولي حتى متجر التطبيقات.",
    ogAlt: "ريان تاج، مهندس iOS أول في الرياض",
    skip: "تخطَّ إلى المحتوى",
    navLabel: "التنقل الرئيسي",
    langLabel: "اللغة",
    theme: "تبديل المظهر",
    nav: [
      { href: "#work", label: "الأعمال" },
      { href: "#experience", label: "الخبرة" },
      { href: "#services", label: "الخدمات" },
      { href: "#skills", label: "المهارات" },
      { href: "#contact", label: "تواصل" },
    ],
    headerCta: "وظّفني",
    role: "مهندس iOS أول",
    location: "الرياض، المملكة العربية السعودية",
    name: "ريان تاج",
    vp: "أبني تطبيقات iOS أصلية تحس إنها جاهزة — SwiftUI، معمارية هادية، وعربية وإنجليزية كل وحدة في بيتها.",
    support:
      "خمس سنوات في التقنية المالية والقطاع الحكومي، على التطبيق الوطني الأشمل في السعودية وبنك رقمي خاضع لرقابة ساما. أحب الشغل، وأحب أوصّله للناس.",
    cta: "وظّفني / ابدأ مشروعًا",
    ctaSecondary: "شوف التطبيقات",
    proof: [
      { org: "توكلنا · سدايا", note: "التطبيق الوطني الأشمل" },
      { org: "بنك STC", note: "بنك رقمي خاضع لرقابة ساما" },
      { org: "تابي", note: "التقسيط والبطاقات في الخليج" },
    ],
    boardKicker: "التحدي",
    boardTitle: "12 تطبيقًا في 12 شهرًا",
    boardLead: "تحدي شخصي، على الملأ. خمسة تطبيقات حيّة على المتجر — اضغط الأيقونة وشوفها.",
    slotLive: "منشور على متجر التطبيقات",
    slotOpen: "خانة مفتوحة في التحدي",
    workKicker: "٠١ — الأعمال",
    workTitle: "أعمال مختارة",
    workIntro:
      "تطبيقات مستقلة باسمي، على متجر التطبيقات. Run4Milk له القصة الطويلة — وهو جزء من تحدي الاثني عشر شهرًا.",
    shotsLabel: "لقطات من متجر التطبيقات",
    store: "App Store",
    storeAll: "كل تطبيقات ريان تاج على متجر التطبيقات",
    expKicker: "٠٢ — الخبرة",
    expTitle: "الخبرة",
    expIntro: "الفصل الجاد: تطبيق وطني، وبنك خاضع للتنظيم، والناس الذين بنيت معهم.",
    eduLabel: "التعليم",
    svcKicker: "٠٣ — الخدمات",
    svcTitle: "خدمات للعملاء",
    svcIntro: "عمل حر من غير ضباب. نسخة أولى، أو شفرة تحتاج إنقاذ، أو عربية وإنجليزية يقدر يعيش فيها المستخدم.",
    svcCta: "حدّثني عن المنتج",
    skillKicker: "٠٤ — المهارات",
    skillTitle: "المهارات",
    skillIntro: "الأدوات التي أمد يدي إليها فعلًا.",
    contactKicker: "٠٥ — تواصل",
    contactTitle: "ابدأ مشروعًا",
    contactBody:
      "مستقل، أو Upwork، أو رسالة مباشرة. قل لي ماذا يفعل التطبيق، ولمن، ومتى تريد أول نسخة.",
    linkedin: "ريان تاج على LinkedIn",
    contactMeta: "الرياض، المملكة العربية السعودية · مهندس iOS أول",
    footerNote: "صُنع في الرياض. وبُني ليُشحن.",
    notFoundTitle: "هذي الصفحة ضاعت",
    notFoundBody: "ما فيه شيء هنا. التطبيقات باقية في الرئيسية.",
    notFoundHome: "العودة إلى الرئيسية",
  },
} as const;
