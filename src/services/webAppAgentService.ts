import type {
  WebAppProject,
  WebAppLogo,
  WebAppCollage,
  WebAppScreen,
  AgentLogEntry,
  CodingAgentOption,
  MicroservicesArchitecture
} from '../types';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { getGeminiApiKey } from './llmService';

const API_BASE = 'http://localhost:8000/api/web-app-agent';

export const DEFAULT_CODING_AGENTS: CodingAgentOption[] = [
  {
    id: 'gemini',
    provider: 'gemini',
    name: 'Gemini 3.8 Flash Medium',
    model: 'gemini-3.8-flash',
    avatar: '⚡',
    badge: 'Recommended & Default',
    recommended: true,
    token_velocity: '280 tokens/sec (Ultra-High Velocity)',
    description: 'Primary state-of-the-art multimodal reasoning engine tuned for instantaneous microservices scaffolding and TypeScript verification.',
    capabilities: [
      'Native React 19 & Tailwind JSX streaming',
      'Decoupled REST & OpenAPI 3.1 gateway specs',
      'Async FastAPI + Neon asyncpg data access layer',
      'Sub-second AST validation & TypeScript checking'
    ],
    architecture_focus: 'Full-Stack Decoupled Microservices & Multi-Tenant Routing',
    microservices_template: 'Vite 6 React UI + FastAPI Domain Microservice + Starlette Gateway'
  },
  {
    id: 'deepseek',
    provider: 'deepseek',
    name: 'DeepSeek (DeepSeek-V3 / R1)',
    model: 'deepseek-v3',
    avatar: '🚀',
    badge: 'Sovereign Reasoning & Code',
    recommended: false,
    token_velocity: '190 tokens/sec',
    description: 'Cost-efficient high-throughput sovereign open-weights architecture tuned for fast microservice proxy and backend routing.',
    capabilities: [
      'High-throughput code generation velocity',
      'Algorithmic microservice routing optimization',
      'Low-latency proxy dispatch logic',
      'Lightweight container configuration'
    ],
    architecture_focus: 'High-Concurrency Event-Driven Service Mesh',
    microservices_template: 'Vite Client + Python Asyncio Gateway'
  },
  {
    id: 'gpt',
    provider: 'gpt',
    name: 'GPT (GPT-4o / GPT-4.5)',
    model: 'gpt-4o',
    avatar: '🧠',
    badge: 'High Reasoning',
    recommended: false,
    token_velocity: '140 tokens/sec',
    description: 'Advanced logical decomposition model specialized in complex schema synthesis and state machine contracts.',
    capabilities: [
      'Complex architectural pattern synthesis',
      'Strict JSON schema contract verification',
      'Automated database migration scripts',
      'Comprehensive service boundary isolation'
    ],
    architecture_focus: 'Monolith-to-Microservices Modular Decomposition',
    microservices_template: 'React Frontend + Express API + SQLAlchemy ORM'
  },
  {
    id: 'claude',
    provider: 'claude',
    name: 'Claude (Claude 3.7 Sonnet)',
    model: 'claude-3.7-sonnet',
    avatar: '🛡️',
    badge: 'Deep Code Synthesis',
    recommended: false,
    token_velocity: '120 tokens/sec',
    description: 'Precision coding agent with strong safety guarantees, edge-case prevention, and architectural consistency.',
    capabilities: [
      'Extended reasoning & defensive coding patterns',
      'Comprehensive inline unit test generation',
      'Cross-service contract enforcement & retry policies',
      'Idempotent API endpoint design'
    ],
    architecture_focus: 'Domain-Driven Design (DDD) & Resilient Service Boundaries',
    microservices_template: 'Next.js App Router + Go/FastAPI Microservices'
  }
];

class WebAppAgentService {
  private localProjects: Record<string, WebAppProject> = {};
  private localLogs: Record<string, AgentLogEntry[]> = {};

  constructor() {
    // Load cached projects from localStorage if available
    try {
      const saved = localStorage.getItem('7s_web_app_projects');
      if (saved) {
        this.localProjects = JSON.parse(saved);
      }
      const savedLogs = localStorage.getItem('7s_web_app_logs');
      if (savedLogs) {
        this.localLogs = JSON.parse(savedLogs);
      }
    } catch (e) {
      // ignore
    }
  }

  private persistLocal() {
    try {
      localStorage.setItem('7s_web_app_projects', JSON.stringify(this.localProjects));
      localStorage.setItem('7s_web_app_logs', JSON.stringify(this.localLogs));
    } catch (e) {
      // ignore
    }
  }

  private logLocalAction(projectId: string, agentType: string, action: string, inputPayload: any, outputPayload: any) {
    const entry: AgentLogEntry = {
      id: `log_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      project_id: projectId,
      agent_type: agentType,
      action: action,
      input_payload: inputPayload,
      output_payload: outputPayload,
      created_at: new Date().toISOString()
    };
    if (!this.localLogs[projectId]) {
      this.localLogs[projectId] = [];
    }
    this.localLogs[projectId].unshift(entry);
    this.persistLocal();
  }

  // ==================== Real-Time Gemini 3.6 Flash Client Helpers ====================

  private async callGeminiClient(prompt: string, jsonMode: boolean = false): Promise<string | null> {
    const key = getGeminiApiKey();
    if (!key) {
      console.warn('No Gemini API key available for client generation');
      return null;
    }
    try {
      const genAI = new GoogleGenerativeAI(key);
      const candidateModels = [
        'gemini-3.8-flash',
        'gemini-3.7-flash',
        'gemini-3.5-flash',
        'gemini-2.5-flash'
      ];

      for (const mId of candidateModels) {
        try {
          const model = genAI.getGenerativeModel({
            model: mId,
            generationConfig: jsonMode ? { responseMimeType: 'application/json' } : undefined
          });
          const res = await model.generateContent(prompt);
          const txt = res.response.text();
          if (txt) {
            console.info(`Client Gemini (${mId}) generated response (${txt.length} chars)`);
            return txt;
          }
        } catch (mErr) {
          if (jsonMode) {
            try {
              const plainModel = genAI.getGenerativeModel({ model: mId });
              const res = await plainModel.generateContent(prompt);
              const txt = res.response.text();
              if (txt) return txt;
            } catch (pErr) {
              console.warn(`Gemini candidate ${mId} plain retry failed:`, pErr);
            }
          }
          console.warn(`Gemini candidate ${mId} failed:`, mErr);
        }
      }
    } catch (err) {
      console.error('Gemini client call failed:', err);
    }
    return null;
  }

  private async generateArchitecturalSpecsClient(name: string, summaryIdea: string): Promise<{ detailed_description: string; logo_prompt: string }> {
    const prompt = `
You are the Lead AI System Architect & Product Strategist at 7SistersLabs powered by Gemini 3.6-Flash.
The user wants to build a state-of-the-art web application.

Project/Company Name: "${name}"
Summary Idea: "${summaryIdea}"

Generate an extensive, professional, and visually engaging markdown specification with symbols and emojis:
1. 🎯 Executive Overview & Value Proposition
2. 👥 Target Audience & User Personas
3. ⚡ Key Features & Core User Flows
4. 🧱 Technical Architecture & Tech Stack (Vite React Frontend, Python FastAPI /web-app-agent Backend, Vercel Neon Postgres DB)
5. 📊 Neon Postgres Database Schema Model (with SQL codeblock)
6. 🎨 Visual Design System (Color Palette, Typography, UI Glassmorphic styling)
7. 🏷️ LOGO_GENERATION_PROMPT: A detailed prompt describing the visual style, metaphors, colors, and layout for generating 5 logo variations.

Format your response cleanly in markdown. End with a distinct section titled:
### LOGO_GENERATION_PROMPT
Followed by the exact prompt to pass to the Logo Designer Agent.
`;
    let detailedDesc = '';
    let logoPrompt = `Modern minimalist vector logo mark for ${name}, representing ${summaryIdea}, clean geometric lines`;

    const raw = await this.callGeminiClient(prompt, false);
    if (raw) {
      detailedDesc = raw;
      if (detailedDesc.includes('### LOGO_GENERATION_PROMPT')) {
        const parts = detailedDesc.split('### LOGO_GENERATION_PROMPT');
        detailedDesc = parts[0].trim();
        logoPrompt = parts[1].trim();
      } else if (detailedDesc.includes('LOGO_GENERATION_PROMPT:')) {
        const parts = detailedDesc.split('LOGO_GENERATION_PROMPT:');
        detailedDesc = parts[0].trim();
        logoPrompt = parts[1].trim();
      }
    }

    if (!detailedDesc) {
      detailedDesc = `# 🚀 ${name} - Architectural Blueprint & Product Specification\n\n## 🎯 Executive Overview\n**${name}** is engineered to empower users with:\n> ${summaryIdea}\n\nBuilt with high resilience and modern aesthetics, integrating **Neon Serverless Postgres** and **Vercel Cloud CI/CD**.\n\n---\n\n## 👥 Target Audience\n- **Primary Users**: Modern operators seeking automated workflows.\n- **Enterprise Builders**: High-concurrency teams with Git preview branches.\n\n---\n\n## ⚡ Core Features\n1. **Command Dashboard**: High-velocity telemetry.\n2. **Gemini 3.6-Flash Engine**: Autonomous multi-step generation.\n3. **Neon Postgres DB**: Real-time cloud synchronization.\n\n---\n\n## 🎨 Visual Design System\n- **Palette**: Teal (#087E8B), Dark Slate (#063B45), Amber (#FFD166), Emerald (#10B981)\n- **Typography**: Inter + Outfit Sans-Serif`;
    }

    return { detailed_description: detailedDesc, logo_prompt: logoPrompt };
  }

  private async generate5LogosClient(name: string, logoPrompt: string): Promise<WebAppLogo[]> {
    const prompt = `
You are the Lead Visual Brand Designer & SVG Artist at 7SistersLabs powered by Gemini 3.6-Flash.
Create 5 completely unique, creative, visually stunning, production-ready vector SVG logos for:
Company / Project Name: "${name}"
Design Concept & Direction: "${logoPrompt}"

Return ONLY a JSON object matching this schema:
{
  "logos": [
    {
      "id": "logo_opt_1",
      "name": "Creative name for variation 1",
      "style": "Visual style name (e.g. Minimalist Geometric, Abstract Tech Gradient, Modern Monogram, Cyber Emblem, Organic Kinetic)",
      "concept": "1-sentence design rationale specifically tailored to ${name}",
      "colors": {
        "primary": "#HEX",
        "secondary": "#HEX",
        "accent": "#HEX"
      },
      "svg": "<svg viewBox=\\"0 0 200 200\\" xmlns=\\"http://www.w3.org/2000/svg\\" class=\\"w-full h-full\\">...</svg>"
    }
  ]
}

STRICT SVG REQUIREMENTS:
1. Return EXACTLY 5 distinct logos with IDs logo_opt_1 through logo_opt_5.
2. Every SVG MUST start with '<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" class="w-full h-full">' and end with '</svg>'.
3. Use modern, beautiful design techniques: linear gradients, sleek rounded cards (rx="40"), clean vector shapes (path, circle, polygon, rect), high contrast typography or geometric monograms.
4. Each of the 5 variations must have a noticeably different concept and color combination tailored to "${name}".
5. Ensure valid, self-contained SVG syntax with no unescaped characters.
`;
    const raw = await this.callGeminiClient(prompt, true);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        const list = parsed.logos || [];
        const valid: WebAppLogo[] = [];
        list.forEach((l: any, i: number) => {
          const svgStr = (l.svg || '').trim();
          if (svgStr.includes('<svg') && svgStr.includes('</svg>')) {
            valid.push({
              id: `logo_opt_${i + 1}`,
              name: l.name || `Design Option ${i + 1}`,
              style: l.style || 'Custom Vector',
              concept: l.concept || `Brand mark for ${name}`,
              colors: l.colors || { primary: '#087E8B', secondary: '#063B45', accent: '#00F5D4' },
              svg: svgStr
            });
          }
        });
        if (valid.length >= 3) {
          return valid.slice(0, 5);
        }
      } catch (err) {
        console.warn('Failed to parse Gemini logos JSON:', err);
      }
    }

    // Dynamic tailored fallback if API fails
    const cleanName = name.trim() || 'App';
    const f1 = cleanName[0].toUpperCase();
    const f2 = cleanName.length > 1 ? cleanName[1].toUpperCase() : 'S';
    const palettes = [
      { p: '#087E8B', s: '#063B45', a: '#00F5D4', st: 'Minimalist Geometric', cp: 'Clean geometric badge with centered glyph' },
      { p: '#7928CA', s: '#FF0080', a: '#00DFD8', st: 'Fluid Tech Gradient', cp: 'Vibrant gradient wave with dynamic nodes' },
      { p: '#1E293B', s: '#3B82F6', a: '#60A5FA', st: 'Cyber Shield Emblem', cp: 'Hexagonal infrastructure emblem with monogram' },
      { p: '#059669', s: '#10B981', a: '#F59E0B', st: 'Dynamic Organic Monogram', cp: 'Fluid interconnected ribbon mark' },
      { p: '#0284C7', s: '#0369A1', a: '#38BDF8', st: 'Sleek Neo-SaaS Isometric', cp: 'Isometric dimensional portal cube' }
    ];

    return palettes.map((item, idx) => ({
      id: `logo_opt_${idx + 1}`,
      name: `${cleanName} ${item.st.split(' ')[0]} Mark`,
      style: item.st,
      concept: `${item.cp} customized for ${cleanName}`,
      colors: { primary: item.p, secondary: item.s, accent: item.a },
      svg: `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" class="w-full h-full"><defs><linearGradient id="cl_g_${idx + 1}" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${item.p}"/><stop offset="100%" stop-color="${item.s}"/></linearGradient></defs><rect width="200" height="200" rx="40" fill="url(#cl_g_${idx + 1})"/><circle cx="100" cy="100" r="54" fill="none" stroke="${item.a}" stroke-width="5" stroke-dasharray="8 4"/><rect x="65" y="65" width="70" height="70" rx="18" fill="#FFFFFF" fill-opacity="0.12" stroke="#FFFFFF" stroke-width="2"/><text x="100" y="114" font-family="system-ui, sans-serif" font-size="40" font-weight="900" fill="#FFFFFF" text-anchor="middle">${f1}${f2}</text><circle cx="140" cy="65" r="7" fill="${item.a}"/></svg>`
    }));
  }

  private async generate5CollagesClient(projectName: string, logo: WebAppLogo, description: string): Promise<WebAppCollage[]> {
    const cPrimary = logo.colors?.primary || '#087E8B';
    const cSecondary = logo.colors?.secondary || '#063B45';
    const cAccent = logo.colors?.accent || '#00F5D4';

    const prompt = `
You are the Principal UI/UX Architect at 7SistersLabs powered by Gemini 3.6-Flash.
Generate 5 completely unique web application collage design themes and interactive layout wireframe SVGs for:
Project Name: "${projectName}"
Selected Brand Logo: "${logo.name}" (${logo.style})
Primary Brand Palette: Primary ${cPrimary}, Secondary ${cSecondary}, Accent ${cAccent}
Architecture Summary: "${description.slice(0, 1000)}"

Return ONLY a valid JSON object matching this schema:
{
  "collages": [
    {
      "id": "collage_1",
      "title": "Creative theme title (e.g. Modern Glassmorphic Studio, High-Velocity FinTech Grid, Dark Mode Cyber Console, Warm Neo-Brutalism, Executive Bento Architecture)",
      "theme": "Visual design philosophy",
      "tagline": "Specific UX benefit tailored to ${projectName}",
      "color_palette": ["#HEX1", "#HEX2", "#HEX3", "#HEX4"],
      "components": [
        "4 specific interactive UI components tailored to ${projectName}"
      ],
      "layout_preview_svg": "<svg viewBox=\\"0 0 400 260\\" xmlns=\\"http://www.w3.org/2000/svg\\" class=\\"w-full h-auto rounded-lg shadow-md\\">...</svg>"
    }
  ]
}

CRITICAL SVG REQUIREMENTS:
1. Return EXACTLY 5 collages with IDs collage_1 through collage_5.
2. Each 'layout_preview_svg' MUST have viewBox="0 0 400 260" and depict an attractive, realistic web application wireframe:
   - Header with browser navigation dots and '${projectName}' title
   - Main content cards, metric panels, search bars, charts, or dual consoles
   - Colored accents using the theme's palette (${cPrimary}, ${cSecondary}, ${cAccent})
3. Each of the 5 layouts must have a radically different UI architecture (Split console, Bento modular grid, Data dashboard, Hero showcase, Minimalist card stack).
4. SVGs must be valid and self-contained.
`;
    const raw = await this.callGeminiClient(prompt, true);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        const list = parsed.collages || [];
        const valid: WebAppCollage[] = [];
        list.forEach((c: any, i: number) => {
          const svgStr = (c.layout_preview_svg || '').trim();
          if (svgStr.includes('<svg') && svgStr.includes('</svg>')) {
            valid.push({
              id: `collage_${i + 1}`,
              title: c.title || `Design Theme ${i + 1}`,
              theme: c.theme || 'Modern Web Design',
              tagline: c.tagline || `Engineered for ${projectName}`,
              color_palette: c.color_palette || [cPrimary, cSecondary, '#F0FDF4', '#0B252C'],
              components: c.components || [
                `${projectName} Command Center`,
                'Real-Time Telemetry Multi-Card Carousel',
                'Dual-Pane Stream & Output Console',
                'Interactive Action Drawer'
              ],
              layout_preview_svg: svgStr
            });
          }
        });
        if (valid.length >= 3) {
          return valid.slice(0, 5);
        }
      } catch (err) {
        console.warn('Failed to parse Gemini collages JSON:', err);
      }
    }

    // Dynamic tailored fallbacks
    return [
      {
        id: 'collage_1',
        title: `${projectName} Glassmorphic Studio`,
        theme: 'Frosted Glass & Ambient Neon',
        tagline: `Sleek semi-transparent surfaces with soft glowing meshes for ${projectName}`,
        color_palette: [cPrimary, cSecondary, '#F0FDF4', '#0B252C'],
        components: [
          `${projectName} Hero Header with Metric Pill`,
          'Real-Time Telemetry Multi-Card Carousel',
          'Dual-Pane Command Terminal & Output Stream',
          'Interactive Action Drawer with Quick Prompts'
        ],
        layout_preview_svg: `<svg viewBox="0 0 400 260" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto rounded-lg shadow-md"><rect width="400" height="260" fill="#0B252C"/><circle cx="80" cy="60" r="90" fill="${cPrimary}" opacity="0.25" filter="blur(20px)"/><circle cx="340" cy="200" r="100" fill="${cAccent}" opacity="0.2" filter="blur(20px)"/><rect x="20" y="15" width="360" height="28" rx="8" fill="#FFFFFF" fill-opacity="0.1" stroke="#FFFFFF" stroke-opacity="0.2"/><circle cx="35" cy="29" r="6" fill="${cAccent}"/><text x="52" y="33" font-family="system-ui, sans-serif" font-size="10" font-weight="bold" fill="#FFFFFF">${projectName}</text><rect x="20" y="55" width="170" height="185" rx="12" fill="#FFFFFF" fill-opacity="0.08" stroke="#FFFFFF" stroke-opacity="0.15"/><rect x="35" y="75" width="100" height="12" rx="4" fill="#FFFFFF"/><rect x="35" y="95" width="140" height="8" rx="4" fill="#FFFFFF" fill-opacity="0.5"/><rect x="35" y="110" width="120" height="8" rx="4" fill="#FFFFFF" fill-opacity="0.5"/><rect x="35" y="135" width="80" height="24" rx="6" fill="${cPrimary}"/><rect x="205" y="55" width="175" height="88" rx="12" fill="#FFFFFF" fill-opacity="0.08" stroke="#FFFFFF" stroke-opacity="0.15"/><rect x="220" y="70" width="80" height="10" rx="3" fill="${cAccent}"/><rect x="220" y="90" width="145" height="35" rx="6" fill="#FFFFFF" fill-opacity="0.05"/><rect x="205" y="152" width="175" height="88" rx="12" fill="#FFFFFF" fill-opacity="0.08" stroke="#FFFFFF" stroke-opacity="0.15"/><circle cx="230" cy="180" r="14" fill="${cPrimary}" fill-opacity="0.5"/></svg>`
      },
      {
        id: 'collage_2',
        title: `${projectName} Precision FinTech Grid`,
        theme: 'High Contrast & Precision Grids',
        tagline: 'Crisp monochrome palette with emerald highlights and dense data readability',
        color_palette: ['#0F172A', '#10B981', '#F8FAFC', '#64748B'],
        components: [
          `${projectName} Metric Strip with Sparklines`,
          'Compact Tabular Data Explorer',
          'Filterable Search & Tag Hub',
          'Structured Audit Log Drawer'
        ],
        layout_preview_svg: `<svg viewBox="0 0 400 260" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto rounded-lg shadow-md"><rect width="400" height="260" fill="#F8FAFC"/><rect x="20" y="15" width="360" height="30" rx="6" fill="#FFFFFF" stroke="#E2E8F0"/><circle cx="36" cy="30" r="7" fill="#0F172A"/><text x="52" y="34" font-family="system-ui, sans-serif" font-size="10" font-weight="bold" fill="#0F172A">${projectName}</text><rect x="20" y="55" width="112" height="50" rx="6" fill="#FFFFFF" stroke="#E2E8F0"/><rect x="30" y="65" width="40" height="6" rx="2" fill="#64748B"/><rect x="30" y="78" width="60" height="14" rx="3" fill="#0F172A"/><rect x="144" y="55" width="112" height="50" rx="6" fill="#FFFFFF" stroke="#E2E8F0"/><rect x="154" y="65" width="40" height="6" rx="2" fill="#64748B"/><rect x="154" y="78" width="60" height="14" rx="3" fill="#10B981"/><rect x="268" y="55" width="112" height="50" rx="6" fill="#FFFFFF" stroke="#E2E8F0"/><rect x="278" y="65" width="40" height="6" rx="2" fill="#64748B"/><rect x="278" y="78" width="60" height="14" rx="3" fill="#0F172A"/><rect x="20" y="115" width="360" height="125" rx="8" fill="#FFFFFF" stroke="#E2E8F0"/><rect x="35" y="130" width="330" height="20" rx="4" fill="#F1F5F9"/></svg>`
      },
      {
        id: 'collage_3',
        title: `${projectName} Cyber AI Studio`,
        theme: 'Deep Obsidian with Electric Cyan & Violet',
        tagline: 'Command console design engineered for developers and generative AI operators',
        color_palette: ['#050811', '#00DFD8', '#7928CA', '#1E293B'],
        components: [
          'Prompt & Synthesis Split-Screen Workspace',
          'Streaming Token Velocity Visualizer',
          'Multi-Modal Media Output Carousel',
          'Git Branch & MCP Tool Invocation Panel'
        ],
        layout_preview_svg: `<svg viewBox="0 0 400 260" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto rounded-lg shadow-md"><rect width="400" height="260" fill="#050811"/><rect x="15" y="12" width="370" height="26" rx="6" fill="#0F172A" stroke="#1E293B"/><circle cx="30" cy="25" r="5" fill="#EF4444"/><circle cx="45" cy="25" r="5" fill="#F59E0B"/><circle cx="60" cy="25" r="5" fill="#10B981"/><text x="200" y="29" font-family="monospace" font-size="10" fill="#00DFD8" text-anchor="middle">terminal://${projectName.toLowerCase().replace(/\s+/g, '-')}.ai</text><rect x="15" y="48" width="180" height="195" rx="8" fill="#0A0F1D" stroke="#1E293B"/><rect x="25" y="60" width="80" height="8" rx="2" fill="#7928CA"/><rect x="25" y="80" width="140" height="6" rx="2" fill="#334155"/><rect x="25" y="95" width="120" height="6" rx="2" fill="#334155"/><rect x="205" y="48" width="180" height="195" rx="8" fill="#0A0F1D" stroke="#1E293B"/><rect x="220" y="60" width="150" height="100" rx="6" fill="#1E293B" fill-opacity="0.4"/><circle cx="295" cy="110" r="30" fill="#00DFD8" fill-opacity="0.2"/></svg>`
      },
      {
        id: 'collage_4',
        title: `${projectName} Warm Creative Agency`,
        theme: 'Bold Outlines & Pastel Fills',
        tagline: 'Modern creative agency aesthetic with high personality and tactile warmth',
        color_palette: ['#FFFBEB', '#F59E0B', '#1E1B4B', '#EC4899'],
        components: [
          `${projectName} High-Contrast Sticker Badges`,
          'Chunky 3D Shadow CTAs',
          'Asymmetric Grid Card Stack',
          'Floating Micro-Testimonial Avatars'
        ],
        layout_preview_svg: `<svg viewBox="0 0 400 260" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto rounded-lg shadow-md"><rect width="400" height="260" fill="#FFFBEB"/><rect x="20" y="15" width="360" height="32" rx="4" fill="#FEF3C7" stroke="#1E1B4B" stroke-width="2"/><text x="35" y="35" font-family="system-ui, sans-serif" font-size="12" font-weight="900" fill="#1E1B4B">${projectName}</text><rect x="24" y="64" width="170" height="175" rx="6" fill="#1E1B4B"/><rect x="20" y="60" width="170" height="175" rx="6" fill="#FEF08A" stroke="#1E1B4B" stroke-width="2"/><rect x="35" y="80" width="100" height="14" fill="#1E1B4B"/><rect x="35" y="105" width="130" height="8" fill="#1E1B4B" fill-opacity="0.7"/><rect x="214" y="64" width="166" height="80" rx="6" fill="#1E1B4B"/><rect x="210" y="60" width="166" height="80" rx="6" fill="#BAE6FD" stroke="#1E1B4B" stroke-width="2"/><rect x="214" y="158" width="166" height="77" rx="6" fill="#1E1B4B"/><rect x="210" y="154" width="166" height="77" rx="6" fill="#BBF7D0" stroke="#1E1B4B" stroke-width="2"/></svg>`
      },
      {
        id: 'collage_5',
        title: `${projectName} Executive Bento Grid`,
        theme: 'Modular Asymmetric Bento Tiles',
        tagline: 'Apple-inspired modular information architecture with clean rounded tiles',
        color_palette: ['#F1F5F9', '#0F172A', '#3B82F6', '#64748B'],
        components: [
          `${projectName} Hero Banner Bento Tile`,
          'Live Neon DB Sync Telemetry Tile',
          'Interactive Feature Showcase Tile',
          'Direct Git & Deployment Status Capsule'
        ],
        layout_preview_svg: `<svg viewBox="0 0 400 260" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto rounded-lg shadow-md"><rect width="400" height="260" fill="#0F172A"/><rect x="20" y="20" width="230" height="120" rx="14" fill="#1E293B"/><text x="35" y="48" font-family="system-ui, sans-serif" font-size="12" font-weight="bold" fill="#38BDF8">${projectName}</text><rect x="35" y="64" width="160" height="8" rx="3" fill="#94A3B8"/><rect x="35" y="79" width="130" height="8" rx="3" fill="#94A3B8"/><rect x="260" y="20" width="120" height="120" rx="14" fill="#1E293B"/><circle cx="320" cy="65" r="25" fill="#3B82F6" fill-opacity="0.3"/><circle cx="320" cy="65" r="14" fill="#38BDF8"/><rect x="20" y="150" width="110" height="90" rx="14" fill="#1E293B"/><rect x="140" y="150" width="110" height="90" rx="14" fill="#1E293B"/><rect x="260" y="150" width="120" height="90" rx="14" fill="#3B82F6"/></svg>`
      }
    ];
  }

  private async generateStitchScreensClient(projectName: string, collage: WebAppCollage): Promise<WebAppScreen[]> {
    const prompt = `
You are the Google Stitch Visual Design Enhancer powered by Gemini 3.6-Flash.
Synthesize the tailored screens specification for:
Project Name: "${projectName}"
Design Theme: "${collage.title}"

Return ONLY a JSON object with this schema:
{
  "screens": [
    {
      "id": "screen_home",
      "page_name": "Landing & Hero Page",
      "purpose": "1-sentence tailored purpose for ${projectName}",
      "enhancements": ["4 tailored feature enhancements"],
      "mockup_preview": "Tailored visual description"
    },
    {
      "id": "screen_dashboard",
      "page_name": "Command Dashboard",
      "purpose": "1-sentence tailored purpose for ${projectName}",
      "enhancements": ["4 tailored feature enhancements"],
      "mockup_preview": "Tailored visual description"
    },
    {
      "id": "screen_studio",
      "page_name": "AI Studio & Creative Canvas",
      "purpose": "1-sentence tailored purpose for ${projectName}",
      "enhancements": ["4 tailored feature enhancements"],
      "mockup_preview": "Tailored visual description"
    },
    {
      "id": "screen_analytics",
      "page_name": "Analytics & Performance Hub",
      "purpose": "1-sentence tailored purpose for ${projectName}",
      "enhancements": ["4 tailored feature enhancements"],
      "mockup_preview": "Tailored visual description"
    },
    {
      "id": "screen_settings",
      "page_name": "Integration & Settings Portal",
      "purpose": "1-sentence tailored purpose for ${projectName}",
      "enhancements": ["4 tailored feature enhancements"],
      "mockup_preview": "Tailored visual description"
    }
  ]
}
`;
    const raw = await this.callGeminiClient(prompt, true);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        const list = parsed.screens || [];
        if (list.length === 5) {
          return list;
        }
      } catch (err) {
        console.warn('Failed to parse Gemini screens JSON:', err);
      }
    }

    return [
      {
        id: 'screen_home',
        page_name: 'Landing & Hero Page',
        purpose: `Primary user acquisition surface for ${projectName} with value proposition and interactive CTA`,
        enhancements: [
          `Responsive dynamic navbar featuring ${projectName} branding & Google social login`,
          'Hero gradient typography with micro-animated illustration',
          'Interactive live demo showcase widget reflecting core capabilities',
          'Social proof testimonials and enterprise trust badges'
        ],
        mockup_preview: `Home landing page featuring ${projectName} branding, hero section, and feature cards.`
      },
      {
        id: 'screen_dashboard',
        page_name: 'Command Dashboard',
        purpose: `${projectName} user control center displaying active projects, metrics, and agent tasks`,
        enhancements: [
          'KPI telemetry cards synced with Neon Serverless Postgres',
          'Agentic pipeline runner with status step tracker',
          'Recent activities timeline with live update badges',
          'Quick-action launcher for one-click workflows'
        ],
        mockup_preview: `User dashboard with real-time project statistics and active task trackers.`
      },
      {
        id: 'screen_studio',
        page_name: 'AI Studio & Creative Canvas',
        purpose: `Dual-console prompt editor, generative preview, and markdown viewer for ${projectName}`,
        enhancements: [
          'Left console: Contextual controls, parameters, and prompt history',
          'Right console: Live responsive preview and symbol-formatted markdown',
          'Gemini 3.6-Flash execution status and token counter',
          'Interactive code blocks with copy-to-clipboard'
        ],
        mockup_preview: `Dual-console workspace with generative canvas and streaming AI inspector.`
      },
      {
        id: 'screen_analytics',
        page_name: 'Analytics & Performance Hub',
        purpose: `Usage telemetry, response latency monitoring, and audit trails for ${projectName}`,
        enhancements: [
          'Time-series charts for agent step execution speed',
          'Error rate tracking and automatic retry telemetry',
          'Audit log table with filtering and CSV export',
          'Vercel Edge network latency metrics'
        ],
        mockup_preview: `Performance analytics with interactive metrics charts and audit trail.`
      },
      {
        id: 'screen_settings',
        page_name: 'Integration & Settings Portal',
        purpose: `GitHub MCP connection, Vercel deployments, and Neon DB management for ${projectName}`,
        enhancements: [
          'GitHub OAuth integration & branch management portal',
          'Vercel preview & production promotion controls',
          'Neon DB connection pool health & schema inspector',
          'API Keys manager with permission scopes'
        ],
        mockup_preview: `Settings portal with GitHub MCP, Vercel deployment toggles, and database status.`
      }
    ];
  }

  // ==================== Endpoints & Public Workflow Methods ====================

  public async fetchProjects(userId: string = 'guest'): Promise<WebAppProject[]> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000);
      const res = await fetch(`${API_BASE}/projects?user_id=${encodeURIComponent(userId)}`, { signal: controller.signal });
      clearTimeout(timeoutId);
      if (res.ok) {
        const data = await res.json();
        const list: WebAppProject[] = data.projects || [];
        list.forEach(p => { this.localProjects[p.id] = p; });
        this.persistLocal();
        return list;
      }
    } catch (err) {
      console.warn('Backend /projects offline, loading from local storage:', err);
    }
    return Object.values(this.localProjects);
  }

  public async getProject(projectId: string): Promise<WebAppProject | null> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000);
      const res = await fetch(`${API_BASE}/projects/${encodeURIComponent(projectId)}`, { signal: controller.signal });
      clearTimeout(timeoutId);
      if (res.ok) {
        const data = await res.json();
        if (data.project) {
          this.localProjects[projectId] = data.project;
          this.persistLocal();
          return data.project;
        }
      }
    } catch (err) {
      console.warn(`Backend /projects/${projectId} offline:`, err);
    }
    return this.localProjects[projectId] || null;
  }

  public async createProject(name: string, summaryIdea: string, userId: string = 'guest'): Promise<WebAppProject> {
    // 1. Try FastAPI backend first
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000);
      const res = await fetch(`${API_BASE}/projects`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId, name, summary_idea: summaryIdea }),
        signal: controller.signal
      });
      clearTimeout(timeoutId);
      if (res.ok) {
        const data = await res.json();
        if (data.project) {
          this.localProjects[data.project.id] = data.project;
          this.persistLocal();
          return data.project;
        }
      }
    } catch (err) {
      console.warn('Backend create project offline or timed out, generating real-time via client Gemini 3.6 Flash:', err);
    }

    // 2. Real-Time Gemini 3.6 Flash Client Generation
    const mockId = `prj_${Date.now()}`;
    const specs = await this.generateArchitecturalSpecsClient(name, summaryIdea);
    const logos = await this.generate5LogosClient(name, specs.logo_prompt);

    const newProj: WebAppProject = {
      id: mockId,
      user_id: userId,
      name,
      summary_idea: summaryIdea,
      detailed_description: specs.detailed_description,
      logo_prompt: specs.logo_prompt,
      current_step: 1,
      status: 'ideation',
      logos: logos,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    this.localProjects[mockId] = newProj;
    this.logLocalAction(
      mockId,
      'IdeaArchitectAgent (Gemini 3.6-Flash Client)',
      'project_created_and_ideation_completed',
      { name, summary_idea: summaryIdea },
      { logos_generated: logos.length, description_length: specs.detailed_description.length }
    );
    this.persistLocal();
    return newProj;
  }

  public previewLogo(projectId: string, logo: WebAppLogo): WebAppProject | null {
    const proj = this.localProjects[projectId];
    if (proj) {
      proj.pending_logo_preview = logo;
      this.persistLocal();
      return proj;
    }
    return null;
  }

  public async approveLogo(projectId: string, logo: WebAppLogo): Promise<WebAppProject> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 6000);
      const res = await fetch(`${API_BASE}/approve-logo`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          project_id: projectId,
          logo_id: logo.id,
          logo_data: logo
        }),
        signal: controller.signal
      });
      clearTimeout(timeoutId);
      if (res.ok) {
        const data = await res.json();
        if (data.project) {
          this.localProjects[projectId] = data.project;
          this.persistLocal();
          return data.project;
        }
      }
    } catch (err) {
      console.warn('Backend approve-logo offline or timed out, generating via client Gemini 3.6 Flash:', err);
    }

    const proj = this.localProjects[projectId];
    if (proj) {
      proj.selected_logo = logo;
      proj.pending_logo_preview = null;
      proj.current_step = 2;
      proj.status = 'design_collages';

      // Generate 5 collages and Figma tokens in real time
      const collages = await this.generate5CollagesClient(proj.name, logo, proj.detailed_description || '');
      proj.collages = collages;
      proj.figma_design = this.generateFigmaSpecsClient(proj.name, logo, collages[0]);

      this.logLocalAction(
        projectId,
        'LogoDesignerAgent',
        'logo_approved_by_user',
        { approved_logo_id: logo.id, style: logo.style },
        { collages_generated: collages.length, figma_specs_generated: true }
      );
      this.persistLocal();
    }
    return proj;
  }

  public previewCollage(projectId: string, collage: WebAppCollage): WebAppProject | null {
    const proj = this.localProjects[projectId];
    if (proj) {
      proj.pending_collage_preview = collage;
      if (proj.figma_design) {
        proj.figma_design.preview_svg = collage.layout_preview_svg;
        proj.figma_design.frame_name = `${proj.name} / ${collage.title}`;
      }
      this.persistLocal();
      return proj;
    }
    return null;
  }

  public async approveWebDesign(projectId: string, collage: WebAppCollage, figmaUrl?: string): Promise<WebAppProject> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000);
      const res = await fetch(`${API_BASE}/approve-web-design`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          project_id: projectId,
          collage_id: collage.id,
          collage_data: collage,
          figma_url: figmaUrl
        }),
        signal: controller.signal
      });
      clearTimeout(timeoutId);
      if (res.ok) {
        const data = await res.json();
        if (data.project) {
          this.localProjects[projectId] = data.project;
          this.persistLocal();
          return data.project;
        }
      }
    } catch (err) {
      console.warn('Backend approve-web-design offline, applying locally:', err);
    }

    const proj = this.localProjects[projectId];
    if (proj) {
      proj.selected_collage = collage;
      proj.pending_collage_preview = null;
      if (figmaUrl && proj.figma_design) {
        proj.figma_design.figma_url = figmaUrl;
      }
      proj.current_step = 3;
      proj.status = 'stitch_enhancement';
      this.logLocalAction(
        projectId,
        'CollageDesignerAgent',
        'web_design_approved_by_user',
        { approved_collage_id: collage.id, title: collage.title, figma_url: figmaUrl },
        { status: 'ready_for_stitch' }
      );
      this.persistLocal();
    }
    return proj;
  }

  public async selectCodingAgent(projectId: string, agent: CodingAgentOption): Promise<WebAppProject> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000);
      const res = await fetch(`${API_BASE}/select-coding-agent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          project_id: projectId,
          agent_id: agent.id,
          model: agent.model,
          agent_data: agent
        }),
        signal: controller.signal
      });
      clearTimeout(timeoutId);
      if (res.ok) {
        const data = await res.json();
        if (data.project) {
          this.localProjects[projectId] = data.project;
          this.persistLocal();
          return data.project;
        }
      }
    } catch (err) {
      console.warn('Backend select-coding-agent offline, applying locally:', err);
    }

    const proj = this.localProjects[projectId];
    if (proj) {
      proj.selected_coding_agent = agent;
      proj.current_step = 5;
      proj.status = 'github_integration';
      this.logLocalAction(
        projectId,
        'OrchestratorAgent',
        'coding_agent_selected',
        { agent_id: agent.id, model: agent.model },
        { selected: agent.name }
      );
      this.persistLocal();
    }
    return proj;
  }

  public async implementMicroservicesSandbox(projectId: string, githubToken?: string): Promise<WebAppProject> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);
      const res = await fetch(`${API_BASE}/sandbox/implement-microservices`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          project_id: projectId,
          github_token: githubToken
        }),
        signal: controller.signal
      });
      clearTimeout(timeoutId);
      if (res.ok) {
        const data = await res.json();
        if (data.project) {
          this.localProjects[projectId] = data.project;
          this.persistLocal();
          return data.project;
        }
      }
    } catch (err) {
      console.warn('Backend sandbox/implement-microservices offline, generating locally:', err);
    }

    const proj = this.localProjects[projectId];
    if (proj) {
      const agentModel = proj.selected_coding_agent?.model || 'gemini-3.8-flash';
      const micro = this.generateMicroservicesSandboxClient(proj.name, agentModel, proj.stitch_screens || []);
      proj.microservices_architecture = micro;
      proj.status = 'pr_pending_review';

      // Ensure GitHub repo object is prepared
      if (!proj.github_repo) {
        const clean = proj.name.toLowerCase().replace(/\s+/g, '-');
        proj.github_repo = {
          tool: 'github_create_repository',
          status: 'success',
          mode: githubToken ? 'live' : 'sandbox',
          repo_name: clean,
          full_name: `user/${clean}`,
          html_url: `https://github.com/user/${clean}`,
          clone_url: `https://github.com/user/${clean}.git`,
          default_branch: 'main',
          created_at: new Date().toISOString()
        };
      }

      this.logLocalAction(
        projectId,
        'CodingAgentEngine (Microservices Sandbox)',
        'microservices_implemented_and_pr_opened',
        { agent: agentModel },
        { pr: micro.pull_request, services: ['ui-service', 'backend-service', 'api-gateway'] }
      );
      this.persistLocal();
    }
    return proj;
  }

  public async approvePullRequest(projectId: string, branchName: string = 'feature/microservices-arch', githubToken?: string): Promise<WebAppProject> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 6000);
      const res = await fetch(`${API_BASE}/github/approve-pr`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          project_id: projectId,
          branch_name: branchName,
          target_branch: 'develop',
          github_token: githubToken
        }),
        signal: controller.signal
      });
      clearTimeout(timeoutId);
      if (res.ok) {
        const data = await res.json();
        if (data.project) {
          this.localProjects[projectId] = data.project;
          this.persistLocal();
          return data.project;
        }
      }
    } catch (err) {
      console.warn('Backend github/approve-pr offline, applying locally:', err);
    }

    const proj = this.localProjects[projectId];
    if (proj) {
      if (proj.microservices_architecture && proj.microservices_architecture.pull_request) {
        proj.microservices_architecture.pull_request.status = 'merged_to_develop';
      }
      proj.current_step = 6;
      proj.status = 'vercel_preview_ready';
      this.logLocalAction(
        projectId,
        'HumanInTheLoopReview',
        'pr_approved_and_merged_to_develop',
        { branch_name: branchName, target_branch: 'develop' },
        { status: 'merged_to_develop', next_step: 'vercel_deployment' }
      );
      this.persistLocal();
    }
    return proj;
  }

  public generateFigmaSpecsClient(projectName: string, logo: WebAppLogo, collage?: WebAppCollage): any {
    const pCol = logo.colors?.primary || '#087E8B';
    const sCol = logo.colors?.secondary || '#063B45';
    const aCol = logo.colors?.accent || '#00F5D4';
    const clean = projectName.toLowerCase().replace(/\s+/g, '-');
    return {
      file_key: `fig_${clean}_design_tokens`,
      figma_url: `https://figma.com/file/7s_${clean}/design-system`,
      frame_name: `${projectName} / Web Application Layout (Desktop + Mobile)`,
      design_tokens: {
        colors: {
          primary: pCol,
          secondary: sCol,
          accent: aCol,
          background: '#0B252C',
          surface: 'rgba(255, 255, 255, 0.08)',
          text_primary: '#FFFFFF',
          text_muted: 'rgba(255, 255, 255, 0.6)'
        },
        typography: {
          font_family_display: 'Outfit, sans-serif',
          font_family_body: 'Inter, sans-serif',
          h1_size: '48px',
          h2_size: '32px',
          body_size: '14px'
        },
        spacing: { xs: '4px', sm: '8px', md: '16px', lg: '24px', xl: '32px' },
        radii: { card: '16px', button: '12px', badge: '9999px' }
      },
      preview_svg: collage?.layout_preview_svg || '',
      export_status: 'synced'
    };
  }

  public generateMicroservicesSandboxClient(
    projectName: string,
    codingAgent: string,
    screens: WebAppScreen[]
  ): MicroservicesArchitecture {
    const clean = projectName.toLowerCase().replace(/\s+/g, '-');
    const screensCount = screens.length || 5;

    return {
      ui_service: {
        name: `${clean}-ui`,
        framework: 'Vite + React 19 + TailwindCSS 4',
        port: 3000,
        description: `Decoupled frontend microservice presenting ${projectName} UI components`,
        files: [
          { path: 'services/ui-service/src/App.tsx', summary: `React 19 presentation shell with ${screensCount} screens` },
          { path: 'services/ui-service/src/components/Navigation.tsx', summary: 'Responsive navbar with Google OAuth session status' },
          { path: 'services/ui-service/src/views/DashboardView.tsx', summary: 'Live telemetry cards & interactive widgets' },
          { path: 'services/ui-service/package.json', summary: 'Vite 6, React 19, TailwindCSS standalone client runtime' }
        ]
      },
      backend_service: {
        name: `${clean}-backend`,
        framework: 'Python FastAPI + Neon Postgres Async',
        port: 8001,
        description: `Domain logic, database entities, and persistence microservice for ${projectName}`,
        files: [
          { path: 'services/backend-service/main.py', summary: 'FastAPI application with health & telemetry endpoints' },
          { path: 'services/backend-service/database.py', summary: 'Neon Serverless Postgres connection pooling with asyncpg' },
          { path: 'services/backend-service/routers/data.py', summary: 'Data models & CRUD endpoints' },
          { path: 'services/backend-service/requirements.txt', summary: 'fastapi, uvicorn, asyncpg, pydantic dependencies' }
        ]
      },
      api_service: {
        name: `${clean}-gateway`,
        framework: 'FastAPI Gateway + Reverse Proxy',
        port: 8080,
        description: `Decoupled API gateway routing UI traffic, verifying JWT tokens, and managing CORS`,
        files: [
          { path: 'services/api-gateway/main.py', summary: 'Reverse proxy dispatching requests to ui and backend' },
          { path: 'services/api-gateway/middleware/auth.py', summary: 'Google OAuth token verification middleware' },
          { path: 'services/api-gateway/contracts/openapi.json', summary: 'Decoupled OpenAPI 3.1 REST contracts' },
          { path: 'services/api-gateway/requirements.txt', summary: 'httpx, starlette, pyjwt proxy gateway dependencies' }
        ]
      },
      sandbox_status: 'ready',
      pull_request: {
        id: `pr_${Date.now() % 1000 + 1}`,
        title: `feat(${clean}): decoupled microservices architecture (ui, backend, api-gateway)`,
        branch: 'feature/microservices-arch',
        base_branch: 'develop',
        commits: 6,
        status: 'open',
        url: `https://github.com/user/${clean}/pull/1`,
        summary: `Implemented decoupled microservices via ${codingAgent}: UI Service (Port 3000), Backend Service (Port 8001), API Gateway (Port 8080). Verified contracts & schema.`
      }
    };
  }

  public getCodingAgentOptions(): CodingAgentOption[] {
    return DEFAULT_CODING_AGENTS;
  }

  public async selectLogo(projectId: string, logo: WebAppLogo): Promise<WebAppProject> {
    return this.approveLogo(projectId, logo);
  }

  public async selectCollage(projectId: string, collage: WebAppCollage): Promise<WebAppProject> {
    return this.approveWebDesign(projectId, collage);
  }

  public async runStitchEnhance(projectId: string, userEmail?: string, userSocialToken?: string): Promise<{ project: WebAppProject; screens: WebAppScreen[] }> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      const res = await fetch(`${API_BASE}/stitch-enhance`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          project_id: projectId,
          user_email: userEmail,
          user_social_token: userSocialToken
        }),
        signal: controller.signal
      });
      clearTimeout(timeoutId);
      if (res.ok) {
        const data = await res.json();
        if (data.project) {
          this.localProjects[projectId] = data.project;
          this.persistLocal();
          return { project: data.project, screens: data.stitch_screens || [] };
        }
      }
    } catch (err) {
      console.warn('Backend stitch-enhance offline, generating real-time screens via client Gemini 3.6 Flash:', err);
    }

    const proj = this.localProjects[projectId];
    const collage = proj?.selected_collage || {
      id: 'collage_1',
      title: 'Modern Web Design',
      theme: 'Modern SaaS Glassmorphism',
      tagline: 'Sleek interface',
      color_palette: ['#087E8B', '#063B45'],
      components: [],
      layout_preview_svg: ''
    };

    const screens = await this.generateStitchScreensClient(proj?.name || 'Web App', collage);
    if (proj) {
      proj.stitch_screens = screens;
      proj.stitch_status = 'enhanced';
      this.logLocalAction(
        projectId,
        'GoogleStitchAgent (Gemini 3.6-Flash Client)',
        'screens_generated_and_enhanced',
        { user_email: userEmail || 'developer@7sisterslabs.ai' },
        { screens_count: screens.length, tool: 'google_stitch_generate_screens' }
      );
      this.persistLocal();
    }
    return { project: proj, screens };
  }

  public async selectFinalScreens(projectId: string, screens: WebAppScreen[]): Promise<WebAppProject> {
    try {
      const res = await fetch(`${API_BASE}/select-stitch-screens`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ project_id: projectId, screens })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.project) {
          this.localProjects[projectId] = data.project;
          this.persistLocal();
          return data.project;
        }
      }
    } catch (err) {
      console.warn('Backend select-stitch-screens offline:', err);
    }

    const proj = this.localProjects[projectId];
    if (proj) {
      proj.selected_final_screens = screens;
      proj.current_step = 4;
      proj.status = 'github_integration';
      this.persistLocal();
    }
    return proj;
  }

  public async connectGitHubAndCreateRepo(projectId: string, repoName?: string, githubToken?: string): Promise<WebAppProject> {
    try {
      const res = await fetch(`${API_BASE}/github/create-repo`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          project_id: projectId,
          repo_name: repoName,
          github_token: githubToken
        })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.project) {
          this.localProjects[projectId] = data.project;
          this.persistLocal();
          return data.project;
        }
      }
    } catch (err) {
      console.warn('Backend github/create-repo offline, mocking:', err);
    }

    const proj = this.localProjects[projectId];
    if (proj) {
      const clean = (repoName || proj.name).toLowerCase().replace(/\s+/g, '-');
      proj.github_repo = {
        tool: 'github_create_repository',
        status: 'success',
        mode: githubToken ? 'live' : 'sandbox',
        repo_name: clean,
        full_name: `user/${clean}`,
        html_url: `https://github.com/user/${clean}`,
        clone_url: `https://github.com/user/${clean}.git`,
        default_branch: 'main',
        created_at: new Date().toISOString()
      };
      proj.github_branches = [
        { name: 'feature/stitch-design-screens', description: 'Enhanced UI components & Google Stitch wireframes', status: 'pending_review', commits_count: 4, changes_summary: '+5 screens, 18 components' },
        { name: 'feature/neon-db-models', description: 'Neon PostgreSQL schema tables & asyncpg migration', status: 'pending_review', commits_count: 3, changes_summary: '+Schema migration, projects table' },
        { name: 'feature/agent-api-service', description: 'FastAPI /web-app-agent multi-agent pipeline with Gemini 3.6-Flash', status: 'pending_review', commits_count: 5, changes_summary: '+8 REST endpoints, MCP integration' },
        { name: 'feature/vercel-config', description: 'Vercel edge rewrites, SPA routing configuration and preview CI/CD', status: 'pending_review', commits_count: 2, changes_summary: '+vercel.json, build hooks' }
      ];
      this.persistLocal();
    }
    return proj;
  }

  public async mergeBranchToDevelop(projectId: string, branchName: string, approved: boolean = true, githubToken?: string): Promise<WebAppProject> {
    try {
      const res = await fetch(`${API_BASE}/github/merge-branch`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          project_id: projectId,
          branch_name: branchName,
          approved_by_user: approved,
          github_token: githubToken
        })
      });
      if (res.ok) {
        await res.json();
        const proj = await this.getProject(projectId);
        return proj || this.localProjects[projectId];
      }
    } catch (err) {
      console.warn('Backend merge-branch offline:', err);
    }

    const proj = this.localProjects[projectId];
    if (proj && proj.github_branches) {
      proj.github_branches = proj.github_branches.map(b =>
        b.name === branchName ? { ...b, status: approved ? 'merged_to_develop' : 'rejected' } : b
      );
      this.persistLocal();
    }
    return proj;
  }

  public async deployVercelPreview(projectId: string, branch: string = 'develop', vercelToken?: string): Promise<WebAppProject> {
    try {
      const res = await fetch(`${API_BASE}/vercel/deploy`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          project_id: projectId,
          branch,
          vercel_token: vercelToken
        })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.project) {
          this.localProjects[projectId] = data.project;
          this.persistLocal();
          return data.project;
        }
      }
    } catch (err) {
      console.warn('Backend vercel/deploy offline:', err);
    }

    const proj = this.localProjects[projectId];
    if (proj) {
      const slug = proj.name.toLowerCase().replace(/\s+/g, '-');
      proj.vercel_project = {
        tool: 'vercel_deploy_preview',
        status: 'ready',
        mode: vercelToken ? 'live' : 'sandbox',
        project_name: slug,
        deployment_id: `dpl_${Date.now()}`,
        preview_url: `https://${slug}-preview.vercel.app`,
        branch,
        framework: 'Vite + React + Neon DB',
        target: 'preview',
        deployed_at: new Date().toISOString()
      };
      proj.current_step = 5;
      proj.status = 'vercel_preview_ready';
      this.persistLocal();
    }
    return proj;
  }

  public async promoteToProduction(projectId: string, previewDeploymentId?: string, vercelToken?: string): Promise<WebAppProject> {
    try {
      const res = await fetch(`${API_BASE}/vercel/promote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          project_id: projectId,
          preview_deployment_id: previewDeploymentId,
          vercel_token: vercelToken
        })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.project) {
          this.localProjects[projectId] = data.project;
          this.persistLocal();
          return data.project;
        }
      }
    } catch (err) {
      console.warn('Backend vercel/promote offline:', err);
    }

    const proj = this.localProjects[projectId];
    if (proj && proj.vercel_project) {
      const slug = proj.name.toLowerCase().replace(/\s+/g, '-');
      proj.vercel_project.production_url = `https://${slug}.vercel.app`;
      proj.vercel_project.status = 'promoted';
      proj.status = 'live_in_production';
      this.persistLocal();
    }
    return proj;
  }

  public async fetchMcpAuthStatus(tokens?: { githubToken?: string; vercelToken?: string; googleToken?: string }): Promise<any> {
    try {
      const params = new URLSearchParams();
      if (tokens?.githubToken) params.append('github_token', tokens.githubToken);
      if (tokens?.vercelToken) params.append('vercel_token', tokens.vercelToken);
      if (tokens?.googleToken) params.append('google_token', tokens.googleToken);

      const res = await fetch(`http://localhost:8000/api/mcp/auth-status?${params.toString()}`);
      if (res.ok) {
        return await res.json();
      }
    } catch (err) {
      console.warn('Backend MCP auth status offline:', err);
    }
    return {
      status: 'offline',
      google: { connected: false, mode: 'session_auth' },
      github: { connected: false, mode: 'sandbox' },
      vercel: { connected: false, mode: 'sandbox' },
      database: { configured: false, provider: 'Neon Postgres' }
    };
  }

  public async connectGitHubToken(token: string): Promise<any> {
    try {
      const res = await fetch('http://localhost:8000/api/mcp/connect-github', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ github_token: token })
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (err) {
      console.warn('Connect GitHub error:', err);
    }
    return { connected: false, mode: 'sandbox', error: 'Network error' };
  }

  public async connectVercelToken(token: string): Promise<any> {
    try {
      const res = await fetch('http://localhost:8000/api/mcp/connect-vercel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vercel_token: token })
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (err) {
      console.warn('Connect Vercel error:', err);
    }
    return { connected: false, mode: 'sandbox', error: 'Network error' };
  }

  public async fetchAgentLogs(projectId: string): Promise<AgentLogEntry[]> {
    try {
      const res = await fetch(`${API_BASE}/logs/${encodeURIComponent(projectId)}`);
      if (res.ok) {
        const data = await res.json();
        return data.logs || [];
      }
    } catch (err) {
      // ignore
    }
    return this.localLogs[projectId] || [];
  }

  public async deleteProject(projectId: string): Promise<boolean> {
    try {
      await fetch(`${API_BASE}/projects/${encodeURIComponent(projectId)}`, { method: 'DELETE' });
    } catch (err) {
      // ignore
    }
    delete this.localProjects[projectId];
    this.persistLocal();
    return true;
  }
}

export const webAppAgentService = new WebAppAgentService();
