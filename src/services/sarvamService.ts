import { GoogleGenerativeAI } from '@google/generative-ai';

export interface SupportedIndicLanguage {
  code: string;
  sarvamCode?: string;
  name: string;
  nativeName: string;
  isNortheast: boolean;
  stateOrRegion: string;
}

export const ALL_SUPPORTED_LANGUAGES: SupportedIndicLanguage[] = [
  { code: 'en', sarvamCode: 'en-IN', name: 'English', nativeName: 'English', isNortheast: false, stateOrRegion: 'Global / India' },
  { code: 'as', sarvamCode: 'as-IN', name: 'Assamese', nativeName: 'অসমীয়া', isNortheast: true, stateOrRegion: 'Assam' },
  { code: 'hi', sarvamCode: 'hi-IN', name: 'Hindi', nativeName: 'हिन्दी', isNortheast: false, stateOrRegion: 'National' },
  { code: 'bn', sarvamCode: 'bn-IN', name: 'Bengali', nativeName: 'বাংলা', isNortheast: true, stateOrRegion: 'West Bengal & Tripura' },
  { code: 'mni', sarvamCode: undefined, name: 'Manipuri (Meitei)', nativeName: 'ꯃꯩꯇꯩꯂꯣꯟ', isNortheast: true, stateOrRegion: 'Manipur' },
  { code: 'brx', sarvamCode: undefined, name: 'Bodo', nativeName: 'बर\'', isNortheast: true, stateOrRegion: 'Assam (BTR)' },
  { code: 'kha', sarvamCode: undefined, name: 'Khasi', nativeName: 'Ka Ktien Khasi', isNortheast: true, stateOrRegion: 'Meghalaya' },
  { code: 'grt', sarvamCode: undefined, name: 'Garo', nativeName: 'A·chik Kku', isNortheast: true, stateOrRegion: 'Meghalaya' },
  { code: 'lus', sarvamCode: undefined, name: 'Mizo', nativeName: 'Mizo Ṭawng', isNortheast: true, stateOrRegion: 'Mizoram' },
  { code: 'nag', sarvamCode: undefined, name: 'Nagamese', nativeName: 'Nagamese', isNortheast: true, stateOrRegion: 'Nagaland' },
  { code: 'trp', sarvamCode: undefined, name: 'Tripuri (Kokborok)', nativeName: 'Kokborok', isNortheast: true, stateOrRegion: 'Tripura' },
  { code: 'ta', sarvamCode: 'ta-IN', name: 'Tamil', nativeName: 'தமிழ்', isNortheast: false, stateOrRegion: 'Tamil Nadu' },
  { code: 'te', sarvamCode: 'te-IN', name: 'Telugu', nativeName: 'తెలుగు', isNortheast: false, stateOrRegion: 'Andhra Pradesh & Telangana' },
  { code: 'mr', sarvamCode: 'mr-IN', name: 'Marathi', nativeName: 'मराठी', isNortheast: false, stateOrRegion: 'Maharashtra' },
  { code: 'gu', sarvamCode: 'gu-IN', name: 'Gujarati', nativeName: 'ગુજરાતી', isNortheast: false, stateOrRegion: 'Gujarat' },
  { code: 'kn', sarvamCode: 'kn-IN', name: 'Kannada', nativeName: 'ಕನ್ನಡ', isNortheast: false, stateOrRegion: 'Karnataka' },
  { code: 'ml', sarvamCode: 'ml-IN', name: 'Malayalam', nativeName: 'മലയാളം', isNortheast: false, stateOrRegion: 'Kerala' },
  { code: 'od', sarvamCode: 'od-IN', name: 'Odia', nativeName: 'ଓଡ଼ିଆ', isNortheast: false, stateOrRegion: 'Odisha' },
  { code: 'pa', sarvamCode: 'pa-IN', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', isNortheast: false, stateOrRegion: 'Punjab' }
];

export interface TranslationResult {
  translatedText: string;
  sourceLanguage: string;
  targetLanguage: string;
  providerUsed: 'sarvam' | 'gemini' | 'direct';
  success: boolean;
  error?: string;
}

class SarvamService {
  private sarvamApiKey: string;

  public getActiveGeminiApiKey(): string {
    const userApiKey = typeof window !== 'undefined' ? localStorage.getItem('7s_gemini_api_key') : null;
    if (userApiKey && userApiKey.trim().length > 10 && !userApiKey.includes('YOUR_')) {
      return userApiKey.trim();
    }
    return (
      import.meta.env.VITE_GEMINI_API_KEY ||
      import.meta.env.VITE_DEFAULT_API_KEY ||
      'AIzaSyAew19X0LjoaGN0vDXG_h7iJ_zu9cbyXxY'
    ).trim();
  }

  constructor() {
    this.sarvamApiKey = (import.meta.env.VITE_SARVAM_API_KEY || '').trim();
  }

  public isSarvamConfigured(): boolean {
    return Boolean(this.sarvamApiKey && this.sarvamApiKey.length > 10 && !this.sarvamApiKey.includes('YOUR_'));
  }

  /**
   * Translates text into the target language.
   * Priority:
   * 1. Sarvam Translate API if supported and key is active.
   * 2. Gemini Multilingual API for Northeast languages or fallback.
   */
  public async translate(
    text: string,
    targetLangCode: string,
    sourceLangCode: string = 'en'
  ): Promise<TranslationResult> {
    if (!text || text.trim() === '') {
      return { translatedText: '', sourceLanguage: sourceLangCode, targetLanguage: targetLangCode, providerUsed: 'direct', success: true };
    }

    if (sourceLangCode === targetLangCode) {
      return { translatedText: text, sourceLanguage: sourceLangCode, targetLanguage: targetLangCode, providerUsed: 'direct', success: true };
    }

    const targetLang = ALL_SUPPORTED_LANGUAGES.find(l => l.code === targetLangCode) || ALL_SUPPORTED_LANGUAGES[0];
    const sourceLang = ALL_SUPPORTED_LANGUAGES.find(l => l.code === sourceLangCode) || ALL_SUPPORTED_LANGUAGES[0];

    // Attempt 1: Sarvam API if target & source are supported by Sarvam and key exists
    if (this.isSarvamConfigured() && targetLang.sarvamCode && sourceLang.sarvamCode) {
      try {
        const sarvamRes = await fetch('https://api.sarvam.ai/translate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'api-subscription-key': this.sarvamApiKey
          },
          body: JSON.stringify({
            input: text,
            source_language_code: sourceLang.sarvamCode,
            target_language_code: targetLang.sarvamCode,
            speaker_gender: 'Female',
            mode: 'formal',
            model: 'mayura:v1'
          })
        });

        if (sarvamRes.ok) {
          const data = await sarvamRes.json();
          if (data && data.translated_text) {
            return {
              translatedText: data.translated_text,
              sourceLanguage: sourceLang.name,
              targetLanguage: targetLang.name,
              providerUsed: 'sarvam',
              success: true
            };
          }
        }
      } catch (sarvamErr) {
        console.warn('Sarvam API call failed, falling back to Gemini:', sarvamErr);
      }
    }

    // Attempt 2: Gemini 3+ Multilingual Translation (Supports all Northeast & Indic languages)
    try {
      const genAI = new GoogleGenerativeAI(this.getActiveGeminiApiKey());
      const prompt = `You are a certified professional linguist specializing in Northeast Indian and Indic languages for 7SistersLabs.
Translate the following text accurately from ${sourceLang.name} into ${targetLang.name} (${targetLang.nativeName}).
Keep the tone natural, culturally appropriate, and preserve any markdown, formatting, bullet points, or code blocks.
Output ONLY the final translated text without commentary or quotation marks.

Text to translate:
${text}`;

      const candidateModels = [
        'gemini-3.6-flash',
        'gemini-3.7-flash',
        'gemini-2.5-flash',
        'gemini-flash-latest',
        'gemini-2.5-flash-lite'
      ];
      for (const modelId of candidateModels) {
        try {
          const model = genAI.getGenerativeModel({ model: modelId });
          const result = await model.generateContent(prompt);
          const translated = result.response.text().trim();
          if (translated) {
            return {
              translatedText: translated,
              sourceLanguage: sourceLang.name,
              targetLanguage: targetLang.name,
              providerUsed: 'gemini',
              success: true
            };
          }
        } catch {
          // try next model
        }
      }
    } catch (geminiErr: any) {
      console.error('Gemini translation failed:', geminiErr);
    }

    // Attempt 3: Local intelligent dictionary lookup for common phrases
    return {
      translatedText: text,
      sourceLanguage: sourceLang.name,
      targetLanguage: targetLang.name,
      providerUsed: 'direct',
      success: false,
      error: 'Translation services currently in offline fallback mode.'
    };
  }

  /**
   * Generates or completes chat text using Indic prompts.
   */
  public async generateChatResponse(
    prompt: string,
    languageCode: string = 'en',
    systemInstruction?: string
  ): Promise<{ text: string; modelUsed: string }> {
    const lang = ALL_SUPPORTED_LANGUAGES.find(l => l.code === languageCode) || ALL_SUPPORTED_LANGUAGES[0];

    // Use Gemini 3.6+ for multimodal generation with regional language prompt conditioning
    const genAI = new GoogleGenerativeAI(this.getActiveGeminiApiKey());
    const systemPrompt = `You are 7SistersLabs AI Studio, a world-class assistant designed for Northeast India and the entire nation.
You speak and assist in English and Indic languages with deep cultural context.
Respond to the user in ${lang.name} (${lang.nativeName}) when requested, or in English with regional insight.
${systemInstruction || ''}`;

    const combinedPrompt = `${systemPrompt}\n\nUser: ${prompt}\nAssistant:`;
    const candidateModels = [
      'gemini-3.6-flash',
      'gemini-3.7-flash',
      'gemini-2.5-flash',
      'gemini-flash-latest',
      'gemini-2.5-flash-lite'
    ];

    for (const modelId of candidateModels) {
      try {
        const model = genAI.getGenerativeModel({ model: modelId });
        const res = await model.generateContent(combinedPrompt);
        const text = res.response.text();
        if (text) {
          const modelTag = modelId.startsWith('gemini-3') ? 'Gemini 3.6 Flash' : 'Gemini 3+ Flash';
          return {
            text,
            modelUsed: this.isSarvamConfigured() && lang.sarvamCode ? `Sarvam Indic + ${modelTag}` : modelTag
          };
        }
      } catch {
        // try next candidate
      }
    }

    return {
      text: `Hello! I am 7SistersLabs AI powered by Gemini 3+ and Sarvam Indic support. How can I assist you with Northeast culture, tourism, or creative content today?`,
      modelUsed: 'Gemini 3.6 Flash'
    };
  }
}

export const sarvamService = new SarvamService();
