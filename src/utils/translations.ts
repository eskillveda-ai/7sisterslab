// 7SistersLabs Comprehensive Translation Dictionary & Helper

export interface TranslationDict {
  [key: string]: {
    en: string;
    as: string;
  };
}

export const TRANSLATIONS: TranslationDict = {
  // Brand & Taglines
  'brand.name': { en: '7SistersLabs', as: '৭চিষ্টাৰ্চলেব্স' },
  'brand.tagline': { en: 'IDEAS FOR A BRIGHTER NORTHEAST', as: 'এক উজ্জ্বল উত্তৰ-পূবৰ বাবে ধাৰণা' },
  'brand.pillars': { en: 'PEOPLE  ●  PLACES  ●  POSSIBILITIES', as: 'জনসাধাৰণ  ●  স্থান  ●  সম্ভাৱনা' },

  // Navigation Items
  'nav.home': { en: 'Home', as: 'গৃহ' },
  'nav.explore': { en: 'Explore AI Agents', as: 'AI এজেন্ট অন্বেষণ' },
  'nav.builder': { en: 'Build (Studio)', as: 'নিৰ্মাণ ষ্টুডিঅ\'' },
  'nav.chat': { en: 'AI Studio (/chat)', as: 'AI ষ্টুডিঅ\' (/chat)' },
  'nav.webAppAgent': { en: 'Web App Agent', as: 'ৱেব এপ এজেন্ট' },
  'nav.languages': { en: 'Languages Lab', as: 'ভাষা লেব' },
  'nav.research': { en: 'Research', as: 'গৱেষণা' },
  'nav.developers': { en: 'Developers API', as: 'ডেভেলপাৰ API' },

  // Hero Section
  'hero.badge': { en: 'Sovereign AI Infrastructure', as: 'সাৰ্বভৌম AI আন্তঃগাঁথনি' },
  'hero.title.1': { en: 'AI Agents for', as: 'উত্তৰ-পূব ভাৰতৰ বাবে' },
  'hero.title.2': { en: 'Northeast India.', as: 'AI এজেন্টসমূহ।' },
  'hero.title.3': { en: 'Built by the Northeast. For the World.', as: 'উত্তৰ-পূৰ্বাঞ্চলৰ দ্বাৰা নিৰ্মিত। সমগ্ৰ বিশ্বৰ বাবে।' },
  'hero.desc': {
    en: '7SistersLabs builds AI agents in Northeast Indian languages, promotes research, and empowers communities through inclusive, responsible AI.',
    as: '৭চিষ্টাৰ্চলেব্সে উত্তৰ-পূব ভাৰতৰ ভাষাসমূহত AI এজেন্ট নিৰ্মাণ কৰে, গৱেষণাক প্ৰসাৰিত কৰে আৰু অন্তৰ্ভুক্তিমূলক দায়িত্বশীল AI ৰ জৰিয়তে সমাজক শক্তিশালী কৰে।'
  },
  'hero.btn.explore': { en: 'Explore AI Agents', as: 'AI এজেন্টসমূহ অন্বেষণ কৰক' },
  'hero.btn.build': { en: 'Build an Agent', as: 'এজেন্ট নিৰ্মাণ কৰক' },
  'hero.btn.video': { en: 'Watch R&D Video', as: 'R&D ভিডিঅ\' চাওক' },

  // Hero Overlay Card
  'hero.overlay.title': { en: 'Seven States One Intelligent Future', as: 'সাতখন ৰাজ্য, এক বুদ্ধিমত্তাভিত্তিক ভৱিষ্যত' },
  'hero.overlay.sub': { en: 'Local Languages · Global Opportunities', as: 'থলুৱা ভাষাসমূহ · গোলকীয় সুযোগ' },

  // Stats
  'stats.states': { en: 'States', as: 'ৰাজ্যসমূহ' },
  'stats.languages': { en: 'Languages', as: 'ভাষাসমূহ' },
  'stats.agents': { en: 'AI Agents', as: 'AI এজেন্টসমূহ' },
  'stats.possibilities': { en: 'Possibilities', as: 'সম্ভাৱনাসমূহ' },
  'stats.infinite': { en: 'Infinite', as: 'অসীম' },

  // Common UI Buttons & Labels
  'btn.tryAgent': { en: 'Try Agent', as: 'এজেন্ট পৰীক্ষা কৰক' },
  'btn.tryAgentNow': { en: 'Try Agent Now', as: 'এতিয়াই এজেন্ট ব্যৱহাৰ কৰক' },
  'btn.buildAgent': { en: 'Build Agent', as: 'এজেন্ট নিৰ্মাণ কৰক' },
  'btn.search': { en: 'Search...', as: 'সন্ধান কৰক...' },
  'btn.resetFilters': { en: 'Reset All Filters', as: 'সকলো ফিল্টাৰ পুনৰায় সংহতি কৰক' },
  'btn.viewAll': { en: 'View All Marketplace Agents', as: 'সকলো মাৰ্কেটপ্লেছ এজেন্ট চাওক' },

  // Featured Section
  'section.featured.badge': { en: 'Production Ready Models', as: 'প্ৰডাকচন-প্ৰস্তুত মডেলসমূহ' },
  'section.featured.title': { en: 'Featured AI Agents', as: 'বিশেষ সাৰ্বভৌম AI এজেন্টসমূহ' },
  'section.featured.desc': {
    en: 'Ready-to-use agents grounded in domain expertise and Northeast languages',
    as: 'আৰম্ভণিৰে পৰা আঞ্চলিক জ্ঞান আৰু উত্তৰ-পূবৰ ভাষাসমূহৰ ওপৰত ভিত্তি কৰি নিৰ্মিত ব্যৱহাৰোপযোগী AI এজেন্ট।'
  },
  'badge.verified': { en: 'Verified R&D', as: 'প্ৰমাণিত R&D' },

  // Map & Language R&D Section
  'section.map.title': { en: '7 Connected Language Landscapes', as: '৭টা সংযোজিত ভাষাৰ ভূ-দৃশ্য' },
  'section.map.click': { en: 'Click state node to explore', as: 'অন্বেষণ কৰিবলৈ ৰাজ্যৰ নোডত ক্লিক কৰক' },
  'section.rnd.badge': { en: 'Sovereign Language R&D', as: 'সাৰ্বভৌম ভাষা R&D' },
  'section.rnd.title1': { en: 'Language is Infrastructure.', as: 'ভাষাই হ\'ল মূল আন্তঃগাঁথনি।' },
  'section.rnd.title2': { en: '7 Connected Ecosystems.', as: '৭টা সংযোজিত ভাষা পৰিস্থিতিতন্ত্ৰ।' },
  'section.rnd.desc': {
    en: 'We research, benchmark, and deploy custom tokenizers, automatic speech recognition (ASR), and instruction-tuned models for Assamese, Bodo, Meitei, Khasi, Garo, Mizo, Nagamese & Tripuri.',
    as: 'আমি অসমীয়া, বড়ো, মৈতৈ, খাছী, গাৰো, মিজো, নগা আৰু ককবৰক ভাষাৰ বাবে টোকেনাইজাৰ, স্বয়ংক্ৰিয় বাক চিনাক্তকৰণ (ASR) আৰু মডেল গৱেষণা আৰু প্ৰয়োগ কৰোঁ।'
  },
  'btn.exploreRnd': { en: 'Explore Language R&D Lab', as: 'ভাষা R&D লেব অন্বেষণ কৰক' },

  // Research Publications Section
  'section.papers.badge': { en: 'Open Science', as: 'মুক্ত বিজ্ঞান' },
  'section.papers.title': { en: 'Peer-Reviewed Benchmarks & Datasets', as: 'গৱেষণাপত্ৰ আৰু মুক্ত ডাটাসেট' },
  'section.papers.desc': {
    en: 'Transparent evaluation methodology, dialect corpora, and open weights.',
    as: 'স্বচ্ছ মূল্যায়ন পদ্ধতি, উপভাষা সংগ্ৰহ আৰু মুক্ত AI আৰ্হি।'
  },
  'btn.readPaper': { en: 'Read Publication Paper', as: 'গৱেষণাপত্ৰ পঢ়ক' },

  // Studio Callout
  'studio.badge': { en: '7S Studio — No-Code Agent Builder', as: '৭চিষ্টাৰ্চ ষ্টুডিঅ\' — নো-ক\'ড এজেন্ট বিল্ডাৰ' },
  'studio.title': { en: 'Create Your Custom Northeast AI Agent', as: 'আপোনাৰ নিজা উত্তৰ-পূব AI এজেন্ট তৈয়াৰ কৰক' },
  'studio.desc': {
    en: 'Turn local domain knowledge into deployable AI agents. No coding required.',
    as: 'স্থানীয় ডমেইনৰ জ্ঞানক ব্যৱহাৰযোগ্য AI এজেন্টলৈ ৰূপান্তৰ কৰক। কোনো ক\'ডিংৰ প্ৰয়োজন নাই।'
  },

  // Explore View Page
  'explore.title': { en: 'Northeast AI Agent Marketplace', as: 'উত্তৰ-পূব AI এজেন্ট মাৰ্কেটপ্লেছ' },
  'explore.subtitle': {
    en: 'Discover and deploy domain-specific AI agents built for Northeast Indian languages.',
    as: 'উত্তৰ-পূব ভাৰতৰ ভাষাসমূহৰ বাবে নিৰ্মিত ডমেইন-নির্দিষ্ট AI এজেন্টসমূহ বিচাৰক আৰু প্ৰয়োগ কৰক।'
  },
  'explore.searchPlaceholder': { en: 'Search agents by name, domain, or language...', as: 'নাম, ডমেইন বা ভাষা অনুসৰি এজেন্ট সন্ধান কৰক...' },
  'explore.category.all': { en: 'All Categories', as: 'সকলো শ্ৰেণী' },

  // Builder View Page
  'builder.badge': { en: '7S Studio — No-Code Agent Builder', as: '৭চিষ্টাৰ্চ ষ্টুডিঅ\' — নো-ক\'ড এজেন্ট বিল্ডাৰ' },
  'builder.title': { en: 'Create Your Custom Northeast AI Agent', as: 'আপোনাৰ নিজা উত্তৰ-পূব AI এজেন্ট তৈয়াৰ কৰক' },
  'builder.subtitle': { en: 'Turn local domain knowledge into deployable AI agents. No coding required.', as: 'স্থানীয় ডমেইনৰ জ্ঞানক ব্যৱহাৰযোগ্য AI এজেন্টলৈ ৰূপান্তৰ কৰক। কোনো ক\'ডিংৰ প্ৰয়োজন নাই।' },

  // Languages View Page
  'languages.badge': { en: 'Language Infrastructure', as: 'ভাষা আন্তঃগাঁথনি' },
  'languages.title': { en: 'Sovereign Language R&D Engine', as: 'সাৰ্বভৌম ভাষা R&D ইঞ্জিন' },
  'languages.subtitle': {
    en: 'Benchmarking datasets, tokenizers, ASR & translation models across 8 languages.',
    as: '৮টা ভাষাত ডাটাসেট, টোকেনাইজাৰ, ASR আৰু অনুবাদক মডেলৰ মূল্যায়ন।'
  },

  // Research View Page
  'research.badge': { en: 'Open Benchmarks', as: 'মুক্ত মূল্যায়ন' },
  'research.title': { en: 'Scientific Publications & Open Datasets', as: 'বৈজ্ঞানিক গৱেষণাপত্ৰ আৰু মুক্ত ডাটাসেট' },
  'research.subtitle': {
    en: 'Peer-reviewed benchmarks, dialect corpora, and open model weights.',
    as: 'মূল্যায়ন কৰা গৱেষণাপত্ৰ, উপভাষা সংগ্ৰহ আৰু মুক্ত মডেলসমূহ।'
  },

  // Developers View Page
  'developers.badge': { en: 'Developer Platform', as: 'ডেভেলপাৰ প্লেটফৰ্ম' },
  'developers.title': { en: 'Developer API Console & SDKs', as: 'ডেভেলপাৰ API কনচোল আৰু SDKসমূহ' },
  'developers.subtitle': {
    en: 'Integrate Northeast language AI agents into your apps with OpenAPI endpoints.',
    as: 'উত্তৰ-পূবৰ ভাষা AI এজেন্টসমূহ আপোনাৰ এপসমূহত সংহতি কৰক।'
  },

  // Playground View Page
  'playground.liveSession': { en: 'Live AI Session', as: 'জীৱন্ত AI সেৱা' },
  'playground.inputScript': { en: 'Input Script:', as: 'ইনপুট লিপি:' },
  'playground.suggested': { en: 'Suggested Prompts', as: 'প্ৰস্তাৱিত প্ৰশ্নসমূহ' },
  'playground.citations': { en: 'Citations & Verification', as: 'উৎস আৰু সত্যাপন' },
  'playground.disclaimer': {
    en: 'Responsible AI Disclosure: Outputs are generated by local language AI models and should be verified for high-impact legal or healthcare decisions.',
    as: 'দায়িত্বশীল AI প্ৰকাশ: স্থানীয় ভাষাৰ AI মডেলৰ দ্বাৰা উত্তৰসমূহ সৃষ্টি কৰা হয়, গুৰুত্বপূৰ্ণ আইনী বা স্বাস্থ্যসিদ্ধান্তৰ বাবে পৰীক্ষা কৰা উচিত।'
  },

  // Footer Text
  'footer.desc': {
    en: 'AI agents built for the languages and realities of Northeast India. Empowering 7 connected state language ecosystems with scientific rigor, open datasets, and deployable intelligent agents.',
    as: 'উত্তৰ-পূব ভাৰতৰ ভাষা আৰু বাস্তৱতাৰ বাবে নিৰ্মিত AI এজেন্ট। বৈজ্ঞানিক সমল আৰু মুক্ত ডাটাসেটৰ সৈতে ৭খন ৰাজ্যৰ ভাষা পৰিস্থিতিতন্ত্ৰক শক্তিশালী কৰা হৈছে।'
  },
  'footer.copyright': {
    en: '© 2026 7SistersLabs — Ideas for a Brighter Northeast | AI Platform & Language R&D. Built by the Northeast, for the world.',
    as: '© ২০২৬ ৭চিষ্টাৰ্চলেব্স — এক উজ্জ্বল উত্তৰ-পূবৰ বাবে ধাৰণা | AI প্লেটফৰ্ম আৰু ভাষা R&D। উত্তৰ-পূবৰ দ্বাৰা নিৰ্মিত, বিশ্বৰ বাবে।'
  }
};

/**
 * Helper to translate key based on selected language code.
 * If language is unsupported or translation key missing, falls back to English.
 */
export function translate(key: string, langCode: string): string {
  const item = TRANSLATIONS[key];
  if (!item) return key;
  
  if (langCode === 'as' && item.as) {
    return item.as;
  }
  return item.en;
}
