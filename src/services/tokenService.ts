import type { TaskType } from '../types';
import { manusService } from './manusService';

export interface TokenQuota {
  usedTokens: number;
  totalLimit: number;
  remainingTokens: number;
  percentageUsed: number;
  isExhausted: boolean;
  lastReset: string;
}

const STORAGE_KEY = '7sisters_token_quota_v1';
const DEFAULT_LIMIT = 25000; // 25,000 free token allowance refreshed daily

type QuotaListener = (quota: TokenQuota) => void;

class TokenService {
  private quota: TokenQuota;
  private listeners: QuotaListener[] = [];

  constructor() {
    this.quota = this.loadQuota();
  }

  private loadQuota(): TokenQuota {
    try {
      if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          // Check if 24 hours have passed since last reset
          const lastResetTime = new Date(parsed.lastReset || Date.now()).getTime();
          const now = Date.now();
          if (now - lastResetTime > 24 * 60 * 60 * 1000) {
            return this.getDefaultQuota();
          }
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Could not load token quota:', e);
    }
    return this.getDefaultQuota();
  }

  private getDefaultQuota(): TokenQuota {
    const quota: TokenQuota = {
      usedTokens: 0,
      totalLimit: DEFAULT_LIMIT,
      remainingTokens: DEFAULT_LIMIT,
      percentageUsed: 0,
      isExhausted: false,
      lastReset: new Date().toISOString()
    };
    this.saveQuota(quota);
    return quota;
  }

  private saveQuota(quota: TokenQuota) {
    this.quota = quota;
    try {
      if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(quota));
      }
    } catch (e) {
      console.warn('Could not save token quota:', e);
    }
    this.notify();
  }

  public subscribe(listener: QuotaListener): () => void {
    this.listeners.push(listener);
    listener(this.quota);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach(l => l(this.quota));
  }

  public getQuota(): TokenQuota {
    this.checkDailyRefresh();
    return this.quota;
  }

  /**
   * Automatically refreshes daily allowance if 24 hours have passed
   */
  public checkDailyRefresh(): boolean {
    try {
      const lastResetTime = new Date(this.quota.lastReset || Date.now()).getTime();
      const now = Date.now();
      if (now - lastResetTime >= 24 * 60 * 60 * 1000) {
        this.resetQuota();
        return true;
      }
    } catch {
      // ignore
    }
    return false;
  }

  /**
   * Human-readable time remaining until next free daily token refill
   */
  public getTimeUntilDailyRefresh(): string {
    try {
      const lastResetTime = new Date(this.quota.lastReset || Date.now()).getTime();
      const nextReset = lastResetTime + 24 * 60 * 60 * 1000;
      const diffMs = Math.max(0, nextReset - Date.now());
      const hours = Math.floor(diffMs / (1000 * 60 * 60));
      const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
      return `${hours}h ${mins}m`;
    } catch {
      return '24h';
    }
  }

  /**
   * Approximate tokens: 1 token ~= 4 characters in English, slightly more in Indic scripts
   */
  public estimateTokens(text: string): number {
    if (!text) return 0;
    return Math.ceil(text.length / 3.6);
  }

  /**
   * Max token limits per task to protect from runaway costs
   */
  public getMaxOutputTokensForTask(taskType: TaskType): number {
    switch (taskType) {
      case 'slide':
        return 1600; // DeepSeek presentation outline
      case 'resume':
        return 1800; // DeepSeek full CV structure
      case 'chatdoc':
        return 2000; // DeepSeek document extraction & QA (max 5MB file parsing)
      case 'song':
        return 1000;
      case 'carousel':
        return 1600;
      case 'poster':
        return 800;
      case 'image':
        return 600;
      default:
        return 1200;
    }
  }

  /**
   * Checks if user has enough tokens, automatically factoring in Manus Agent pool
   */
  public canAfford(estimatedTokens: number): boolean {
    this.checkDailyRefresh();
    if (this.quota.remainingTokens >= estimatedTokens) {
      return true;
    }
    // Check if Manus session is connected with remaining daily tokens
    if (manusService.isConnected() && manusService.getRemainingTokens() >= estimatedTokens) {
      return true;
    }
    return false;
  }

  /**
   * Determines whether the next query should be fulfilled by standard models or Manus Agent
   */
  public getExecutionRoute(estimatedTokens: number): 'standard' | 'manus' | 'exhausted' {
    this.checkDailyRefresh();
    if (this.quota.remainingTokens >= estimatedTokens) {
      return 'standard';
    }
    if (manusService.isConnected() && manusService.getRemainingTokens() >= estimatedTokens) {
      return 'manus';
    }
    return 'exhausted';
  }

  public isManusConnected(): boolean {
    return manusService.isConnected();
  }

  public getManusRemainingTokens(): number {
    return manusService.getRemainingTokens();
  }

  public consume(promptTokens: number, completionTokens: number): { success: boolean; exhausted: boolean } {
    const totalConsumed = promptTokens + completionTokens;
    const newUsed = this.quota.usedTokens + totalConsumed;
    const remaining = Math.max(0, this.quota.totalLimit - newUsed);
    const isExhausted = remaining <= 0;

    const updated: TokenQuota = {
      ...this.quota,
      usedTokens: newUsed,
      remainingTokens: remaining,
      percentageUsed: Math.min(100, Math.round((newUsed / this.quota.totalLimit) * 100)),
      isExhausted
    };

    this.saveQuota(updated);
    return { success: !isExhausted, exhausted: isExhausted };
  }

  public resetQuota(customLimit?: number): TokenQuota {
    const limit = customLimit || DEFAULT_LIMIT;
    const reset: TokenQuota = {
      usedTokens: 0,
      totalLimit: limit,
      remainingTokens: limit,
      percentageUsed: 0,
      isExhausted: false,
      lastReset: new Date().toISOString()
    };
    this.saveQuota(reset);
    return reset;
  }
}

export const tokenService = new TokenService();

