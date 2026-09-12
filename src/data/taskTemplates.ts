import type { TaskTemplate, TaskType } from '../types';

export interface TaskDefinition {
  id: TaskType;
  name: string;
  shortDesc: string;
  iconName: string;
  gradient: string;
  badge: string;
}

export const TASK_DEFINITIONS: TaskDefinition[] = [
  {
    id: 'general',
    name: 'Chat & Translate',
    shortDesc: 'Multi-turn conversation in Northeast & Indian languages',
    iconName: 'MessageSquare',
    gradient: 'from-[#087E8B] to-[#063B45]',
    badge: 'Core AI'
  },
  {
    id: 'image',
    name: 'Create Images',
    shortDesc: 'Synthesize Northeast landscapes, motifs, and digital art',
    iconName: 'Image',
    gradient: 'from-purple-600 to-indigo-600',
    badge: 'Creative'
  },
  {
    id: 'song',
    name: 'Create Songs',
    shortDesc: 'Generate lyrics, song structures, and chords in regional styles',
    iconName: 'Music',
    gradient: 'from-amber-500 to-rose-600',
    badge: 'Audio & Music'
  },
  {
    id: 'slide',
    name: 'Create Slides',
    shortDesc: 'Generate presentation outlines and formatted slide decks',
    iconName: 'Presentation',
    gradient: 'from-blue-600 to-teal-600',
    badge: 'Productivity'
  },
  {
    id: 'carousel',
    name: 'Create Carousel',
    shortDesc: 'Design engaging multi-slide Instagram and LinkedIn carousels',
    iconName: 'Layers',
    gradient: 'from-pink-500 to-purple-600',
    badge: 'Social Media'
  },
  {
    id: 'poster',
    name: 'Create Poster',
    shortDesc: 'Craft festival, event, and academic promotional posters',
    iconName: 'FileText',
    gradient: 'from-emerald-600 to-teal-700',
    badge: 'Design'
  },
  {
    id: 'resume',
    name: 'Resume Builder',
    shortDesc: 'Build professional, ATS-optimized resumes with live preview',
    iconName: 'Briefcase',
    gradient: 'from-cyan-600 to-blue-700',
    badge: 'Career'
  },
  {
    id: 'chatdoc',
    name: 'Chat with Docs',
    shortDesc: 'Chat, query & analyze PPT, DOC, JSON, and PDF files (max 5MB)',
    iconName: 'FileSearch',
    gradient: 'from-violet-600 to-indigo-700',
    badge: 'DeepSeek Doc QA'
  }
];

export const SAMPLE_TASK_TEMPLATES: TaskTemplate[] = [
  // 1. CREATE IMAGES TEMPLATES
  {
    id: 'img-tea-sunrise',
    taskType: 'image',
    title: 'Assam Tea Garden Sunrise',
    description: 'Emerald green rolling hill terraces bathed in golden early morning sunlight with mist in Jorhat.',
    category: 'Landscape',
    iconName: 'Sun',
    tags: ['Assam', 'Landscape', 'Tea Garden', 'Nature'],
    promptSuggestion: 'A hyper-realistic cinematic wide photograph of rolling emerald tea gardens in Upper Assam during dawn. Soft morning mist rolling over the hills, golden rays piercing through dewdrops, a distant silhouette of tea workers with woven wicker baskets (jaapi), 8k resolution, photorealistic.',
    sampleOutput: {
      prompt: 'A hyper-realistic cinematic wide photograph of rolling emerald tea gardens in Upper Assam during dawn...',
      aspectRatio: '16:9',
      style: 'Cinematic Photorealistic',
      imageUrl: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80',
      keywords: ['Emerald terraces', 'Morning mist', 'Golden hour', 'Assam tea']
    }
  },
  {
    id: 'img-cyberpunk-ghy',
    taskType: 'image',
    title: 'Cyberpunk Guwahati 2077',
    description: 'Futuristic Brahmaputra riverfront with neon bamboo skybridges and high-speed solar hydrofoils.',
    category: 'Sci-Fi / Concept',
    iconName: 'Zap',
    tags: ['Futuristic', 'Guwahati', 'Cyberpunk', 'Northeast'],
    promptSuggestion: 'Cyberpunk Guwahati in year 2077. Futuristic glowing bamboo-lattice architecture flanking the Brahmaputra river. High-speed solar ferry vessels with bioluminescent holographic lights, purple and cyan neon reflections on the water, rainy atmospheric skyline.',
    sampleOutput: {
      prompt: 'Cyberpunk Guwahati in year 2077...',
      aspectRatio: '16:9',
      style: 'Cyberpunk 3D Render',
      imageUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80',
      keywords: ['Bioluminescent', 'Bamboo futuristic', 'Neon river', 'Brahmaputra']
    }
  },
  {
    id: 'img-living-root-bridge',
    taskType: 'image',
    title: 'Meghalaya Living Root Bridge',
    description: 'Ancient double-decker ficus elastica root bridge surrounded by lush wet rainforest waterfalls in Cherrapunji.',
    category: 'Heritage Nature',
    iconName: 'Compass',
    tags: ['Meghalaya', 'Roots', 'Nature', 'Cherrapunji'],
    promptSuggestion: 'An awe-inspiring shot of the Umshiang Double Decker Living Root Bridge in Nongriat, Meghalaya. Ancient intertwined tree roots spanning crystal turquoise river rapids, deep rainforest greenery, soft moss, subtle sunbeams through misty canopy.',
    sampleOutput: {
      prompt: 'An awe-inspiring shot of the Umshiang Double Decker Living Root Bridge in Nongriat...',
      aspectRatio: '4:3',
      style: 'National Geographic Documentary',
      imageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
      keywords: ['Living Root Bridge', 'Meghalaya', 'Turquoise waters', 'Bio-engineering']
    }
  },

  // 2. CREATE SONGS TEMPLATES
  {
    id: 'song-bihu-folk',
    taskType: 'song',
    title: 'Bihu Spring Celebration Anthem',
    description: 'High-energy festive Assamese rhythm with Dhol, Pepa (buffalo horn flute), and heartfelt romantic verses.',
    category: 'Folk / Festive',
    iconName: 'Music',
    tags: ['Assamese', 'Bihu', 'Folk', 'Festive'],
    promptSuggestion: 'Compose an upbeat celebratory Bihu song titled "Kopou Phulor Rengoni" (Bloom of the Fox-Tail Orchid). Include Verse 1, Chorus, Verse 2, Bridge, with chord progressions (C, G, Am, F) and traditional instrumentation notes for Dhol, Pepa, and Tokari.',
    sampleOutput: {
      title: 'Kopou Phulor Rengoni (ব’হাগৰ উছাহ)',
      genre: 'Assamese Bihu Fusion / Contemporary Folk',
      tempo: '112 BPM (Rongali Rhythm)',
      key: 'G Major (G - D - Em - C)',
      instruments: ['Bihu Dhol', 'Mohor Singor Pepa', 'Gagana', 'Acoustic Guitar'],
      structure: [
        { section: 'Intro', lines: ['(Dhol beat rolls in: Dha-ge-tin-na Taa-ki-ti)', '[Flute Pepa melody soaring high over Brahmaputra river echoes]'] },
        { section: 'Verse 1 (Assamese & English)', lines: ['Kopou phulise gashor daale daale (The orchids bloom across every bough)', 'Bohe botaah jiri jiri (Gentle winds whisper over green paddy fields)', 'Mon mor urise dur digontaloi (My soul takes flight toward the emerald horizon)'] },
        { section: 'Chorus (Anthem)', lines: ['O Bihu Bihu mon, aahise Rongali! (Oh festive heart, Rongali has arrived!)', 'Ghore ghore gaan, buwoti luit baali (Songs in every home, blessed sands of Luit)', 'Naas Bihuwa naas, Pepa bajise! (Dance, O dancer, the Pepa resounds!)'] },
        { section: 'Verse 2', lines: ['Xunali muga riha jilikise (Gleaming golden Muga silk shines bright)', 'Haator muthit dhuliya’r dhol (Under the rhythmic hands of the master drummer)', 'Eti gaanor mitha xur baaje (A timeless melody of love echoes tonight)'] }
      ]
    }
  },
  {
    id: 'song-khasi-indie',
    taskType: 'song',
    title: 'Shillong Rain Acoustic Indie Ballad',
    description: 'Soulful, introspective indie-folk track echoing pine trees, mist, and rainy café windows of Shillong.',
    category: 'Indie / Acoustic',
    iconName: 'CloudRain',
    tags: ['Khasi', 'Meghalaya', 'Indie', 'Acoustic'],
    promptSuggestion: 'Write a nostalgic acoustic song about walking in the monsoon rain of Shillong titled "Cloud Walkers". Include fingerstyle chords, melancholic verses, and an uplifting chorus with bilingual Khasi-English phrases.',
    sampleOutput: {
      title: 'Cloud Walkers (Ki Lyntaid Bapher)',
      genre: 'Acoustic Indie Folk / Chill Melancholy',
      tempo: '84 BPM (Gentle Waltz)',
      key: 'D Major (D - Bm - G - A)',
      instruments: ['Fingerstyle Acoustic Guitar', 'Soft Cello', 'Rain Percussion'],
      structure: [
        { section: 'Verse 1', lines: ['Fog rolling through the Laitlum canyons low', 'Footsteps tapping on wet cobblestones below', 'Pine needles scented with the evening breeze', 'Every raindrop brings me to my knees'] },
        { section: 'Chorus', lines: ['Khublei, O gentle sky, wash away the sorrow', 'We walk in the clouds until tomorrow', 'Shillong sings in the quiet of the night', 'Under amber lanterns glowing soft and bright'] }
      ]
    }
  },

  // 3. CREATE SLIDES TEMPLATES
  {
    id: 'slide-startup-pitch',
    taskType: 'slide',
    title: 'Northeast Frontier Startup Pitch Deck',
    description: 'A 6-slide investor pitch presentation designed for regional technology and sustainability ventures.',
    category: 'Business & Investment',
    iconName: 'TrendingUp',
    tags: ['Pitch Deck', 'Startup', 'Investment', 'Northeast'],
    promptSuggestion: 'Create a 6-slide investor pitch deck for an organic agri-tech AI startup in Assam connecting Northeast farmers to global organic tea and spice buyers. Include Problem, Solution, Market Opportunity ($4.2B), Traction, Tech Architecture, and Funding Ask.',
    sampleOutput: {
      title: 'AgriSisters AI: Unlocking Northeast Bio-Treasures',
      subtitle: 'Seed Round Pitch Deck ($1.5M)',
      slides: [
        {
          slideNumber: 1,
          heading: 'Executive Summary',
          subheading: 'India’s Untapped Organic Super-Region',
          bulletPoints: [
            'Northeast India produces 80% of India’s organic tea, ginger, and Lakadong turmeric.',
            'Massive bottleneck: Fragmented logistics, lack of certified traceability, 45% middleman margin loss.',
            'AgriSisters AI bridges regional farmer FPOs directly with verified global buyers.'
          ]
        },
        {
          slideNumber: 2,
          heading: 'The Problem: The Last-Mile Divide',
          subheading: 'Why Regional Farmers Lose 50% Value',
          bulletPoints: [
            'Language barriers: 200+ local dialects with zero digital tooling.',
            'Lack of real-time crop disease detection & organic certification validation.',
            'High post-harvest loss (up to 30%) due to seasonal flood delays.'
          ]
        },
        {
          slideNumber: 3,
          heading: 'The Sovereign AI Solution',
          subheading: 'Indic Voice Agents + Satellite Provenance',
          bulletPoints: [
            'Voice AI in Assamese, Bodo, Khasi, and Mizo powered by Sarvam & 7SistersLabs.',
            'Instant drone & smartphone disease diagnosis with offline caching.',
            'End-to-end QR provenance showing tea farm harvest date and soil index.'
          ]
        },
        {
          slideNumber: 4,
          heading: 'Market Size & Traction',
          subheading: '$5.4B Global Specialty Tea & Spices by 2028',
          bulletPoints: [
            '12,000+ active smallholder farmers onboarded in Assam and Meghalaya.',
            '$240,000 ARR with 38% Month-over-Month GMV growth.',
            'Partnerships with 4 apex regional tea cooperatives.'
          ]
        },
        {
          slideNumber: 5,
          heading: 'Unit Economics & Revenue Model',
          subheading: 'High-Margin Multi-Revenue Streams',
          bulletPoints: [
            '4% transaction commission on matched B2B shipments.',
            'Enterprise subscription for European import traceability compliance.',
            '82% Gross margin on software and provenance reports.'
          ]
        },
        {
          slideNumber: 6,
          heading: 'The Ask: $1,500,000 Seed Round',
          subheading: '18 Months Runway to Scale to 7 States',
          bulletPoints: [
            '45% Engineering & Indic Sovereign Multimodal Models.',
            '35% On-ground farmer cooperative hubs in Sikkim, Mizoram & Manipur.',
            '20% Working capital & cold-chain distribution nodes.'
          ]
        }
      ]
    }
  },
  {
    id: 'slide-eco-tourism',
    taskType: 'slide',
    title: 'Eco-Tourism & Heritage Homestay Proposal',
    description: 'Presentation deck for eco-resorts, government tourism grants, and conservation-based travel.',
    category: 'Tourism & Culture',
    iconName: 'Compass',
    tags: ['Tourism', 'Eco-Resort', 'Homestay', 'Culture'],
    promptSuggestion: 'Draft a 5-slide deck proposal for community-owned sustainable homestays in Dima Hasao and Majuli Island.',
    sampleOutput: {
      title: '7Trails: Community-Powered Eco Homestays',
      subtitle: 'Sustainable Cultural Travel Across 7 Sisters',
      slides: [
        {
          slideNumber: 1,
          heading: 'The Vision: Travel That Regenerates',
          subheading: 'Immersive Tribal Culture with 0% Environmental Harm',
          bulletPoints: ['High-value, low-density experiential travel across Assam, Meghalaya & Nagaland.', '100% locally built bamboo cottages with solar power and rain harvesting.']
        },
        {
          slideNumber: 2,
          heading: 'Local Economic Impact',
          subheading: 'Keeping 70% Revenue in Village Communities',
          bulletPoints: ['Village youth trained as certified multilingual nature guides.', 'Local women weavers direct showroom and culinary experiences.']
        }
      ]
    }
  },

  // 4. CREATE CAROUSEL TEMPLATES
  {
    id: 'car-7sisters-facts',
    taskType: 'carousel',
    title: '5 Marvels of Northeast India (Instagram/LinkedIn)',
    description: 'High-converting 6-card educational carousel ready for social media posting.',
    category: 'Social Media',
    iconName: 'Instagram',
    tags: ['Instagram', 'LinkedIn', 'Carousel', 'Geography'],
    promptSuggestion: 'Generate a 5-slide social media carousel titled "5 Mind-Blowing Marvels of the 7 Sisters You Weren\'t Taught in School". Each slide must have a bold hook, 2-line explanation, and visual cue.',
    sampleOutput: {
      title: '5 Mind-Blowing Marvels of the 7 Sisters',
      platform: 'Instagram / LinkedIn (1080x1350 Portrait)',
      caption: 'Did you know the world\'s largest river island and only floating national park are both in Northeast India? 🌿 Save this post for your next travel itinerary! #7Sisters #NortheastIndia #IncredibleIndia',
      cards: [
        {
          cardNumber: 1,
          title: '5 Mind-Blowing Marvels of Northeast India 🌿',
          body: 'That you probably never learned in school! Swipe right to see why this region is unlike anywhere else on Earth. 👉',
          visualPrompt: 'Emerald map of 7 states glowing with cultural icons'
        },
        {
          cardNumber: 2,
          title: '1. The Floating Lake of Keibul Lamjao',
          body: 'Loktak Lake in Manipur is home to the world\'s ONLY floating national park! Animals walk on thick vegetative masses called phumdis.',
          visualPrompt: 'Circular floating islands on Loktak Lake from aerial drone shot'
        },
        {
          cardNumber: 3,
          title: '2. Bridges That Live and Grow',
          body: 'In Meghalaya, the Khasi tribes don’t build concrete bridges—they guide living rubber tree roots across rivers over 50 years to make them stronger each monsoon!',
          visualPrompt: 'Double decker root bridge glowing with green moss'
        },
        {
          cardNumber: 4,
          title: '3. The World’s Largest River Island',
          body: 'Majuli in Assam floats right in the middle of the mighty Brahmaputra river. It is the epicentre of 500-year-old Neo-Vaishnavite mask making and spiritual dance.',
          visualPrompt: 'Majuli traditional boat sailing at crimson sunset'
        },
        {
          cardNumber: 5,
          title: '4. Asia’s Cleanest Village',
          body: 'Mawlynnong in Meghalaya was crowned the cleanest village in Asia. Even small toddlers pick up fallen leaves and put them into bamboo dustbins.',
          visualPrompt: 'Flower-lined stone pathway in Mawlynnong village'
        },
        {
          cardNumber: 6,
          title: 'Save & Share This Region’s Story!',
          body: 'Follow @7SistersLabs for sovereign AI, culture, and untold Northeast stories. Drop your favorite state in the comments! 💬',
          visualPrompt: 'Bold 7SistersLabs logo with bookmark reminder sticker'
        }
      ]
    }
  },
  {
    id: 'car-handlooms-101',
    taskType: 'carousel',
    title: 'The Golden Silks: Muga, Eri & Pat',
    description: 'Educational carousel highlighting the indigenous, cruelty-free silks of Assam.',
    category: 'Handicrafts & Art',
    iconName: 'Sparkles',
    tags: ['Silk', 'Muga', 'Assam', 'Handloom'],
    promptSuggestion: 'Create a 4-card carousel explaining Muga Golden Silk and Peace Silk (Eri) of Northeast India.',
    sampleOutput: {
      title: 'The Silks of Kings: Muga & Eri 101',
      platform: 'Instagram / LinkedIn Carousel',
      caption: 'Muga silk actually gets more golden and shiny with every wash! ✨ Discover the indigenous textile heritage of Assam.',
      cards: [
        {
          cardNumber: 1,
          title: 'Did You Know Silk Can Last 100 Years? ✨',
          body: 'Meet Assam’s Muga Silk: the naturally golden silk that outlives human generations.',
          visualPrompt: 'Golden shimmering silk loom with traditional wooden shuttle'
        },
        {
          cardNumber: 2,
          title: 'Naturally Golden with Zero Dyes',
          body: 'Unlike mulberry silk, Muga produces natural amber gold thread directly from wild silkworms fed on Som leaves.',
          visualPrompt: 'Close up macro of raw golden silk threads glistening in sunlight'
        },
        {
          cardNumber: 3,
          title: 'Eri Silk: The Buddhist Peace Silk',
          body: 'Eri silk is harvested without killing the pupa inside the cocoon, making it 100% cruelty-free and non-violent.',
          visualPrompt: 'Warm ivory wool-like textured Eri shawl wrapped elegantly'
        },
        {
          cardNumber: 4,
          title: 'Support Regional Weavers',
          body: 'Over 2.5 million rural households in Northeast India sustain themselves through handloom. Wear genuine certified handloom!',
          visualPrompt: 'Master woman artisan smiling in traditional Mekhela Sador'
        }
      ]
    }
  },

  // 5. CREATE POSTER TEMPLATES
  {
    id: 'poster-hornbill-fest',
    taskType: 'poster',
    title: 'Hornbill Festival 2026 Promotional Poster',
    description: 'Vibrant cultural event poster celebrating the Festival of Festivals in Kisama, Nagaland.',
    category: 'Cultural Events',
    iconName: 'Calendar',
    tags: ['Nagaland', 'Hornbill', 'Festival', 'Music'],
    promptSuggestion: 'Design a bold, eye-catching event poster for Hornbill Festival 2026 in Kisama Heritage Village, Kohima. Include dates (Dec 1-10, 2026), ethnic tribal headdress vector art, headline typography, live rock contest lineup, and ticket QR badge.',
    sampleOutput: {
      headline: 'HORNBILL FESTIVAL 2026',
      subheadline: 'The Festival of Festivals | Kisama Heritage Village, Kohima, Nagaland',
      dates: 'DECEMBER 1 – 10, 2026',
      theme: '17 Indigenous Tribes • One Celebration of Unity & Heritage',
      colorPalette: ['#990000', '#FF8000', '#000000', '#FFFFFF', '#087E8B'],
      highlights: [
        'Traditional Morung Village Experience & Folk Dances',
        'Hornbill International Rock Music Battle',
        'Indigenous Archery & Naga Wrestling Championship',
        'Northeast Culinary Extravaganza & Craft Pavilion'
      ],
      callToAction: 'Book Passes Now at www.hornbillfestival.com | Supported by Department of Tourism Nagaland',
      layoutType: 'Vertical High-Impact Print Poster (A3/A2)'
    }
  },
  {
    id: 'poster-tech-summit',
    taskType: 'poster',
    title: 'Guwahati AI & Sovereign Tech Summit',
    description: 'Modern, high-tech gradient poster for developer hackathons and AI infrastructure conferences.',
    category: 'Tech & Conference',
    iconName: 'Cpu',
    tags: ['Tech', 'AI', 'Guwahati', 'Conference'],
    promptSuggestion: 'Create a professional conference poster for the Guwahati Sovereign AI Summit 2026 organized by 7SistersLabs.',
    sampleOutput: {
      headline: 'GUWAHATI AI SUMMIT 2026',
      subheadline: 'Sovereign Models, Indic Languages & Decentralized Cloud',
      dates: 'OCTOBER 24 – 25, 2026',
      theme: 'Building AI for the Next Billion Indic Speakers',
      colorPalette: ['#063B45', '#087E8B', '#00F2FE', '#0B252C'],
      highlights: [
        'Keynote: LLMs for 22+ Scheduled Indian Languages',
        'Sarvam AI & 7SistersLabs Hackathon: $25,000 in Prizes',
        'Venture Capital Speed-Dating for Northeast Tech Startups',
        'Hands-on Workshops on Edge Deployment & Voice AI'
      ],
      callToAction: 'Register Free at 7sisterslabs.ai/summit | IIT Guwahati Tech Park',
      layoutType: 'Minimalist Tech Gradient Poster'
    }
  },

  // 6. RESUME BUILDER TEMPLATES
  {
    id: 'resume-tech-engineer',
    taskType: 'resume',
    title: 'Full-Stack Software Engineer (ATS Optimized)',
    description: 'Clean, modern tech resume highlighting TypeScript, React, Python, Cloud infrastructure, and AI integration.',
    category: 'Engineering & Tech',
    iconName: 'Code',
    tags: ['Software', 'FullStack', 'React', 'Python', 'AI'],
    promptSuggestion: 'Build a full-stack engineer resume for Pranab Jyoti Saikia, Senior Software Engineer with 4 years experience in React, Python FastAPI, PostgreSQL, and LLM integrations. Include education at NIT Silchar, key achievements with metrics, and projects.',
    sampleOutput: {
      personalInfo: {
        fullName: 'Pranab Jyoti Saikia',
        title: 'Senior Full-Stack & AI Systems Engineer',
        email: 'pranab.saikia@example.com',
        phone: '+91 98765 43210',
        location: 'Guwahati, Assam / Remote',
        linkedin: 'linkedin.com/in/pranabjsaikia',
        github: 'github.com/pranab-code'
      },
      summary: 'Results-driven Full-Stack Engineer with 4+ years of experience engineering high-performance web applications and Indic language AI workflows. Proven expertise in TypeScript, React, Python (FastAPI), PostgreSQL, and deploying production LLMs serving 500k+ monthly active users.',
      skills: [
        { category: 'Frontend', items: ['TypeScript', 'React 19', 'Next.js', 'Tailwind CSS', 'Vite'] },
        { category: 'Backend & Cloud', items: ['Python', 'FastAPI', 'Node.js', 'PostgreSQL', 'Docker', 'Vercel', 'AWS'] },
        { category: 'AI & Data', items: ['Google Gemini API', 'Sarvam Indic API', 'LangChain', 'Vector DBs (pgvector)'] }
      ],
      experience: [
        {
          role: 'Lead Full-Stack Engineer',
          company: 'Brahmaputra Digital Technologies',
          location: 'Guwahati, Assam',
          period: '2023 – Present',
          achievements: [
            'Architected multilingual conversational agent in 6 Northeast languages, reducing customer query latency by 45%.',
            'Implemented serverless PostgreSQL & caching pipelines supporting 120,000 concurrent peak requests.',
            'Mentored 6 junior engineers and instituted automated CI/CD unit testing with 94% code coverage.'
          ]
        },
        {
          role: 'Software Engineer',
          company: 'Northeast Cloud Labs',
          location: 'Shillong / Remote',
          period: '2021 – 2023',
          achievements: [
            'Developed real-time logistics dashboard using React and WebSockets, cutting delivery delays by 22%.',
            'Integrated payment gateway and automated invoicing for 40+ regional cooperative federations.'
          ]
        }
      ],
      education: [
        {
          degree: 'B.Tech in Computer Science & Engineering',
          institution: 'National Institute of Technology (NIT) Silchar',
          year: '2017 – 2021',
          grade: 'CGPA: 8.8 / 10'
        }
      ],
      certifications: [
        'AWS Certified Solutions Architect – Associate (2024)',
        'Google Professional Cloud Developer (2023)'
      ]
    }
  },
  {
    id: 'resume-fresher-graduate',
    taskType: 'resume',
    title: 'Fresher / Regional Graduate (Tech & Business)',
    description: 'Ideal format for college graduates from Assam, Manipur, Meghalaya, and across India looking for their first breakthrough job.',
    category: 'Fresher / Entry-Level',
    iconName: 'GraduationCap',
    tags: ['Fresher', 'EntryLevel', 'Graduate', 'Projects'],
    promptSuggestion: 'Generate an entry-level software engineer resume for Ananya Borah, recent graduate from Gauhati University with projects in React, Python, and open-source contributions.',
    sampleOutput: {
      personalInfo: {
        fullName: 'Ananya Borah',
        title: 'Junior Software Engineer / AI Enthusiast',
        email: 'ananya.borah@example.com',
        phone: '+91 98640 12345',
        location: 'Jorhat, Assam',
        linkedin: 'linkedin.com/in/ananya-borah',
        github: 'github.com/ananya-borah'
      },
      summary: 'Enthusiastic Computer Science graduate with strong foundations in JavaScript, React, and Python data structures. Winner of Smart India Hackathon 2024 regional round with a passion for building sovereign technology in Northeast languages.',
      skills: [
        { category: 'Programming', items: ['JavaScript / TypeScript', 'Python', 'Java', 'SQL', 'HTML5 / CSS3'] },
        { category: 'Frameworks & Tools', items: ['React.js', 'FastAPI', 'Git / GitHub', 'Tailwind CSS', 'Postman'] }
      ],
      education: [
        {
          degree: 'B.Tech in Information Technology',
          institution: 'Gauhati University Institute of Science & Technology',
          year: '2021 – 2025',
          grade: 'CGPA: 8.9 / 10 (Dean\'s List)'
        }
      ],
      experience: [
        {
          role: 'Software Development Intern',
          company: 'Assam Electronic Development Corp (AMTRON)',
          location: 'Guwahati',
          period: 'Jan 2025 – Apr 2025',
          achievements: [
            'Built citizen grievance dashboard in React, improving ticket triage efficiency by 30%.',
            'Wrote Python automation scripts to parse 10,000+ bilingual citizen submission records.'
          ]
        }
      ],
      projects: [
        {
          name: '7Sisters Dialect Translator',
          tech: 'React, Sarvam API, Google Gemini',
          description: 'Web app translating everyday phrases between Assamese, Bengali, and English with audio speech synthesis.'
        },
        {
          name: 'Tea Farm Soil Monitor',
          tech: 'IoT, Python, Chart.js',
          description: 'Real-time telemetry monitor tracking soil pH and moisture in organic tea gardens.'
        }
      ]
    }
  },

  // 7. CHAT WITH DOCS (PDF, JSON, DOC, PPT - MAX 5MB)
  {
    id: 'doc-tourism-policy-pdf',
    taskType: 'chatdoc',
    title: 'Northeast Eco-Tourism Vision 2030 (PDF)',
    description: 'DeepSeek deep analysis and QA on the 48-page regional tourism development masterplan.',
    category: 'Policy & Tourism',
    iconName: 'FileText',
    tags: ['PDF', 'Eco-Tourism', 'DeepSeek', 'Policy'],
    promptSuggestion: 'Analyze the attached Northeast Eco-Tourism Vision 2030 PDF. What are the key environmental safeguards, community revenue-sharing models, and projected visitor targets for Meghalaya and Arunachal Pradesh?',
    sampleOutput: {
      fileName: 'Northeast_Eco_Tourism_Vision_2030.pdf',
      fileType: 'pdf',
      fileSizeBytes: 3355443, // 3.2 MB
      fileSizeFormatted: '3.2 MB',
      pageCount: 48,
      status: 'Parsed & Indexed',
      modelUsed: 'DeepSeek-V3 (Doc QA Engine)',
      summary: 'Comprehensive regional blueprint for high-value, low-footprint eco-tourism across the Eight Northeastern States. Prioritizes indigenous homestays, living root bridge conservation corridors, and zero-plastic biospheres.',
      keyTakeaways: [
        'Community Revenue Share: 65% of park conservation fees distributed directly to village panchayats.',
        'Target Footfall: 1.8M regulated visitors by 2030 with mandatory digital eco-passes.',
        'Meghalaya Living Bridges: Declared protected UNESCO heritage buffer zone with carrying capacity limits of 400 tourists/day.',
        'Arunachal Forest Reserves: Birding & bio-research eco-lodges exempt from local commercial tax for 5 years.'
      ],
      suggestedQuestions: [
        'What are the penalties for unauthorized construction in buffer zones?',
        'How does the revenue-sharing model support Khasi & Garo tribal councils?',
        'What eco-tourism grants are available for local homestay entrepreneurs?'
      ]
    }
  },
  {
    id: 'doc-ai-dataset-schema-json',
    taskType: 'chatdoc',
    title: 'Assam AI Sovereign Infrastructure Policy (JSON)',
    description: 'DeepSeek structured schema breakdown of state sovereign cloud API specifications and data residency rules.',
    category: 'Technology & JSON',
    iconName: 'FileCode',
    tags: ['JSON', 'Sovereign AI', 'API', 'Data Architecture'],
    promptSuggestion: 'Parse this Assam AI Infrastructure JSON configuration. Summarize data sovereignty constraints, encryption protocols, and allowed external model endpoints.',
    sampleOutput: {
      fileName: 'assam_sovereign_ai_config.json',
      fileType: 'json',
      fileSizeBytes: 1153433, // 1.1 MB
      fileSizeFormatted: '1.1 MB',
      nodeCount: 1420,
      status: 'Parsed & Indexed',
      modelUsed: 'DeepSeek-V3 (Doc QA Engine)',
      summary: 'Machine-readable JSON schema defining state datacenter compute allocations, local model hosting requirements, and Indic language translation pipeline parameters for civil service portals.',
      keyTakeaways: [
        'Data Residency: 100% of biometric and citizen land records strictly confined within Guwahati tier-4 datacenter.',
        'Security Protocol: AES-256 at rest, TLS 1.3 in transit with sovereign key management.',
        'Model Routing: Primary reasoning assigned to local DeepSeek cluster; translation routed to Sarvam Indic gateway.',
        'Latency SLA: 99.9% uptime with p95 response time under 450ms for citizen inquiries.'
      ],
      suggestedQuestions: [
        'Which API endpoints have rate limits enabled?',
        'How are non-English citizen queries routed according to the schema?',
        'What are the backup datacenter failover procedures?'
      ]
    }
  },
  {
    id: 'doc-silk-export-proposal-docx',
    taskType: 'chatdoc',
    title: 'Muga & Eri Silk Export Consortium Agreement (DOCX)',
    description: 'DeepSeek legal & commercial agreement review detailing export pricing, GI tag certification, and arbitration.',
    category: 'Trade & DOCX',
    iconName: 'FileText',
    tags: ['DOCX', 'Muga Silk', 'Export', 'Contract'],
    promptSuggestion: 'Review this Muga & Eri Silk Consortium Agreement DOCX. What are the quality standards required for GI certification, payment milestones, and dispute resolution clauses?',
    sampleOutput: {
      fileName: 'Muga_Eri_Silk_Consortium_Agreement.docx',
      fileType: 'docx',
      fileSizeBytes: 2936012, // 2.8 MB
      fileSizeFormatted: '2.8 MB',
      wordCount: 14200,
      status: 'Parsed & Indexed',
      modelUsed: 'DeepSeek-V3 (Doc QA Engine)',
      summary: 'Tripartite agreement between handloom weaving cooperatives in Sualkuchi, state export council, and international luxury apparel distributors for authentic GI-tagged Golden Muga silk.',
      keyTakeaways: [
        'GI Certification: 100% yarn purity verified through Central Silk Board spectroscopic assay before export sealing.',
        'Payment Terms: 40% upfront deposit, 40% against bill of lading, 20% on destination customs clearance.',
        'Dispute Resolution: Arbitration seated in Guwahati High Court with mediation by Assam Chamber of Commerce.',
        'Sustainability Clause: Zero toxic chemical dyes; 100% organic sericulture and humane non-violent Eri (Ahimsa) silk.'
      ],
      suggestedQuestions: [
        'What happens if a silk shipment fails the purity assay?',
        'How are currency exchange fluctuations hedged in the contract?',
        'What are the export minimum volume commitments for 2026-2027?'
      ]
    }
  },
  {
    id: 'doc-bamboo-grid-deck-pptx',
    taskType: 'chatdoc',
    title: 'Bamboo Bio-Energy Grid Investor Deck (PPTX)',
    description: 'DeepSeek extraction and slide-by-slide investor summary of the 20-slide biomass energy venture deck.',
    category: 'Investor Deck & PPTX',
    iconName: 'Presentation',
    tags: ['PPTX', 'Bamboo', 'Clean Energy', 'Pitch Deck'],
    promptSuggestion: 'Summarize the Bamboo Bio-Energy Grid PPTX presentation. Extract the unit economics, CAPEX requirements for power plants, and projected IRR for Series-A investors.',
    sampleOutput: {
      fileName: 'Bamboo_Bio_Energy_Grid_SeriesA.pptx',
      fileType: 'pptx',
      fileSizeBytes: 4718592, // 4.5 MB (< 5MB limit)
      fileSizeFormatted: '4.5 MB',
      slideCount: 20,
      status: 'Parsed & Indexed',
      modelUsed: 'DeepSeek-V3 (Doc QA Engine)',
      summary: '20-slide venture deck pitching decentralized biomass micro-grids converting wild bamboo waste in Mizoram & Tripura into baseload 24/7 green power and biochar carbon credits.',
      keyTakeaways: [
        'Total Ask: $6.5M Series-A for deployment of 12 modular 1.5MW gasification plants.',
        'Unit Economics: Electricity generated at ₹4.20/kWh with long-term PPA off-take at ₹6.80/kWh.',
        'Carbon Offsets: Generates 85,000 verified carbon standard (VCS) biochar credits per annum.',
        'Projected Financials: Projected $18M ARR by Year 3 with an estimated 28.5% IRR.'
      ],
      suggestedQuestions: [
        'What is the payback period per 1.5MW biomass gasification module?',
        'How is bamboo feedstock supply guaranteed during monsoon seasons?',
        'Who are the strategic co-investors in the Series-A round?'
      ]
    }
  }
];

export const getTemplatesByTask = (task: TaskType): TaskTemplate[] => {
  if (task === 'general') return SAMPLE_TASK_TEMPLATES;
  return SAMPLE_TASK_TEMPLATES.filter(t => t.taskType === task);
};
