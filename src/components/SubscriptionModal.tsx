import React, { useState } from 'react';
import { Sparkles, Check, Zap, Cpu, Key } from 'lucide-react';
import type { LLMModelSpec } from '../services/llmService';
import { AVAILABLE_MODELS, getGeminiApiKey, setGeminiApiKey } from '../services/llmService';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';

interface SubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetModel?: LLMModelSpec | null;
  onSelectPlan?: (planId: string) => void;
}

export const SubscriptionModal: React.FC<SubscriptionModalProps> = ({
  isOpen,
  onClose,
  targetModel,
  onSelectPlan
}) => {
  const [apiKeyInput, setApiKeyInput] = useState<string>(() => getGeminiApiKey());
  const [keySavedMessage, setKeySavedMessage] = useState<boolean>(false);

  const currentKey = getGeminiApiKey();
  const hasKey = currentKey.length > 10;

  const freeModels = AVAILABLE_MODELS.filter(m => m.isFree);
  const proModels = AVAILABLE_MODELS.filter(m => m.requiresSubscription);

  const handleSaveApiKey = () => {
    setGeminiApiKey(apiKeyInput);
    setKeySavedMessage(true);
    setTimeout(() => setKeySavedMessage(false), 3000);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={targetModel ? `Unlock ${targetModel.name} & Premium Models` : 'Upgrade Your Agent Intelligence'}
      description={
        targetModel
          ? `${targetModel.name} requires a Pro tier subscription. Upgrade to seamlessly switch between Google Gemini Pro, OpenAI GPT-4o, and Anthropic Claude 3.5 Sonnet across all agents.`
          : 'Switch between Google Gemini, OpenAI, and Anthropic Claude models for maximum regional intelligence and reasoning capability.'
      }
      maxWidth="xl"
    >
      <div className="space-y-6 pt-2">
        {/* Active LLM Model Provider Overview */}
        <div className="bg-(--bg-elevated) p-4 rounded-2xl border border-(--border-default) flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-(--primary) text-white flex items-center justify-center font-bold shrink-0">
              <Cpu size={20} />
            </div>
            <div>
              <p className="text-xs font-semibold text-(--text-secondary)">Default Active Engine</p>
              <p className="text-sm font-bold text-(--text-primary)">Google Gemini 3.6 Flash (Free Tier)</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-(--text-secondary)">
            <span className="w-2 h-2 rounded-full bg-(--success) animate-pulse" />
            <span>All 7S Agents configured & ready</span>
          </div>
        </div>

        {/* Live API Key Manager */}
        <div className="bg-(--warning-muted) border border-(--warning)/30 p-4 rounded-2xl space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-(--text-primary)">
              <Key size={16} className="text-(--warning) shrink-0" />
              <span>Live Gemini API Key Configuration</span>
            </div>
            <span className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold inline-flex items-center gap-1 ${
              hasKey ? 'bg-(--success-light) text-(--success)' : 'bg-(--warning-muted) text-(--warning) border border-(--warning)/30'
            }`}>
              {hasKey ? (
                <>
                  <Check size={11} className="shrink-0" />
                  <span>Live Key Active</span>
                </>
              ) : (
                'Key Optional (Local Fallback)'
              )}
            </span>
          </div>

          <p className="text-(--text-secondary) leading-relaxed text-[11px]">
            You can enter your own Google Gemini API key to run queries directly from your browser.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <input
              type="password"
              value={apiKeyInput}
              onChange={(e) => setApiKeyInput(e.target.value)}
              placeholder="Paste Google Gemini API Key (AIzaSy...)"
              className="flex-1 px-3.5 py-2 rounded-xl bg-(--bg-surface) border border-(--border-default) text-xs text-(--text-primary) font-mono outline-none focus:border-(--border-focus) shadow-xs"
            />
            <Button
              variant="primary"
              size="sm"
              onClick={handleSaveApiKey}
              className="shrink-0 font-bold"
            >
              <Check size={14} />
              <span>{keySavedMessage ? 'Saved!' : 'Save Key'}</span>
            </Button>
          </div>
        </div>

        {/* Pricing Tier Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
          
          {/* 1. Free Tier */}
          <div className="border border-(--border-default) rounded-2xl p-5 bg-(--bg-surface) flex flex-col justify-between hover:border-(--secondary)/40 transition-all shadow-xs">
            <div>
              <div className="flex justify-between items-center mb-3">
                <h4 className="font-bold text-base text-(--text-primary)">Free Standard</h4>
                <span className="text-[10px] font-bold text-(--text-secondary) bg-(--bg-elevated) px-2.5 py-0.5 rounded-full">Current</span>
              </div>
              
              <div className="mb-3">
                <span className="text-3xl font-extrabold text-(--text-primary)">$0</span>
                <span className="text-xs text-(--text-muted) ml-1">/ forever</span>
              </div>

              <p className="text-xs text-(--text-secondary) mb-4 leading-relaxed">
                Explore sovereign AI agents, Indic translation, and regional tasks.
              </p>

              <div className="space-y-2.5 text-xs text-(--text-primary) mb-5">
                <div className="font-semibold text-(--text-primary) border-b border-(--border-subtle) pb-1">Included:</div>
                {freeModels.map(m => (
                  <div key={m.id} className="flex items-center gap-2">
                    <Check size={14} className="text-(--success) shrink-0" />
                    <span className={m.id === 'gemini-3.6-flash' ? 'font-bold text-(--text-primary)' : 'text-(--text-secondary)'}>
                      {m.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={onClose}
              className="w-full justify-center"
            >
              Keep Free Plan
            </Button>
          </div>

          {/* 2. Pro Tier (Recommended) */}
          <div className="border-2 border-(--secondary) rounded-2xl p-5 bg-(--secondary-muted)/30 flex flex-col justify-between shadow-md relative">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-(--secondary) text-white text-[10px] font-extrabold uppercase px-3 py-0.5 rounded-full tracking-wider flex items-center gap-1 shadow-xs">
              <Zap size={11} /> Most Popular
            </div>

            <div>
              <div className="flex justify-between items-center mb-3 mt-1">
                <h4 className="font-extrabold text-base text-(--text-primary)">Pro Developer</h4>
                <span className="text-[10px] font-bold text-(--secondary) bg-(--secondary-muted) px-2 py-0.5 rounded-full">Recommended</span>
              </div>
              
              <div className="mb-3">
                <span className="text-3xl font-extrabold text-(--text-primary)">$15</span>
                <span className="text-xs text-(--text-muted) ml-1">/ month</span>
              </div>

              <p className="text-xs text-(--text-secondary) mb-4 leading-relaxed">
                For researchers & creators building advanced multi-lingual solutions.
              </p>

              <div className="space-y-2.5 text-xs text-(--text-primary) mb-5">
                <div className="font-semibold text-(--text-primary) border-b border-(--secondary)/20 pb-1">Unlocks Premium LLMs:</div>
                {proModels.map(m => (
                  <div key={m.id} className="flex items-center gap-2">
                    <Sparkles size={14} className="text-(--secondary) shrink-0" />
                    <span className={targetModel?.id === m.id ? 'font-bold text-(--secondary) underline' : 'text-(--text-secondary)'}>
                      {m.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                if (onSelectPlan) onSelectPlan('pro');
                onClose();
              }}
              className="w-full justify-center font-bold shadow-md"
            >
              <Zap size={14} />
              <span>Upgrade to Pro ($15/mo)</span>
            </Button>
          </div>

          {/* 3. Enterprise Tier */}
          <div className="border border-(--border-default) rounded-2xl p-5 bg-(--bg-surface) flex flex-col justify-between hover:border-(--secondary)/40 transition-all shadow-xs">
            <div>
              <div className="flex justify-between items-center mb-3">
                <h4 className="font-bold text-base text-(--text-primary)">Enterprise</h4>
                <span className="text-[10px] font-bold text-(--text-secondary) bg-(--bg-elevated) px-2.5 py-0.5 rounded-full">Custom</span>
              </div>
              
              <div className="mb-3">
                <span className="text-3xl font-extrabold text-(--text-primary)">Custom</span>
              </div>

              <p className="text-xs text-(--text-secondary) mb-4 leading-relaxed">
                Dedicated fine-tuned sovereign models with on-premise deployment.
              </p>

              <div className="space-y-2.5 text-xs text-(--text-primary) mb-5">
                <div className="font-semibold text-(--text-primary) border-b border-(--border-subtle) pb-1">Enterprise Benefits:</div>
                <div className="flex items-center gap-2 text-(--text-secondary)">
                  <Check size={14} className="text-(--success) shrink-0" />
                  <span>Sovereign NE Dialect fine-tuning</span>
                </div>
                <div className="flex items-center gap-2 text-(--text-secondary)">
                  <Check size={14} className="text-(--success) shrink-0" />
                  <span>Dedicated GPU throughput</span>
                </div>
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                if (onSelectPlan) onSelectPlan('enterprise');
                onClose();
              }}
              className="w-full justify-center"
            >
              Contact Enterprise
            </Button>
          </div>

        </div>
      </div>
    </Modal>
  );
};
