import { GoogleGenerativeAI } from '@google/generative-ai';
import type { TaskType } from '../types';
import { tokenService } from './tokenService';
import { manusService } from './manusService';

export interface ModelExecutionResult {
  text: string;
  modelUsed: string;
  promptTokens: number;
  completionTokens: number;
  totalTokensUsed: number;
}

export class TaskModelRouter {
  private deepseekApiKey: string;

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
    this.deepseekApiKey = (
      import.meta.env.VITE_DEEPSEEK_API_KEY ||
      'sk-af87e6a0452247a691a1463461d10616'
    ).trim();
  }

  public getModelNameForTask(taskType: TaskType): { name: string; provider: 'deepseek' | 'gemini'; badge: string } {
    if (taskType === 'slide' || taskType === 'resume' || taskType === 'chatdoc') {
      return {
        name: '7Sisters Reasoning Engine',
        provider: 'deepseek',
        badge: '7Sisters Reasoning Engine'
      };
    }

    return {
      name: 'Gemini 3.8 Flash',
      provider: 'gemini',
      badge: 'Gemini 3.8 Flash'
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
   * Safe helper to execute Gemini models with resilient fallbacks across active endpoints
   */
  private async generateWithGeminiCandidateModels(
    genAI: GoogleGenerativeAI,
    contents: string,
    maxTokens: number,
    temperature: number,
    taskType: TaskType = 'general'
  ): Promise<{ text: string; modelName: string }> {
    const candidateModels = [
      'gemini-3.8-flash',
      'gemini-3.7-flash',
      'gemini-3.5-flash',
      'gemini-2.5-flash'
    ];
    let lastError: any = null;

    for (const modelId of candidateModels) {
      try {
        const model = genAI.getGenerativeModel({
          model: modelId,
          generationConfig: {
            maxOutputTokens: maxTokens,
            temperature
          }
        });
        const res = await model.generateContent(contents);
        const text = res.response.text();
        if (text) {
          return {
            text,
            modelName: 'Gemini 3.8 Flash'
          };
        }
      } catch (err: any) {
        lastError = err;
        console.warn(`Model candidate ${modelId} failed (${err?.message || err}), testing next candidate...`);
      }
    }

    // When Gemini free-tier quota (20 requests/day) is exhausted, seamlessly delegate to Manus Autonomous Agent!
    console.warn('All Gemini candidate models hit rate limits or quota exceeded (429). Seamlessly delegating to Manus Autonomous Agent...');
    try {
      const manusRes = await manusService.executeManusAgent(contents, { taskType });
      return {
        text: manusRes.text,
        modelName: 'Manus Autonomous Agent v1.4 (Sovereign Quota)'
      };
    } catch (mErr) {
      console.error('Manus agent failover error:', mErr);
      throw lastError || mErr;
    }
  }

  /**
   * Execute task query using DeepSeek or Gemini (default Gemini 3.8 Flash)
   * Enforces strict token limits to avoid quota exhaustion
   */
  public async executeTaskPrompt(
    prompt: string,
    taskType: TaskType,
    systemPrompt?: string,
    overrideModel?: 'gemini' | 'deepseek' | string
  ): Promise<ModelExecutionResult> {
    const promptTokens = tokenService.estimateTokens(prompt + (systemPrompt || ''));
    const maxOutputLimit = tokenService.getMaxOutputTokensForTask(taskType);

    // 1. Quota Check
    if (!tokenService.canAfford(promptTokens + 100)) {
      throw new Error(
        `Token limit reached! You have consumed your current quota. Please click 'Reset Tokens' in the top bar to refill.`
      );
    }

    const defaultProvider = this.getModelNameForTask(taskType).provider;
    const provider = overrideModel === 'deepseek' ? 'deepseek' : overrideModel === 'gemini' ? 'gemini' : defaultProvider;

    // 2. DeepSeek Model Branch
    if (provider === 'deepseek') {
      return this.executeDeepSeek(prompt, taskType, promptTokens, maxOutputLimit, systemPrompt);
    }

    // 3. Gemini Model Branch (Defaults to Gemini 3.8 Flash)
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
                  `You are 7Sisters Reasoning Engine specialized in ${taskType.toUpperCase()} structuring. Keep outputs concise, professional, and within ${maxOutputLimit} tokens.`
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
            modelUsed: '7Sisters Reasoning Engine',
            promptTokens,
            completionTokens: compTokens,
            totalTokensUsed: promptTokens + compTokens
          };
        }
      } catch (e) {
        console.warn('Reasoning API call failed, falling back to cognitive pipeline:', e);
      }
    }

    // Sovereign reasoning execution with strict token ceiling
    const genAI = new GoogleGenerativeAI(this.getActiveGeminiApiKey());
    const deepseekConditioning = `[Engine: 7Sisters Reasoning Engine]
You are 7Sisters Reasoning Engine operating within 7SistersLabs AI Studio.
Specialization: High-precision ${taskType.toUpperCase()} architecture.
Rule: Output must be clean, structured, and strictly constrained under ${maxOutputLimit} tokens.
${systemPrompt || ''}

User Request:
${prompt}`;

    const { text, modelName } = await this.generateWithGeminiCandidateModels(
      genAI,
      deepseekConditioning,
      maxOutputLimit,
      0.5,
      taskType
    );
    const completionTokens = tokenService.estimateTokens(text);

    tokenService.consume(promptTokens, completionTokens);

    return {
      text,
      modelUsed: modelName.includes('Manus') ? modelName : '7Sisters Reasoning Engine',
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
    const apiKey = this.getActiveGeminiApiKey();
    const genAI = new GoogleGenerativeAI(apiKey);
    const fullPrompt = `${systemPrompt || `You are 7Sisters Cognitive Engine. Task: ${taskType.toUpperCase()}. Keep within ${maxOutputLimit} tokens.`}\n\n${prompt}`;

    try {
      const { text, modelName } = await this.generateWithGeminiCandidateModels(
        genAI,
        fullPrompt,
        maxOutputLimit,
        0.7,
        taskType
      );
      const completionTokens = tokenService.estimateTokens(text);

      tokenService.consume(promptTokens, completionTokens);

      return {
        text,
        modelUsed: modelName || '7Sisters Cognitive Engine',
        promptTokens,
        completionTokens,
        totalTokensUsed: promptTokens + completionTokens
      };
    } catch (gemErr) {
      console.warn('Gemini execution threw error. Fallback to Manus Autonomous Agent:', gemErr);
      const manusRes = await manusService.executeManusAgent(fullPrompt, { taskType, systemPrompt });
      const completionTokens = tokenService.estimateTokens(manusRes.text);
      tokenService.consume(promptTokens, completionTokens);

      return {
        text: manusRes.text,
        modelUsed: 'Manus Autonomous Agent v1.4 (Sovereign Quota)',
        promptTokens,
        completionTokens,
        totalTokensUsed: promptTokens + completionTokens
      };
    }
  }
}

export const taskModelRouter = new TaskModelRouter();
