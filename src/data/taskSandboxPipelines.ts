import type { TaskType } from '../types';

export interface SandboxStage {
  step: number;
  name: string;
  shortDesc: string;
  details: string;
  logs: string[];
  samplePayloadPreview?: string;
  estimatedDurationMs: number;
}

export interface TaskPipeline {
  taskType: TaskType;
  title: string;
  description: string;
  stages: SandboxStage[];
}

export const TASK_SANDBOX_PIPELINES: Record<TaskType, TaskPipeline> = {
  slide: {
    taskType: 'slide',
    title: 'Slide Deck Creation Pipeline',
    description: 'Multi-phase narrative and design synthesis for 16:9 presentation decks.',
    stages: [
      {
        step: 1,
        name: 'Prompt Optimization & Intent Parsing',
        shortDesc: 'Dissecting user prompt into topic, target audience, and presentation goals.',
        details: 'Extracts core business objectives, determines optimal deck structure (Pitch Deck, Educational, Proposal), and conditions regional context.',
        logs: [
          '[PROMPT_OPTIMIZER] Tokenizing raw user prompt: {raw_length: 84 chars}',
          '[INTENT_PARSER] Identified deck intent: Investor Pitch / Strategic Briefing',
          '[REGIONAL_LENS] Injecting 7Sisters regional data indicators & economic statistics'
        ],
        samplePayloadPreview: '{\n  "deckType": "Investor Pitch",\n  "targetSlides": 6,\n  "aspectRatio": "16:9"\n}',
        estimatedDurationMs: 700
      },
      {
        step: 2,
        name: 'Narrative Arc & Slide Outlining',
        shortDesc: 'Structuring the 6-slide story from Problem Statement to Financial Ask.',
        details: 'Generates logical transitions between Executive Summary, Market Friction, Sovereign AI Solution, Traction Metrics, and Unit Economics.',
        logs: [
          '[OUTLINE_BUILDER] Constructing Slide 1: Executive Summary & Regional Thesis',
          '[OUTLINE_BUILDER] Constructing Slide 2: The Last-Mile Divide & Fragmented Logistics',
          '[OUTLINE_BUILDER] Constructing Slide 3: Sovereign AI Solution (Sarvam + Voice Agents)',
          '[OUTLINE_BUILDER] Constructing Slide 4: Market Sizing ($5.4B Specialty Tea & Spices)',
          '[OUTLINE_BUILDER] Constructing Slide 5: High-Margin Unit Economics',
          '[OUTLINE_BUILDER] Constructing Slide 6: Seed Ask & 18-Month Scaling Roadmap'
        ],
        samplePayloadPreview: '{\n  "slidesPlanned": 6,\n  "storyArc": "Problem -> Solution -> Traction -> Ask"\n}',
        estimatedDurationMs: 800
      },
      {
        step: 3,
        name: 'Deep Content & Quantitative Synthesis',
        shortDesc: 'Drafting high-impact bullet points with concrete metrics.',
        details: 'Transforms general talking points into punchy executive takeaways with numerical citations and regional impact percentages.',
        logs: [
          '[CONTENT_SYNTHESIZER] Formulating bullet points for Slide 1 with 80% regional tea ratio',
          '[CONTENT_SYNTHESIZER] Calculating traction metrics: 12,000 active smallholders, $240k ARR',
          '[CONTENT_SYNTHESIZER] Enforcing 3-bullet maximum per slide for cognitive clarity'
        ],
        samplePayloadPreview: '{\n  "bulletPointsPerSlide": 3,\n  "metricsEmbedded": ["80% regional yield", "$5.4B TAM", "$1.5M Ask"]\n}',
        estimatedDurationMs: 900
      },
      {
        step: 4,
        name: 'Visual Layout & Card Theming',
        shortDesc: 'Applying cyber-teal gradients, typography hierarchy, and presentation controls.',
        details: 'Configures dark mode aesthetic (`#0B252C` to `#063B45`), cyan glow accents, and responsive 16:9 viewport bounds.',
        logs: [
          '[THEME_ENGINE] Applying 7Sisters Sovereign Dark Palette: #0B252C -> #063B45',
          '[TYPOGRAPHY_STYLING] Scaling headings (24px bold) and subheadings (cyan-300)',
          '[INTERACTIVE_CONTROLS] Initializing keyboard arrow navigation & slide deck index dots'
        ],
        samplePayloadPreview: '{\n  "primaryGradient": "from-slate-900 to-[#063B45]",\n  "accentColor": "#00F2FE"\n}',
        estimatedDurationMs: 700
      },
      {
        step: 5,
        name: 'Quality Verification & Sandbox Finalization',
        shortDesc: 'Verifying slide deck integrity and rendering the interactive viewer.',
        details: 'Performs token validation, ensures zero placeholder text, and renders the live interactive `<SlideViewer />` deck.',
        logs: [
          '[QUALITY_AUDIT] Verifying slide completeness: 6/6 slides generated successfully',
          '[ATS_CHECK] Slide readability score: Grade 10 Executive Level',
          '[SANDBOX_COMPLETE] Interactive SlideViewer mounted into user message thread'
        ],
        samplePayloadPreview: '{\n  "status": "READY_FOR_PRESENTATION",\n  "renderComponent": "SlideViewer"\n}',
        estimatedDurationMs: 600
      }
    ]
  },

  resume: {
    taskType: 'resume',
    title: 'ATS Resume Engineering Pipeline',
    description: 'Deconstructing experience, skills, and projects into an ATS-friendly, printable professional resume.',
    stages: [
      {
        step: 1,
        name: 'Profile Parsing & Target Role Benchmarking',
        shortDesc: 'Analyzing candidate experience against industry job descriptions.',
        details: 'Identifies senior technical proficiencies (React, Python, Indic AI) or graduate entry points, framing leadership impact.',
        logs: [
          '[PROFILE_PARSER] Ingesting candidate background & career trajectory',
          '[ROLE_BENCHMARK] Target profile: Senior Full-Stack & AI Systems Engineer',
          '[ATS_LEXICON] Loading 120+ high-frequency keywords for React, FastAPI & Cloud'
        ],
        samplePayloadPreview: '{\n  "targetRole": "Senior Full-Stack & AI Engineer",\n  "experienceLevel": "4+ Years"\n}',
        estimatedDurationMs: 700
      },
      {
        step: 2,
        name: 'Competency Categorization & Skill Matrix',
        shortDesc: 'Grouping technical skills into structured frontend, backend, and AI buckets.',
        details: 'Organizes languages, frameworks, cloud platforms, and vector databases into clean visual tags for hiring managers.',
        logs: [
          '[SKILLS_BUILDER] Categorized Frontend: TypeScript, React 19, Tailwind CSS',
          '[SKILLS_BUILDER] Categorized Backend: Python, FastAPI, Docker, PostgreSQL',
          '[SKILLS_BUILDER] Categorized AI: Google Gemini API, Sarvam Indic API'
        ],
        samplePayloadPreview: '{\n  "skillCategories": ["Frontend", "Backend & Cloud", "AI & Data"]\n}',
        estimatedDurationMs: 700
      },
      {
        step: 3,
        name: 'Quantified Impact Bullet Formulation',
        shortDesc: 'Drafting Google XYZ-formula bullet points (Accomplished [X] measured by [Y] by doing [Z]).',
        details: 'Rewrites raw tasks into quantifiable achievements (e.g. reduced customer query latency by 45%, handled 120k requests).',
        logs: [
          '[IMPACT_WRITER] Applied Google XYZ-formula to Lead Full-Stack Engineer experience',
          '[METRICS_EMBED] Injected quantitative milestones: 45% latency drop, 120k peak requests',
          '[VERB_INTENSIFIER] Replaced passive verbs with action terms: "Architected", "Spearheaded"'
        ],
        samplePayloadPreview: '{\n  "achievementsFormula": "Action Verb + Task + Measured Impact"\n}',
        estimatedDurationMs: 800
      },
      {
        step: 4,
        name: 'Print Layout & PDF Formatting',
        shortDesc: 'Formatting 2-column header, contact badges, and standard 8.5x11 print margins.',
        details: 'Applies CSS `@media print` rules, ensures single-page fit, and activates the live Print/PDF export button.',
        logs: [
          '[LAYOUT_ENGINE] Configuring clean executive 2-column header',
          '[PRINT_STYLES] Enforcing CSS @media print standards (A4 / Letter zero margins)',
          '[FINAL_AUDIT] ATS Parseability Score: 98/100 (Clean semantic markup)'
        ],
        samplePayloadPreview: '{\n  "atsScore": "98/100",\n  "printFormat": "A4 / PDF Ready"\n}',
        estimatedDurationMs: 600
      }
    ]
  },

  image: {
    taskType: 'image',
    title: 'Visual Synthesis & Diffusion Pipeline',
    description: 'Enriching regional prompts, applying cinematic lighting, and rendering high-resolution art.',
    stages: [
      {
        step: 1,
        name: 'Semantic Prompt Enrichment',
        shortDesc: 'Injecting regional Northeast motifs, lighting, and camera parameters.',
        details: 'Expands user input into a rich prompt including time of day, atmosphere, 8K resolution, and cinematic depth of field.',
        logs: [
          '[PROMPT_ENRICH] Expanding prompt with cultural tags: Muga silk, Brahmaputra dawn',
          '[CAMERA_SETTINGS] Added: 35mm prime lens, f/1.8, golden hour atmospheric haze',
          '[NEGATIVE_FILTER] Filtered blur, low-res artifacts, and distorted geometry'
        ],
        samplePayloadPreview: '{\n  "style": "Cinematic Photorealistic",\n  "aspectRatio": "16:9",\n  "resolution": "8K"\n}',
        estimatedDurationMs: 700
      },
      {
        step: 2,
        name: 'Latent Diffusion Simulation',
        shortDesc: 'Executing neural denoising steps and texture refinement.',
        details: 'Simulates 50-step diffusion process balancing composition, color saturation, and regional fidelity.',
        logs: [
          '[DIFFUSION_STEP_10] Rough composition and horizon line established',
          '[DIFFUSION_STEP_30] Adding intricate details to tea leaves and rolling hills',
          '[DIFFUSION_STEP_50] Finalizing lighting specular reflections on morning dew'
        ],
        samplePayloadPreview: '{\n  "denoiseSteps": 50,\n  "sampler": "Euler Ancestral"\n}',
        estimatedDurationMs: 800
      },
      {
        step: 3,
        name: 'Resolution Upscaling & Canvas Rendering',
        shortDesc: 'Upscaling to ultra-high resolution and packaging interactive canvas.',
        details: 'Mounts the image with downloadable link, prompt metadata, and style tags into `<ImageViewer />`.',
        logs: [
          '[UPSCALER] 4x AI Super-Resolution applied',
          '[METADATA_WRAPPER] Generated hashtag chips and prompt copy helper',
          '[RENDER] ImageViewer ready for high-fidelity presentation'
        ],
        samplePayloadPreview: '{\n  "status": "COMPLETED",\n  "renderComponent": "ImageViewer"\n}',
        estimatedDurationMs: 600
      }
    ]
  },

  song: {
    taskType: 'song',
    title: 'Melodic Song & Chords Composition Pipeline',
    description: 'Composing lyrics, chord structures, and harmonic chimes across regional traditions.',
    stages: [
      {
        step: 1,
        name: 'Rhythmic & Genre Profiling',
        shortDesc: 'Selecting tempo, traditional instrumentation, and key signature.',
        details: 'Maps style to regional genres (e.g. Bihu 112 BPM Rongali rhythm, Khasi Indie acoustic waltz, or Mizo choral gospel).',
        logs: [
          '[GENRE_DETECTOR] Selected: Assamese Contemporary Folk Fusion',
          '[RHYTHM_CLOCK] Setting tempo to 112 BPM (Rongali dhol cadence)',
          '[INSTRUMENTATION] Allocated virtual tracks: Dhol, Pepa, Gagana, Acoustic Guitar'
        ],
        samplePayloadPreview: '{\n  "genre": "Bihu Folk Fusion",\n  "tempo": "112 BPM",\n  "key": "G Major"\n}',
        estimatedDurationMs: 700
      },
      {
        step: 2,
        name: 'Lyrical Phrasing & Rhyme Architecture',
        shortDesc: 'Composing Intro, Verses, Chorus, and Bridge in bilingual poetic harmony.',
        details: 'Structures poetic meter with Assamese and English translations celebrating regional flora, rivers, and romance.',
        logs: [
          '[LYRIC_ENGINE] Drafting Verse 1: "Kopou phulise gashor daale daale"',
          '[LYRIC_ENGINE] Formulating Anthem Chorus: "O Bihu Bihu mon, aahise Rongali!"',
          '[TRANSLATION_LAYER] Generated parallel English poetic interpretations'
        ],
        samplePayloadPreview: '{\n  "sections": ["Intro", "Verse 1", "Chorus", "Verse 2"]\n}',
        estimatedDurationMs: 800
      },
      {
        step: 3,
        name: 'Harmonic Chord Mapping & Web Audio Synthesis',
        shortDesc: 'Binding chord progressions (G - D - Em - C) and synthesizing audio chimes.',
        details: 'Generates musical chord annotations above lines and prepares Web Audio API synthesizer for live preview playback.',
        logs: [
          '[HARMONY_MAPPER] Assigned progression: G -> D -> Em -> C',
          '[SYNTH_ENGINE] Initialized Web Audio oscillator frequencies (261.6Hz - 523.2Hz)',
          '[SONG_RENDER] SongViewer component mounted with active playback trigger'
        ],
        samplePayloadPreview: '{\n  "audioSynthesis": "Active",\n  "renderComponent": "SongViewer"\n}',
        estimatedDurationMs: 700
      }
    ]
  },

  carousel: {
    taskType: 'carousel',
    title: 'Social Media Carousel Architecture Pipeline',
    description: 'Engineering high-retention multi-card social media packs for Instagram & LinkedIn.',
    stages: [
      {
        step: 1,
        name: 'Viral Hook & Algorithm Retention Modeling',
        shortDesc: 'Engineering curiosity gap headline for Slide 1.',
        details: 'Analyzes scroll-stopping patterns to maximize swipe-through rates on Instagram and LinkedIn feeds.',
        logs: [
          '[RETENTION_MODEL] Analyzing scroll-stopping hook formulas',
          '[HOOK_SELECTED] "5 Mind-Blowing Marvels of Northeast India 🌿 (Never taught in school)"',
          '[TARGET_PLATFORM] Optimized for 1080x1350 4:5 vertical portrait format'
        ],
        samplePayloadPreview: '{\n  "platform": "Instagram / LinkedIn",\n  "aspectRatio": "4:5 Portrait"\n}',
        estimatedDurationMs: 700
      },
      {
        step: 2,
        name: 'Multi-Card Story Arc & Micro-Copy Drafting',
        shortDesc: 'Distilling complex regional facts into bite-sized, 2-line cards.',
        details: 'Writes cards 2 through 5 covering Loktak Lake, Living Root Bridges, Majuli, and Mawlynnong clean village.',
        logs: [
          '[STORY_ARC] Card 2: Floating Lake of Keibul Lamjao',
          '[STORY_ARC] Card 3: Meghalaya Living Root Bridges bio-engineering',
          '[STORY_ARC] Card 4: Majuli 500-year Neo-Vaishnavite mask heritage',
          '[STORY_ARC] Card 5: Mawlynnong Asia\'s Cleanest Village'
        ],
        samplePayloadPreview: '{\n  "totalCards": 6,\n  "maxWordsPerCard": 35\n}',
        estimatedDurationMs: 800
      },
      {
        step: 3,
        name: 'Visual Prompt Cues & SEO Caption Packaging',
        shortDesc: 'Generating visual art directives and high-converting caption with hashtags.',
        details: 'Adds image generation guidelines for each slide and formats Instagram captions with `#7Sisters #IncredibleIndia`.',
        logs: [
          '[VISUAL_DIRECTIVE] Assigned visual cues to each of the 6 carousel cards',
          '[HASHTAG_ENGINE] Appended viral regional tags: #7Sisters #NortheastIndia',
          '[CAROUSEL_RENDER] Interactive CarouselViewer ready with 1-click caption copy'
        ],
        samplePayloadPreview: '{\n  "captionReady": true,\n  "renderComponent": "CarouselViewer"\n}',
        estimatedDurationMs: 700
      }
    ]
  },

  poster: {
    taskType: 'poster',
    title: 'Graphic Event Poster Design Pipeline',
    description: 'Structuring typographic hierarchies, dates, color harmonies, and print specs.',
    stages: [
      {
        step: 1,
        name: 'Event Theme & Typographic Hierarchy Analysis',
        shortDesc: 'Extracting key dates, festival highlights, and primary headlines.',
        details: 'Identifies cultural festival themes, date badges (Dec 1-10), venue locations, and ticket URLs.',
        logs: [
          '[POSTER_INTENT] Parsed event: Hornbill Festival 2026 Cultural Celebration',
          '[VENUE_RESOLVER] Location: Kisama Heritage Village, Kohima, Nagaland',
          '[TYPOGRAPHY_HIERARCHY] Set primary headline, subhead, dates, and CTA badges'
        ],
        samplePayloadPreview: '{\n  "headline": "HORNBILL FESTIVAL 2026",\n  "dates": "DECEMBER 1 – 10, 2026"\n}',
        estimatedDurationMs: 700
      },
      {
        step: 2,
        name: 'Color Palette & Ethnic Motif Integration',
        shortDesc: 'Applying harmonious cultural colors (Nagaland crimson, warm amber, midnight teal).',
        details: 'Enforces high-contrast readable color schemes suitable for both digital sharing and high-resolution print.',
        logs: [
          '[PALETTE_EXTRACTOR] Extracted colors: Crimson (#990000), Amber (#FF8000), Deep Teal (#063B45)',
          '[ETHNIC_ACCENT] Embedded traditional tribal border and star motif dividers',
          '[HIGHLIGHTS_STRUCT] Outlined 4 primary attractions: Morung dances, Rock battle, Archery'
        ],
        samplePayloadPreview: '{\n  "palette": ["#990000", "#FF8000", "#063B45", "#FFFFFF"]\n}',
        estimatedDurationMs: 800
      },
      {
        step: 3,
        name: 'Vector Layout & Print Finalization',
        shortDesc: 'Configuring A3/A2 high-impact vertical layout and print trigger.',
        details: 'Prepares poster canvas with print styling, ready for `<PosterPreview />` rendering.',
        logs: [
          '[LAYOUT_COMPILER] Compiled vertical print container with border beveling',
          '[CTA_ENFORCER] Formatted ticketing booking link and state tourism badge',
          '[POSTER_RENDER] PosterPreview mounted with instant browser print trigger'
        ],
        samplePayloadPreview: '{\n  "printSize": "A3/A2 High-Impact",\n  "renderComponent": "PosterPreview"\n}',
        estimatedDurationMs: 600
      }
    ]
  },

  general: {
    taskType: 'general',
    title: 'Indic & Northeast Language Reasoning Pipeline',
    description: 'Multi-lingual query routing via Sarvam AI & Gemini with dialect preservation.',
    stages: [
      {
        step: 1,
        name: 'Language Identification & Sarvam Gateway Routing',
        shortDesc: 'Detecting input language script and assigning Indic model backend.',
        details: 'Analyzes Bengali-Assamese script, Devanagari, Meitei Mayek, or Latin scripts and connects to Sarvam Translate API.',
        logs: [
          '[LANG_IDENTIFIER] Analyzing input text token distribution',
          '[GATEWAY_ROUTING] Evaluating Sarvam Indic API support for active language code',
          '[FALLBACK_CHECK] Ensuring zero-downtime Gemini fallback if outside Sarvam coverage'
        ],
        samplePayloadPreview: '{\n  "gateway": "Sarvam AI API",\n  "model": "mayura:v1 / indic-chat"\n}',
        estimatedDurationMs: 600
      },
      {
        step: 2,
        name: 'Cultural Context & Sovereign Knowledge Retrieval',
        shortDesc: 'Injecting regional domain data and ethical guardrails.',
        details: 'Augments prompt with verified Northeast datasets across history, agriculture, tourism, and indigenous traditions.',
        logs: [
          '[KNOWLEDGE_GRAPH] Matching entities with Northeast cultural repository',
          '[SOVEREIGN_GUARD] Enforcing accurate regional terminology & respectful framing',
          '[CONTEXT_INJECT] Conditioning conversational tone for regional resonance'
        ],
        samplePayloadPreview: '{\n  "knowledgeDomain": "Northeast Indian Sovereign AI",\n  "guardrails": "Enforced"\n}',
        estimatedDurationMs: 700
      },
      {
        step: 3,
        name: 'Deep Reasoning & Multilingual Synthesis',
        shortDesc: 'Generating comprehensive answer in target language.',
        details: 'Generates formatted markdown, code blocks, bulleted answers, and audio phonetic strings.',
        logs: [
          '[LLM_STREAM] Generating semantic response tokens',
          '[FORMAT_VALIDATOR] Markdown, code syntax, and bullet structure validated',
          '[CHAT_RENDER] Output delivered to chat thread with instant translation tools'
        ],
        samplePayloadPreview: '{\n  "status": "DELIVERED",\n  "translationTools": "Active"\n}',
        estimatedDurationMs: 600
      }
    ]
  },
  chatdoc: {
    taskType: 'chatdoc',
    title: 'Document Analysis & DeepSeek QA Pipeline',
    description: 'Multi-stage parsing, 5MB security validation, and DeepSeek-V3 document reasoning for PPT, DOC, JSON, and PDF files.',
    stages: [
      {
        step: 1,
        name: 'File Verification & 5MB Ceiling Check',
        shortDesc: 'Validating file format (.ppt, .doc, .json, .pdf) and enforcing 5MB limit.',
        details: 'Performs strict binary inspection, verifies file extension, and confirms file size <= 5,242,880 bytes (5MB).',
        logs: [
          '[SECURITY_GUARD] Inspecting file headers and MIME boundary',
          '[SIZE_VALIDATOR] Enforcing maximum 5MB size limit: Status PASS',
          '[FORMAT_DETECTOR] Supported format confirmed: PPT / DOC / JSON / PDF'
        ],
        samplePayloadPreview: '{\n  "maxAllowedSizeBytes": 5242880,\n  "validation": "PASSED",\n  "formats": ["pdf", "doc", "docx", "ppt", "pptx", "json"]\n}',
        estimatedDurationMs: 650
      },
      {
        step: 2,
        name: 'Document Parsing & Structure Extraction',
        shortDesc: 'Extracting text streams, AST tables, slide titles, and JSON trees.',
        details: 'Parses document hierarchy, isolates section headers, extracts tabular rows, and preserves semantic document outline.',
        logs: [
          '[PARSER_ENGINE] Unpacking text streams and vector glyphs',
          '[TABLE_EXTRACTOR] Reconstructing nested data tables and lists',
          '[METADATA_INDEXER] Extracting author, page count, and section markers'
        ],
        samplePayloadPreview: '{\n  "extractionStatus": "SUCCESS",\n  "chunksGenerated": 12,\n  "structure": "Hierarchical Outline"\n}',
        estimatedDurationMs: 750
      },
      {
        step: 3,
        name: 'DeepSeek-V3 Context Framing & Chunking',
        shortDesc: 'Building semantic context windows within token allowance.',
        details: 'Organizes extracted text into optimized reasoning chunks and conditions DeepSeek prompt constraints to prevent token exhaustion.',
        logs: [
          '[TOKEN_BUDGET] Allocating DeepSeek-V3 token window (max 2,000 output tokens)',
          '[SEMANTIC_CHUNKER] Building high-density summary context windows',
          '[QA_INDEX] Mapping cross-references and citation coordinates'
        ],
        samplePayloadPreview: '{\n  "modelEngine": "DeepSeek-V3 Reasoning",\n  "tokenBudget": 2000,\n  "contextTokens": 1420\n}',
        estimatedDurationMs: 850
      },
      {
        step: 4,
        name: 'Executive Synthesis & Insight Extraction',
        shortDesc: 'DeepSeek generates executive abstract, key takeaways, and metrics.',
        details: 'Distills complex documents into concise executive summaries, actionable insights, and suggested follow-up queries.',
        logs: [
          '[DEEPSEEK_REASONING] Generating executive abstract and critical takeaways',
          '[NUMERICAL_ANALYSIS] Extracting quantitative metrics, dates, and SLA figures',
          '[SUGGESTED_QA] Synthesizing intelligent follow-up questions'
        ],
        samplePayloadPreview: '{\n  "summaryReady": true,\n  "takeawaysCount": 4,\n  "suggestedQuestions": 3\n}',
        estimatedDurationMs: 750
      },
      {
        step: 5,
        name: 'Doc Chat Mounting & Interactive QA',
        shortDesc: 'Mounting interactive document viewer and activating chat queries.',
        details: 'Renders verified document details, interactive tabbed insights, and connects the user prompt thread to DeepSeek document memory.',
        logs: [
          '[UI_MOUNT] Initializing <DocViewer /> component in message thread',
          '[SESSION_PERSIST] Saving parsed document metadata to conversation state',
          '[PIPELINE_COMPLETE] Document ready for multi-turn DeepSeek conversation'
        ],
        samplePayloadPreview: '{\n  "component": "<DocViewer />",\n  "status": "MOUNTED",\n  "deepSeekEngine": "ACTIVE"\n}',
        estimatedDurationMs: 650
      }
    ]
  }
};
