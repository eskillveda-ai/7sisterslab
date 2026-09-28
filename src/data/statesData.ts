export interface StateData {
  id: string;
  name: string;
  capital: string;
  languages: string[];
  agentCount: number;
  readiness: string;
  color: string;
  highlightText: string;
  cx: number;
  cy: number;
  pathD: string;
}

export const STATES: StateData[] = [
  {
    id: 'arunachal',
    name: 'Arunachal Pradesh',
    capital: 'Itanagar',
    languages: ['Nyishi', 'Adi', 'Apatani', 'Monpa', 'Assamese'],
    agentCount: 14,
    readiness: '88% ASR / Beta LLM',
    color: '#1E6B52',
    highlightText: 'Himalayan oral histories & bio-diversity agent grounding.',
    cx: 340,
    cy: 70,
    pathD: 'M 220 30 C 260 20, 350 15, 420 50 C 450 70, 440 100, 400 120 C 370 135, 300 110, 260 100 C 240 85, 210 50, 220 30 Z',
  },
  {
    id: 'assam',
    name: 'Assam',
    capital: 'Dispur / Guwahati',
    languages: ['Assamese (অসমীয়া)', 'Bodo (बर\')'],
    agentCount: 38,
    readiness: 'Production Ready (92.1%)',
    color: '#063B45',
    highlightText: 'Brahmaputra valley language engine, tea sector advisory & legal tech.',
    cx: 230,
    cy: 140,
    pathD: 'M 140 120 C 180 110, 250 105, 330 130 C 360 145, 350 165, 300 170 C 240 175, 170 160, 130 140 C 120 130, 130 120, 140 120 Z',
  },
  {
    id: 'meghalaya',
    name: 'Meghalaya',
    capital: 'Shillong',
    languages: ['Khasi', 'Garo', 'Jaintia'],
    agentCount: 19,
    readiness: 'Production (85.8%)',
    color: '#087E8B',
    highlightText: 'Cloud abode language models: Khasi maternal health & Garo eco-tourism.',
    cx: 170,
    cy: 185,
    pathD: 'M 120 160 C 160 155, 210 160, 230 180 C 220 200, 170 205, 130 195 C 110 185, 110 170, 120 160 Z',
  },
  {
    id: 'nagaland',
    name: 'Nagaland',
    capital: 'Kohima',
    languages: ['Nagamese', 'Tenydie', 'Ao', 'Sumi'],
    agentCount: 16,
    readiness: 'Production (81.2%)',
    color: '#E06D12',
    highlightText: 'Hornbill cultural heritage & Nagamese lingua franca synthesis.',
    cx: 370,
    cy: 170,
    pathD: 'M 330 135 C 370 130, 400 150, 410 180 C 380 200, 350 180, 330 160 Z',
  },
  {
    id: 'manipur',
    name: 'Manipur',
    capital: 'Imphal',
    languages: ['Manipuri / Meitei (ꯃꯩꯇꯩꯂꯣꯟ)'],
    agentCount: 22,
    readiness: 'Production (89.2%)',
    color: '#9C27B0',
    highlightText: 'Dual script Meitei Mayek LLM, agricultural precision & Loktak research.',
    cx: 350,
    cy: 230,
    pathD: 'M 340 190 C 380 190, 390 220, 370 260 C 340 270, 330 230, 340 190 Z',
  },
  {
    id: 'mizoram',
    name: 'Mizoram',
    capital: 'Aizawl',
    languages: ['Mizo Ṭawng'],
    agentCount: 18,
    readiness: 'Production (90.4%)',
    color: '#2E7D4F',
    highlightText: 'High-literacy Mizo vocal storytelling & Chapchar Kut tour guides.',
    cx: 310,
    cy: 290,
    pathD: 'M 300 250 C 340 250, 330 310, 300 340 C 280 320, 280 280, 300 250 Z',
  },
  {
    id: 'tripura',
    name: 'Tripura',
    capital: 'Agartala',
    languages: ['Kokborok (ककबरक)', 'Bengali'],
    agentCount: 15,
    readiness: 'Production (83.6%)',
    color: '#D81B60',
    highlightText: 'Kokborok educational tutors & Tripura Royal heritage indexing.',
    cx: 240,
    cy: 275,
    pathD: 'M 210 240 C 250 240, 260 270, 240 300 C 220 290, 200 260, 210 240 Z',
  },
];
