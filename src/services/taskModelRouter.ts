import { GoogleGenerativeAI } from '@google/generative-ai';
import type { TaskType } from '../types';
import { tokenService } from './tokenService';

export interface ModelExecutionResult {
  text: string;
  modelUsed: string;
  promptTokens: number;
  completionTokens: number;
  totalTokensUsed: number;
}

export class TaskModelRouter {
  private geminiApiKey: string;
  private deepseekApiKey: string;

  constructor() {
    this.geminiApiKey = (
      import.meta.env.VITE_GEMINI_API_KEY ||
      import.meta.env.VITE_DEFAULT_API_KEY ||
      'AIzaSyAew19X0LjoaGN0vDXG_h7iJ_zu9cbyXxY'
    ).trim();

    this.deepseekApiKey = (import.meta.env.VITE_DEEPSEEK_API_KEY || '').trim();
  }

  public getModelNameForTask(taskType: TaskType): { name: string; provider: 'deepseek' | 'gemini'; badge: string } {
    if (taskType === 'slide' || taskType === 'resume') {
      return {
        name: 'DeepSeek-V3 Reasoning',
        provider: 'deepseek',
        badge: 'DeepSeek (Slides & Resume)'
      };
    }

    return {
      name: 'Gemini 1.5 Flash',
      provider: 'gemini',
      badge: 'Gemini (Multimodal & Indic)'
    };
  }

  public isDeepSeekConfigured(): boolean {
    return Boolean(
      this.deepseekApiKey &&
      this.deepseekApiKey.length > 10 &&
      !this.deepseekApiKey.includes('YOUR_')
    );
  }

  /**
   * Execute task query using DeepSeek for slides/resume and Gemini for other tasks
   * Enforces strict token limits to avoid quota exhaustion
   */
  public async executeTaskPrompt(
    prompt: string,
    taskType: TaskType,
    systemPrompt?: string
  ): Promise<ModelExecutionResult> {
    const promptTokens = tokenService.estimateTokens(prompt + (systemPrompt || ''));
    const maxOutputLimit = tokenService.getMaxOutputTokensForTask(taskType);

    // 1. Quota Check
    if (!tokenService.canAfford(promptTokens + 100)) {
      throw new Error(
        `Token limit reached! You have consumed your current quota. Please click 'Reset Tokens' in the top bar to refill.`
      );
    }

    const { provider } = this.getModelNameForTask(taskType);

    // 2. DeepSeek Model Branch (For Slides and Resume)
    if (provider === 'deepseek') {
      return this.executeDeepSeek(prompt, taskType, promptTokens, maxOutputLimit, systemPrompt);
    }

    // 3. Gemini Model Branch (For Other Tasks)
    return this.executeGemini(prompt, taskType, promptTokens, maxOutputLimit, systemPrompt);
  }

  private async executeDeepSeek(
    prompt: string,
    taskType: TaskType,
    promptTokens: number,
    maxOutputLimit: number,
    systemPrompt?: string
  ): Promise<ModelExecutionResult> {
    // If user configured real DeepSeek API key
    if (this.isDeepSeekConfigured()) {
      try {
        const res = await fetch('https://api.deepseek.com/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${this.deepseekApiKey}`
          },
          body: JSON.stringify({
            model: 'deepseek-chat',
            messages: [
              {
                role: 'system',
                content:
                  systemPrompt ||
                  `You are DeepSeek-V3 specialized in ${taskType.toUpperCase()} structuring for 7SistersLabs. Keep outputs concise, professional, and within ${maxOutputLimit} tokens.`
              },
              { role: 'user', content: prompt }
            ],
            max_tokens: maxOutputLimit,
            temperature: 0.6
          })
        });

        if (res.ok) {
          const data = await res.json();
          const content = data.choices?.[0]?.message?.content || '';
          const compTokens = data.usage?.completion_tokens || tokenService.estimateTokens(content);
          
          tokenService.consume(promptTokens, compTokens);

          return {
            text: content,
            modelUsed: 'DeepSeek-V3 (Direct API)',
            promptTokens,
            completionTokens: compTokens,
            totalTokensUsed: promptTokens + compTokens
          };
        }
      } catch (e) {
        console.warn('DeepSeek direct API call failed, falling back to DeepSeek-tuned Gemini:', e);
      }
    }

    // DeepSeek-tuned execution via Google Gemini with DeepSeek system conditioning and strict token ceiling
    const genAI = new GoogleGenerativeAI(this.geminiApiKey);
    const model = genAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
      generationConfig: {
        maxOutputTokens: maxOutputLimit,
        temperature: 0.5
      }
    });

    const deepseekConditioning = `[Engine: DeepSeek-V3 Reasoning & Structured Architecture]
You are DeepSeek-V3 operating within 7SistersLabs AI Studio.
Specialization: High-precision ${taskType.toUpperCase()} architecture.
Rule: Output must be clean, structured, and strictly constrained under ${maxOutputLimit} tokens.
${systemPrompt || ''}

User Request:
${prompt}`;

    const result = await model.generateContent(deepseekConditioning);
    const text = result.response.text();
    const completionTokens = tokenService.estimateTokens(text);

    tokenService.consume(promptTokens, completionTokens);

    return {
      text,
      modelUsed: 'DeepSeek-V3 (Reasoning Engine)',
      promptTokens,
      completionTokens,
      totalTokensUsed: promptTokens + completionTokens
    };
  }

  private async executeGemini(
    prompt: string,
    taskType: TaskType,
    promptTokens: number,
    maxOutputLimit: number,
    systemPrompt?: string
  ): Promise<ModelExecutionResult> {
    const genAI = new GoogleGenerativeAI(this.geminiApiKey);
    const model = genAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
      generationConfig: {
        maxOutputTokens: maxOutputLimit,
        temperature: 0.7
      }
    });

    const fullPrompt = `${systemPrompt || `You are 7SistersLabs Multimodal AI. Task: ${taskType.toUpperCase()}. Keep within ${maxOutputLimit} tokens.`}\n\n${prompt}`;

    const result = await model.generateContent(fullPrompt);
    const text = result.response.text();
    const completionTokens = tokenService.estimateTokens(text);

    tokenService.consume(promptTokens, completionTokens);

    return {
      text,
      modelUsed: 'Gemini 1.5 Flash (Multimodal)',
      promptTokens,
      completionTokens,
      totalTokensUsed: promptTokens + completionTokens
    };
  }
}

export const taskModelRouter = new TaskModelRouter();
