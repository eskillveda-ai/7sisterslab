import type { Agent, LanguageInfo, ResearchPaper, BenchmarkItem, ApiKey } from '../types';

export const LANGUAGES: Record<string, LanguageInfo> = {
  en: {
    code: 'en',
    name: 'English',
    nativeName: 'English (Default)',
    script: 'Latin Script',
    state: 'Global / Default',
    speakers: 'Global',
    modelSupport: 'Production',
    datasetSize: 'Standard UI Dataset',
    description: 'Default platform interface language for 7SistersLabs.',
    translationSupported: true,
    samplePhrase: {
      original: 'Hello! How can I assist you today?',
      english: 'Hello! How can I assist you today?'
    },
    benchmarks: {
      translation: 98.0,
      asr: 99.0,
      qa: 95.0,
      hallucination: 1.0
    }
  },
  as: {
    code: 'as',
    name: 'Assamese',
    nativeName: 'অসমীয়া',
    script: 'Bengali-Assamese Script',
    state: 'Assam',
    speakers: '15.3 Million',
    modelSupport: 'Production',
    datasetSize: '1.2M Sentences / 850 hrs Audio',
    description: 'Official language of Assam, widely spoken across the Brahmaputra Valley with rich literary heritage.',
    samplePhrase: {
      original: 'নমস্কাৰ! মই আপোনাক কেনেদৰে সহায় কৰিব পাৰোঁ?',
      english: 'Hello! How can I assist you today?'
    },
    benchmarks: {
      translation: 89.4,
      asr: 92.1,
      qa: 87.8,
      hallucination: 3.2
    }
  },
  brx: {
    code: 'brx',
    name: 'Bodo',
    nativeName: 'बर\'',
    script: 'Devanagari Script',
    state: 'Assam (BTR)',
    speakers: '1.5 Million',
    modelSupport: 'Production',
    datasetSize: '450K Sentences / 320 hrs Audio',
    description: 'Sino-Tibetan language spoken mainly in the Bodoland Territorial Region of Assam.',
    samplePhrase: {
      original: 'खुमुलै! आं नोंखौ माबायदि मदद खालामनो हागोन?',
      english: 'Greetings! How may I be of help to you?'
    },
    benchmarks: {
      translation: 83.2,
      asr: 86.5,
      qa: 81.0,
      hallucination: 4.8
    }
  },
  mni: {
    code: 'mni',
    name: 'Manipuri (Meitei)',
    nativeName: 'মৈতৈলোন্ / ꯃꯩꯇꯩꯂꯣꯟ',
    script: 'Meitei Mayek / Bengali Script',
    state: 'Manipur',
    speakers: '1.8 Million',
    modelSupport: 'Production',
    datasetSize: '680K Sentences / 410 hrs Audio',
    description: 'Official language of Manipur with dual script support (Meitei Mayek & Bengali script).',
    samplePhrase: {
      original: 'ꯈꯨꯔꯨꯝꯖꯔꯤ! ꯑꯩꯅꯥ ꯅꯉꯕꯨ ꯀꯔꯝꯅꯥ ꯃꯇꯦꯡ ꯄꯥꯡꯕꯥ ꯌꯥꯒꯅꯤ?',
      english: 'Greetings! How can I assist you?'
    },
    benchmarks: {
      translation: 86.7,
      asr: 89.2,
      qa: 84.5,
      hallucination: 3.9
    }
  },
  kha: {
    code: 'kha',
    name: 'Khasi',
    nativeName: 'Ka Ktien Khasi',
    script: 'Latin Script',
    state: 'Meghalaya',
    speakers: '1.1 Million',
    modelSupport: 'Production',
    datasetSize: '390K Sentences / 280 hrs Audio',
    description: 'Austroasiatic language spoken in the Khasi Hills of Meghalaya using the Latin alphabet.',
    samplePhrase: {
      original: 'Khublei Shibun! Kiei kiba nga lah ban yarap ia phi?',
      english: 'Greetings! What can I help you with?'
    },
    benchmarks: {
      translation: 82.5,
      asr: 85.8,
      qa: 80.2,
      hallucination: 5.1
    }
  },
  grt: {
    code: 'grt',
    name: 'Garo',
    nativeName: 'A·chik Kku',
    script: 'Latin Script',
    state: 'Meghalaya',
    speakers: '1.2 Million',
    modelSupport: 'Beta',
    datasetSize: '290K Sentences / 210 hrs Audio',
    description: 'Sino-Tibetan language spoken in the Garo Hills region of Meghalaya and adjacent areas.',
    samplePhrase: {
      original: 'Nambegipa sal! Anga nang·ko maikai dakchakna man·gen?',
      english: 'Good day! How can I help you?'
    },
    benchmarks: {
      translation: 78.9,
      asr: 82.3,
      qa: 76.4,
      hallucination: 6.3
    }
  },
  lus: {
    code: 'lus',
    name: 'Mizo',
    nativeName: 'Mizo Ṭawng',
    script: 'Latin Script',
    state: 'Mizoram',
    speakers: '850,000',
    modelSupport: 'Production',
    datasetSize: '510K Sentences / 380 hrs Audio',
    description: 'Official language of Mizoram, known for high literacy rate and rich vocal storytelling tradition.',
    samplePhrase: {
      original: 'Chibai! Engtin nge ka puih theih ang che?',
      english: 'Hello! How may I assist you today?'
    },
    benchmarks: {
      translation: 87.1,
      asr: 90.4,
      qa: 85.9,
      hallucination: 3.7
    }
  },
  nag: {
    code: 'nag',
    name: 'Nagamese',
    nativeName: 'Nagamese',
    script: 'Latin Script',
    state: 'Nagaland',
    speakers: '500,000+',
    modelSupport: 'Beta',
    datasetSize: '220K Sentences / 180 hrs Audio',
    description: 'Creole language serving as the lingua franca across the diverse hill tribes of Nagaland.',
    samplePhrase: {
      original: 'Khalo! Moi apnake kenekai modod koribole paribo?',
      english: 'Hello! How can I help you today?'
    },
    benchmarks: {
      translation: 79.5,
      asr: 81.2,
      qa: 77.0,
      hallucination: 5.9
    }
  },
  trp: {
    code: 'trp',
    name: 'Kokborok (Tripuri)',
    nativeName: 'ककबरक',
    script: 'Bengali / Koloma Script',
    state: 'Tripura',
    speakers: '1.0 Million',
    modelSupport: 'Beta',
    datasetSize: '310K Sentences / 230 hrs Audio',
    description: 'Sino-Tibetan language spoken by the Tripuri communities across Tripura.',
    samplePhrase: {
      original: 'Khulumkha! Ang nungno mwrwi yarap khlanai?',
      english: 'Greetings! How can I assist you?'
    },
    benchmarks: {
      translation: 80.8,
      asr: 83.6,
      qa: 79.1,
      hallucination: 5.4
    }
  }
};

export const FEATURED_AGENTS: Agent[] = [
  {
    id: 'as-assistant',
    name: 'Assamese Assistant',
    tagline: 'Your AI companion in Assamese for learning, translation, and local knowledge.',
    description: 'Comprehensive conversational AI tuned for Brahmaputra cultural nuances, administrative paperwork, agricultural advice, and high-precision Assamese text & voice processing.',
    category: 'Education',
    state: 'Assam',
    languages: ['as'],
    creator: '7 Sisters Language Lab',
    isVerified: true,
    isOpenSource: true,
    rating: 4.9,
    usageCount: 48200,
    iconName: 'Sparkles',
    samplePrompts: [
      'Tell me about Kaziranga National Park in Assamese',
      'Translate this legal notice into standard Assamese',
      'Give me advice on tea garden cultivation in Dibrugarh',
      'Help me write a formal letter in Assamese script'
    ],
    systemPrompt: 'You are Assamese Assistant, an AI developed by 7 Sisters Lab. Speak fluently in Assamese (অসমীয়া) with polite, culturally grounded, and precise phrasing.',
    citationsEnabled: true,
    dataPolicy: 'Zero data retention for private chats. Opt-in for research fine-tuning.',
    modelFamily: '7S-NE-Llama-3-8B-v2',
    lastUpdated: '2026-08-28'
  },
  {
    id: 'mizo-guide',
    name: 'Mizo Cultural & Travel Guide',
    tagline: 'Explore Mizoram’s culture, traditions, geography, and local phrases.',
    description: 'Specialized guide grounded in Mizoram tourist routes, festival calendars (Chapchar Kut), local dialects, and community hospitality guidelines.',
    category: 'Tourism',
    state: 'Mizoram',
    languages: ['lus'],
    creator: 'Mizoram Innovation Hub & 7S',
    isVerified: true,
    isOpenSource: true,
    rating: 4.85,
    usageCount: 23100,
    iconName: 'Compass',
    samplePrompts: [
      'What are the best places to visit in Aizawl during Chapchar Kut?',
      'How do I say "Thank you very much" in polite Mizo?',
      'Explain the significance of Cheraw bamboo dance',
      'Suggest a 3-day itinerary for Reiek Peak and Hmuifang'
    ],
    citationsEnabled: true,
    dataPolicy: 'Public domain tourism data. No personal logs saved.',
    modelFamily: '7S-Mizo-Mistral-7B',
    lastUpdated: '2026-09-01'
  },
  {
    id: 'mr-booking-agent',
    name: 'Anam Cara',
    tagline: 'Official appointment booking agent & Google Calendar connector for Dr. Dinesh Agarwal Clinic.',
    description: 'Intelligent appointment scheduling assistant for Dr. Dinesh Agarwal Clinic. Validates the 10:00 AM – 12:00 PM IST booking window, checks appointment eligibility, prevents duplicate bookings, and schedules appointments directly onto Google Calendar.',
    category: 'Healthcare',
    state: 'Assam',
    languages: ['en', 'as', 'mni', 'lus', 'kha', 'brx', 'grt', 'nag', 'trp'],
    creator: 'Dr. Dinesh Agarwal Clinic & 7SistersLabs',
    isVerified: true,
    isOpenSource: true,
    rating: 4.98,
    usageCount: 52400,
    iconName: 'Calendar',
    samplePrompts: [
      'Book an appointment with Dr. Dinesh Agarwal Clinic',
      'Check available slots for today (10:00 AM - 12:00 PM IST)',
      'Schedule consultation with Dr. Dinesh Agarwal',
      'What are the clinic visiting hours and guidelines?'
    ],
    systemPrompt: 'You are Anam Cara, the official Appointment Booking Agent for Dr. Dinesh Agarwal Clinic. You assist both Medical Representatives (MR) and Patients. For MR meetings (10:00 AM - 12:00 PM IST), you collect language, full name, and company/organization name, verifying monthly duplicate visits. For Patient consultations (1:00 PM - 5:00 PM IST), you collect language, patient full name, age, gender, contact phone number, and email—never asking patients for a company name. You schedule confirmed appointments directly into Google Calendar with calendar invite links.',
    citationsEnabled: true,
    dataPolicy: 'Strict Google Calendar & Clinic OAuth security policy. No sensitive logs stored.',
    modelFamily: '7S-MCP-BookingEngine-v3.6',
    lastUpdated: '2026-09-11'
  },
  {
    id: 'social-agent',
    name: 'Social AI Agent Studio',
    tagline: 'Autonomous Reels & Shorts generator with multi-agent pipeline powered by Gemini 2.5 Flash.',
    description: 'Transform concepts into viral short-form videos. Multi-agent workflow handles Trend Ideation, Scene Scripting, Storyboard Directing, Indic Voice Narration, Kinetic Captions, and YouTube & Social publishing.',
    category: 'Business',
    state: 'Global',
    languages: ['en', 'as', 'mni', 'lus', 'kha', 'brx', 'grt', 'nag', 'trp'],
    creator: '7 Sisters AI Lab',
    isVerified: true,
    isOpenSource: true,
    rating: 4.97,
    usageCount: 68100,
    iconName: 'Share2',
    samplePrompts: [
      'Create a 30-second reel on 5 Study Tips for Class 10 Students',
      'Generate an educational vertical short for Python in 60 Seconds',
      'Turn my startup idea into a high-retention Instagram Reel',
      'Draft a YouTube Short about Northeast India tourism'
    ],
    systemPrompt: 'You are the Social AI Agent Studio, orchestrating 7 autonomous workflow agents with Google Gemini 2.5 Flash for high-retention vertical reels, shorts, and social media content.',
    citationsEnabled: true,
    dataPolicy: 'OAuth least-privilege token encryption. Explicit approval before social publishing.',
    modelFamily: 'Gemini-2.5-Flash-MultiAgent',
    lastUpdated: '2026-10-12'
  },
  {
    id: 'naga-bot',
    name: 'Naga Knowledge & Heritage Bot',
    tagline: 'Answers about Nagaland’s history, tribe traditions, and Nagamese conversations.',
    description: 'Grounded in oral histories, Hornbill festival archives, multi-tribe linguistic nuances, and governance documentation for Nagaland.',
    category: 'Research',
    state: 'Nagaland',
    languages: ['nag'],
    creator: 'Nagaland University AI Cell',
    isVerified: true,
    isOpenSource: false,
    rating: 4.8,
    usageCount: 19400,
    iconName: 'BookOpen',
    samplePrompts: [
      'Tell me about the 16 major tribes of Nagaland',
      'How does Nagamese function as a bridge language in Kohima?',
      'What is the historical significance of Khonoma Green Village?',
      'Explain Hornbill Festival dates and cultural highlights'
    ],
    citationsEnabled: true,
    dataPolicy: 'Grounded in peer-reviewed ethnographic records.',
    modelFamily: '7S-Nagamese-v1.4',
    lastUpdated: '2026-08-15'
  },
  {
    id: 'tripuri-tutor',
    name: 'Tripuri Language & History Tutor',
    tagline: 'Learn and practice Kokborok with an interactive AI tutor.',
    description: 'Interactive language learning assistant supporting vocabulary drills, grammar explanations, audio pronunciation, and Tripura folk stories.',
    category: 'Education',
    state: 'Tripura',
    languages: ['trp'],
    creator: 'Kokborok Tei Hukumu Mission',
    isVerified: true,
    isOpenSource: true,
    rating: 4.92,
    usageCount: 15800,
    iconName: 'GraduationCap',
    samplePrompts: [
      'Teach me 10 basic Kokborok greetings with English meanings',
      'Explain Kokborok grammar rules for present tense verbs',
      'Tell me the legend of Ujjayanta Palace in Agartala',
      'Practice a short conversation in Kokborok'
    ],
    citationsEnabled: true,
    dataPolicy: 'Educational anonymized telemetry only.',
    modelFamily: '7S-Kokborok-Tutor-7B',
    lastUpdated: '2026-09-04'
  },
  {
    id: 'meitei-agri',
    name: 'Meitei Farmer Advisor',
    tagline: 'Precision agricultural guidance for Manipur’s valley and hill farming.',
    description: 'Real-time agronomic assistant for rice varieties, organic farming techniques, weather warnings, and market prices in Imphal East/West.',
    category: 'Agriculture',
    state: 'Manipur',
    languages: ['mni'],
    creator: 'Central Agricultural University Imphal',
    isVerified: true,
    isOpenSource: true,
    rating: 4.88,
    usageCount: 31200,
    iconName: 'Wheat',
    samplePrompts: [
      'How to control pest infestation in Chak-Hao black rice crops?',
      'What is the recommended fertilizer schedule for Loktak basin paddy?',
      'Give me current mandi prices for organic ginger in Imphal',
      'Explain soil moisture management for hill slope farming'
    ],
    citationsEnabled: true,
    dataPolicy: 'ICAR approved dataset grounding.',
    modelFamily: '7S-Agri-Meitei-v2',
    lastUpdated: '2026-08-30'
  },
  {
    id: 'khasi-health',
    name: 'Khasi Health Navigator',
    tagline: 'Community health information and medical translation in Khasi.',
    description: 'Provides health literacy, maternal care advice, symptom checking warnings, and medical prescription translation in Ka Ktien Khasi.',
    category: 'Healthcare',
    state: 'Meghalaya',
    languages: ['kha'],
    creator: 'NEIGRIHMS Research Group',
    isVerified: true,
    isOpenSource: false,
    rating: 4.95,
    usageCount: 28900,
    iconName: 'Activity',
    samplePrompts: [
      'Explain child vaccination schedules in simple Khasi',
      'Translate doctor instructions: "Take 1 tablet after food twice daily"',
      'What are early signs of monsoon fever to watch out for in Shillong?',
      'Where is the nearest primary health center in Sohra?'
    ],
    citationsEnabled: true,
    dataPolicy: 'Strict HIPAA-level privacy; non-authoritative advisory disclaimer.',
    modelFamily: '7S-BioMed-Khasi-v1',
    lastUpdated: '2026-09-02'
  },
  {
    id: 'bodo-legal',
    name: 'Bodo Governance & Legal Helper',
    tagline: 'Simplify government schemes, land records, and welfare applications in Bodo.',
    description: 'Assists citizens in understanding BTR welfare policies, land rights, scholarship forms, and civic rights in Devanagari Bodo script.',
    category: 'Governance',
    state: 'Assam (BTR)',
    languages: ['brx'],
    creator: 'Bodoland Digital Rights Lab',
    isVerified: true,
    isOpenSource: true,
    rating: 4.79,
    usageCount: 14200,
    iconName: 'Scale',
    samplePrompts: [
      'How to apply for Bodoland Student Welfare Scholarship online?',
      'Summarize the land registration guidelines for Kokrajhar district',
      'Translate municipal grievance form into Bodo',
      'What documents are needed for rural housing scheme application?'
    ],
    citationsEnabled: true,
    dataPolicy: 'Official Gazette verified dataset.',
    modelFamily: '7S-Gov-Bodo-7B',
    lastUpdated: '2026-08-20'
  },
  {
    id: 'garo-tourist',
    name: 'Garo Hills Tourism & Eco Guide',
    tagline: 'Discover Tura Peak, Nokrek Biosphere, and Garo cultural heritage.',
    description: 'Specialized guide for ecotourism, cave explorations in Garo Hills, Wangala festival schedules, and local homestay bookings.',
    category: 'Tourism',
    state: 'Meghalaya',
    languages: ['grt'],
    creator: 'Meghalaya Tourism R&D',
    isVerified: true,
    isOpenSource: true,
    rating: 4.82,
    usageCount: 11500,
    iconName: 'Trees',
    samplePrompts: [
      'What is the best time to visit Nokrek Biosphere Reserve?',
      'Explain the rituals of Wangala 100-Drums Festival',
      'How do I travel from Guwahati to Tura by road?',
      'Suggest a 2-day trekking trail in South Garo Hills'
    ],
    citationsEnabled: true,
    dataPolicy: 'Verified local guide data.',
    modelFamily: '7S-Garo-Eco-v1',
    lastUpdated: '2026-08-25'
  }
];

export const RESEARCH_PAPERS: ResearchPaper[] = [
  {
    id: 'paper-1',
    title: '7S-Bench: A Multilingual Benchmark for Northeast Indian Languages',
    authors: ['Dr. Anupam Baruah', 'Prof. Mary Lyngdoh', 'Dr. L. Somorendro Singh'],
    date: 'August 2026',
    abstract: 'We present 7S-Bench, an evaluation suite spanning 8 major languages of Northeast India across translation, speech recognition, instruction following, and cultural grounding.',
    category: 'Benchmarks',
    citations: 42,
    doi: '10.7sisterslab.org/res/2026.08.001',
    tags: ['Benchmark', 'Low-Resource NLP', 'Northeast India', 'Aeneas-Eval']
  },
  {
    id: 'paper-2',
    title: 'Aeneas-ASR: Self-Supervised Speech Representation Learning for Tonal & Hill Dialects',
    authors: ['Taba Riang', 'R. Lalthantluanga', 'Siddharth Sarma'],
    date: 'July 2026',
    abstract: 'Exploring self-supervised acoustic models trained on 2,500 hours of unannotated speech across Mizo, Khasi, Garo, and Nagamese spoken streams.',
    category: 'Speech AI',
    citations: 28,
    doi: '10.7sisterslab.org/res/2026.07.014',
    tags: ['Speech Recognition', 'Self-Supervised', 'Audio Datasets']
  },
  {
    id: 'paper-3',
    title: 'Meitei Mayek OCR & Script Normalization in Multimodal Large Language Models',
    authors: ['K. Chingkhei Meitei', 'Dr. Debabrata Das'],
    date: 'May 2026',
    abstract: 'A novel approach to digitizing historical Meitei manuscripts and normalizing script variants for LLM tokenizer integration.',
    category: 'Computer Vision & OCR',
    citations: 19,
    doi: '10.7sisterslab.org/res/2026.05.089',
    tags: ['OCR', 'Meitei Mayek', 'Multimodal', 'Script Preservation']
  }
];

export const BENCHMARKS: BenchmarkItem[] = [
  {
    id: 'b-1',
    modelName: '7S-NE-Llama-3-8B-v2',
    language: 'Assamese',
    task: 'Machine Translation (BLEU)',
    score: 38.6,
    baselineScore: 24.1,
    testSetSize: '5,000 sentences',
    evaluatedDate: '2026-08-25'
  },
  {
    id: 'b-2',
    modelName: '7S-Mizo-Mistral-7B',
    language: 'Mizo',
    task: 'Instruction Following (chrf+)',
    score: 64.2,
    baselineScore: 41.8,
    testSetSize: '2,500 prompts',
    evaluatedDate: '2026-08-28'
  },
  {
    id: 'b-3',
    modelName: '7S-BioMed-Khasi-v1',
    language: 'Khasi',
    task: 'Medical QA Accuracy (%)',
    score: 84.5,
    baselineScore: 52.0,
    testSetSize: '1,200 QA pairs',
    evaluatedDate: '2026-09-01'
  },
  {
    id: 'b-4',
    modelName: '7S-Agri-Meitei-v2',
    language: 'Manipuri (Meitei)',
    task: 'Domain Knowledge Precision',
    score: 88.1,
    baselineScore: 59.3,
    testSetSize: '1,800 queries',
    evaluatedDate: '2026-08-30'
  }
];

export const MOCK_API_KEYS: ApiKey[] = [
  {
    id: 'key-1',
    name: 'Production App Key',
    keySnippet: '7s_live_9f8a3b...7c1d',
    createdDate: '2026-07-12',
    lastUsed: '2 mins ago',
    status: 'Active'
  },
  {
    id: 'key-2',
    name: 'Research Sandbox Key',
    keySnippet: '7s_test_4e2c8a...1b9f',
    createdDate: '2026-08-01',
    lastUsed: '1 hour ago',
    status: 'Active'
  }
];
