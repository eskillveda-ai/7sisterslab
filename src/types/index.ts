export type TabType = 'home' | 'explore' | 'playground' | 'builder' | 'languages' | 'research' | 'developers' | 'chat';

export type LanguageCode = 'en' | 'as' | 'brx' | 'mni' | 'grt' | 'kha' | 'lus' | 'nag' | 'trp';

export interface LanguageInfo {
  code: LanguageCode;
  name: string;
  nativeName: string;
  script: string;
  state: string;
  speakers: string;
  modelSupport: 'Production' | 'Beta' | 'Research';
  datasetSize: string;
  description: string;
  translationSupported?: boolean;
  samplePhrase: {
    original: string;
    english: string;
  };
  benchmarks: {
    translation: number;
    asr: number;
    qa: number;
    hallucination: number;
  };
}

export interface Agent {
  id: string;
  name: string;
  tagline: string;
  description: string;
  category: 'Education' | 'Agriculture' | 'Healthcare' | 'Tourism' | 'Governance' | 'Business' | 'Research' | 'Translation';
  state: string;
  languages: LanguageCode[];
  creator: string;
  isVerified: boolean;
  isOpenSource: boolean;
  rating: number;
  usageCount: number;
  iconName: string;
  samplePrompts: string[];
  systemPrompt?: string;
  citationsEnabled: boolean;
  dataPolicy: string;
  modelFamily: string;
  lastUpdated: string;
}

export interface ResearchPaper {
  id: string;
  title: string;
  authors: string[];
  date: string;
  abstract: string;
  category: string;
  pdfUrl?: string;
  citations: number;
  doi: string;
  tags: string[];
}

export interface BenchmarkItem {
  id: string;
  modelName: string;
  language: string;
  task: string;
  score: number;
  baselineScore: number;
  testSetSize: string;
  evaluatedDate: string;
}

export interface ApiKey {
  id: string;
  name: string;
  keySnippet: string;
  createdDate: string;
  lastUsed: string;
  status: 'Active' | 'Revoked';
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'agent';
  text: string;
  language?: string;
  detectedLanguage?: string;
  audioUrl?: string;
  citations?: { title: string; source: string; snippet: string }[];
  timestamp: string;
}

export interface FacebookMcpConfig {
  isConnected: boolean;
  pageId: string;
  pageName: string;
  appId: string;
  accessTokenSnippet: string;
  webhookUrl: string;
  calendarAccount: string;
  lastVerified: string;
  mcpTools: string[];
}

export type MrBookingStep =
  | 'TRIGGERED'
  | 'OUTSIDE_WINDOW'
  | 'WAITING_FOR_BOOK'
  | 'CONFIRM_MR_ELIGIBILITY'
  | 'PATIENT_REJECTED'
  | 'SELECT_LANGUAGE'
  | 'COLLECT_NAME'
  | 'COLLECT_AGE'
  | 'COLLECT_GENDER'
  | 'COLLECT_PHONE'
  | 'COLLECT_EMAIL'
  | 'COLLECT_COMPANY'
  | 'SELECT_SLOT'
  | 'CHECK_DUPLICATE'
  | 'DUPLICATE_REJECTED'
  | 'REVIEW_CONFIRMATION'
  | 'CONFIRMED'
  | 'FAILED';

export interface MrBookingSession {
  sessionId: string;
  senderId: string;
  channel: 'messenger' | 'instagram';
  step: MrBookingStep;
  appointmentType?: 'MR' | 'Patient';
  language: string;
  fullName: string;
  companyName: string;
  selectedSlot: string; // ISO string or time label e.g., '10:00 AM IST'
  selectedDate: string; // YYYY-MM-DD
  age?: string;
  gender?: string;
  email?: string;
  phone?: string;
  doctorName?: string;
  calendarEventId?: string;
  calendarInviteLink?: string;
  createdAt: string;
  updatedAt: string;
}

export type TaskType = 'general' | 'image' | 'song' | 'slide' | 'carousel' | 'poster' | 'resume' | 'chatdoc';

export interface TaskTemplate {
  id: string;
  taskType: TaskType;
  title: string;
  description: string;
  category: string;
  iconName: string;
  promptSuggestion: string;
  language?: string;
  tags: string[];
  sampleOutput?: any;
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  provider?: 'email' | 'google' | 'facebook' | 'linkedin' | 'github' | 'instagram' | 'guest';
  providerUsername?: string;
  plan: 'free' | 'pro' | 'enterprise';
  preferredLanguage: string;
  createdAt: string;
}

export interface ChatStudioMessage {
  id: string;
  sender: 'user' | 'assistant';
  content: string;
  timestamp: string;
  taskType?: TaskType;
  modelUsed?: string;
  translatedContent?: Record<string, string>; // langCode -> translated text
  creationData?: any; // structured data for slides, carousel, resume, poster, song, image
  tokensUsed?: number;
}

export interface ChatStudioSession {
  id: string;
  title: string;
  taskType: TaskType;
  createdAt: string;
  updatedAt: string;
  messages: ChatStudioMessage[];
  language: string;
}

export interface CreationItem {
  id: string;
  title: string;
  taskType: TaskType;
  createdAt: string;
  previewUrl?: string;
  data: any;
}
