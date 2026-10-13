export type TabType = 'home' | 'explore' | 'playground' | 'builder' | 'languages' | 'research' | 'developers' | 'chat' | 'web-app-agent' | 'interior-designer' | 'grihai' | 'youtube-studio' | 'social-agent';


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

// ==================== Web App Agent Platform Types ====================

export interface WebAppLogo {
  id: string;
  name: string;
  style: string;
  concept: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
  };
  svg: string;
}

export interface WebAppCollage {
  id: string;
  title: string;
  theme: string;
  tagline: string;
  color_palette: string[];
  components: string[];
  layout_preview_svg: string;
}

export interface WebAppScreen {
  id: string;
  page_name: string;
  purpose: string;
  enhancements: string[];
  mockup_preview: string;
}

export interface GitBranchItem {
  name: string;
  description: string;
  status: 'pending_review' | 'merged_to_develop' | 'rejected';
  commits_count: number;
  changes_summary: string;
}

export interface CodingAgentOption {
  id: 'gemini' | 'gpt' | 'claude' | 'deepseek';
  provider: 'gemini' | 'gpt' | 'claude' | 'deepseek';
  name: string;
  model: string;
  avatar: string;
  badge?: string;
  description: string;
  capabilities: string[];
  token_velocity?: string;
  architecture_focus?: string;
  microservices_template?: string;
  recommended?: boolean;
}

export interface MicroservicesArchitecture {
  ui_service: {
    name: string;
    framework: string;
    port: number;
    description: string;
    files: { path: string; summary: string }[];
  };
  backend_service: {
    name: string;
    framework: string;
    port: number;
    description: string;
    files: { path: string; summary: string }[];
  };
  api_service: {
    name: string;
    framework: string;
    port: number;
    description: string;
    files: { path: string; summary: string }[];
  };
  sandbox_status: 'ready' | 'generating' | 'compiled' | 'running';
  pull_request?: {
    id: string;
    title: string;
    branch: string;
    base_branch: string;
    commits: number;
    status: 'open' | 'merged_to_develop' | 'closed';
    url?: string;
    summary: string;
  };
}

export interface WebAppProject {
  id: string;
  user_id: string;
  name: string;
  summary_idea: string;
  detailed_description?: string;
  logo_prompt?: string;
  logos?: WebAppLogo[];
  selected_logo?: WebAppLogo | null;
  pending_logo_preview?: WebAppLogo | null;
  collages?: WebAppCollage[];
  selected_collage?: WebAppCollage | null;
  pending_collage_preview?: WebAppCollage | null;
  figma_design?: {
    file_key?: string;
    figma_url?: string;
    frame_name?: string;
    design_tokens?: {
      colors: Record<string, string>;
      typography: Record<string, string>;
      spacing: Record<string, string>;
      radii: Record<string, string>;
    };
    preview_svg?: string;
    export_status?: string;
  } | null;
  stitch_status?: string;
  stitch_screens?: WebAppScreen[];
  selected_final_screens?: WebAppScreen[];
  selected_coding_agent?: CodingAgentOption | null;
  microservices_architecture?: MicroservicesArchitecture | null;
  github_repo?: {
    tool?: string;
    status?: string;
    mode?: string;
    repo_name?: string;
    full_name?: string;
    html_url?: string;
    clone_url?: string;
    default_branch?: string;
    created_at?: string;
  } | null;
  github_branches?: GitBranchItem[];
  vercel_project?: {
    tool?: string;
    status?: string;
    mode?: string;
    project_name?: string;
    deployment_id?: string;
    preview_url?: string;
    production_url?: string;
    branch?: string;
    framework?: string;
    target?: string;
    deployed_at?: string;
  } | null;
  current_step: number; // 1 to 6
  status: string;
  created_at?: string;
  updated_at?: string;
}

export interface AgentLogEntry {
  id: string;
  project_id: string;
  agent_type: string;
  action: string;
  input_payload?: any;
  output_payload?: any;
  mcp_tool_calls?: any[];
  created_at: string;
}
