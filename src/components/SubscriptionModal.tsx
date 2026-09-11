import React, { useState } from 'react';
import { Sparkles, Check, Lock, Zap, Shield, X, Cpu, Key } from 'lucide-react';
import type { LLMModelSpec } from '../services/llmService';
import { AVAILABLE_MODELS, getGeminiApiKey, setGeminiApiKey } from '../services/llmService';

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

  if (!isOpen) return null;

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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#063B45]/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-[#063B45]/10 overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Modal Top Banner */}
        <div className="bg-gradient-to-r from-[#063B45] via-[#087E8B] to-[#063B45] text-white p-6 sm:p-8 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 sm:top-6 sm:right-6 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all"
            aria-label="Close"
          >
            <X size={20} />
          </button>

          <div className="flex items-center gap-3 mb-2">
            <span className="px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles size={14} className="text-amber-300" />
              7S Membership & LLM Plans
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {targetModel ? `Unlock ${targetModel.name} & Premium Models` : 'Upgrade Your Agent Intelligence'}
          </h2>
          <p className="mt-2 text-sm sm:text-base text-teal-100 max-w-2xl">
            {targetModel
              ? `${targetModel.name} requires a Pro tier subscription. Upgrade to seamlessly switch between Google Gemini Pro, OpenAI GPT-4o, and Anthropic Claude 3.5 Sonnet across all agents.`
              : 'Switch between Google Gemini, OpenAI, and Anthropic Claude models for maximum regional intelligence and reasoning capability.'}
          </p>
        </div>

        {/* Modal Scrollable Body - Plans Grid */}
        <div className="p-6 sm:p-8 overflow-y-auto space-y-8 flex-1">
          
          {/* Active LLM Model Provider Overview */}
          <div className="bg-[#F0F4F8] p-4 rounded-2xl border border-[#063B45]/10 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#063B45] text-white flex items-center justify-center font-bold">
                <Cpu size={20} />
              </div>
              <div>
                <p className="text-xs font-semibold text-[#526B74]">Default Active Engine</p>
                <p className="text-sm font-bold text-[#063B45]">Google Gemini 3.6 Flash (Free Tier)</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs text-[#526B74]">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>All 7S Agents configured & ready</span>
            </div>
          </div>

          {/* Vercel & Browser Live API Key Manager */}
          <div className="bg-gradient-to-r from-amber-500/10 via-amber-400/5 to-amber-500/10 border border-amber-500/30 p-5 rounded-2xl space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-extrabold text-[#063B45]">
                <Key size={16} className="text-amber-600" />
                <span>Live Gemini API Key Configuration (Vercel & Browser)</span>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold ${
                hasKey ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-900'
              }`}>
                {hasKey ? '✓ Live Key Active' : 'Key Required for Vercel'}
              </span>
            </div>

            <p className="text-[#526B74] leading-relaxed">
              On Vercel, static <code>.env</code> files are excluded from Git for security. To enable live Google Gemini 3.6 Flash responses on your Vercel URL, either add <code>VITE_GEMINI_API_KEY</code> under <strong>Vercel Dashboard ➔ Settings ➔ Environment Variables</strong>, or paste your key below (saved to browser storage).
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <input
                type="password"
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                placeholder="Paste Google Gemini API Key (AIzaSy...)"
                className="flex-1 px-3.5 py-2 rounded-xl bg-white border border-amber-300 text-xs text-[#063B45] font-mono outline-none focus:border-[#087E8B] shadow-sm"
              />
              <button
                onClick={handleSaveApiKey}
                className="px-4 py-2 rounded-xl bg-[#063B45] text-white font-bold hover:bg-[#087E8B] transition-all text-xs flex items-center justify-center gap-1.5 shadow-sm"
              >
                <Check size={14} />
                <span>{keySavedMessage ? 'Saved!' : 'Save Key'}</span>
              </button>
            </div>
          </div>

          {/* Pricing Tier Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            
            {/* 1. Free Tier */}
            <div className="border border-[#E1E9EC] rounded-2xl p-6 bg-white flex flex-col justify-between hover:border-[#087E8B]/40 transition-all">
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-bold text-lg text-[#063B45]">Free Standard</h3>
                  <span className="text-xs font-bold text-[#526B74] bg-[#F0F4F8] px-2.5 py-1 rounded-full">Current Plan</span>
                </div>
                
                <div className="mb-4">
                  <span className="text-3xl font-extrabold text-[#063B45]">$0</span>
                  <span className="text-xs text-[#526B74] ml-1">/ forever</span>
                </div>

                <p className="text-xs text-[#526B74] mb-6">
                  Perfect for exploring regional AI agents and standard Assamese translation tasks.
                </p>

                <div className="space-y-3 text-xs text-[#0B252C] mb-6">
                  <div className="font-semibold text-[#063B45] border-b border-[#F0F4F8] pb-1">Included Models:</div>
                  {freeModels.map(m => (
                    <div key={m.id} className="flex items-center gap-2">
                      <Check size={14} className="text-emerald-500 flex-shrink-0" />
                      <span className={m.id === 'gemini-3.6-flash' ? 'font-bold text-[#063B45]' : ''}>
                        {m.name} {m.id === 'gemini-3.6-flash' ? '(Active)' : ''}
                      </span>
                    </div>
                  ))}

                  <div className="pt-2 font-semibold text-[#063B45] border-b border-[#F0F4F8] pb-1">Features:</div>
                  <div className="flex items-center gap-2">
                    <Check size={14} className="text-emerald-500 flex-shrink-0" />
                    <span>Access to 10+ 7S Regional Agents</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check size={14} className="text-emerald-500 flex-shrink-0" />
                    <span>Standard response speed</span>
                  </div>
                </div>
              </div>

              <button
                onClick={onClose}
                className="w-full py-2.5 rounded-xl border border-[#063B45]/20 text-[#063B45] text-xs font-bold hover:bg-[#F0F4F8] transition-all"
              >
                Keep Free Plan
              </button>
            </div>

            {/* 2. Pro Tier (Recommended) */}
            <div className="border-2 border-[#087E8B] rounded-2xl p-6 bg-gradient-to-b from-[#087E8B]/5 to-white flex flex-col justify-between shadow-xl relative transform md:-translate-y-2">
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-[#087E8B] text-white text-[11px] font-extrabold uppercase px-3 py-1 rounded-full tracking-wider flex items-center gap-1 shadow">
                <Zap size={12} /> Most Popular
              </div>

              <div>
                <div className="flex justify-between items-center mb-4 mt-2">
                  <h3 className="font-extrabold text-lg text-[#063B45]">Pro Developer</h3>
                  <span className="text-xs font-bold text-[#087E8B] bg-[#087E8B]/10 px-2.5 py-1 rounded-full">Recommended</span>
                </div>
                
                <div className="mb-4">
                  <span className="text-3xl font-extrabold text-[#063B45]">$15</span>
                  <span className="text-xs text-[#526B74] ml-1">/ month</span>
                </div>

                <p className="text-xs text-[#526B74] mb-6">
                  For creators, researchers & developers building advanced multi-lingual solutions.
                </p>

                <div className="space-y-3 text-xs text-[#0B252C] mb-6">
                  <div className="font-semibold text-[#063B45] border-b border-[#087E8B]/10 pb-1">Unlocks All Premium LLMs:</div>
                  {proModels.map(m => (
                    <div key={m.id} className="flex items-center gap-2 font-medium">
                      <Sparkles size={14} className="text-[#087E8B] flex-shrink-0" />
                      <span className={targetModel?.id === m.id ? 'font-bold text-[#087E8B] underline' : ''}>
                        {m.name} ({m.providerName})
                      </span>
                    </div>
                  ))}

                  <div className="pt-2 font-semibold text-[#063B45] border-b border-[#087E8B]/10 pb-1">Pro Capabilities:</div>
                  <div className="flex items-center gap-2">
                    <Check size={14} className="text-emerald-500 flex-shrink-0" />
                    <span>2M+ Token Context Window (Gemini Pro)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check size={14} className="text-emerald-500 flex-shrink-0" />
                    <span>Priority API execution & lower latency</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check size={14} className="text-emerald-500 flex-shrink-0" />
                    <span>Custom System Prompts in Agent Studio</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => {
                  if (onSelectPlan) onSelectPlan('pro');
                  alert('Thank you! Pro Plan subscription activated. You can now use all Pro models.');
                  onClose();
                }}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#063B45] to-[#087E8B] text-white text-xs font-extrabold shadow-lg hover:shadow-xl hover:opacity-95 transition-all flex items-center justify-center gap-2"
              >
                <Zap size={14} />
                <span>Upgrade to Pro ($15/mo)</span>
              </button>
            </div>

            {/* 3. Enterprise Tier */}
            <div className="border border-[#E1E9EC] rounded-2xl p-6 bg-white flex flex-col justify-between hover:border-[#063B45]/30 transition-all">
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-bold text-lg text-[#063B45]">Enterprise</h3>
                  <span className="text-xs font-bold text-[#526B74] bg-[#F0F4F8] px-2.5 py-1 rounded-full">Custom</span>
                </div>
                
                <div className="mb-4">
                  <span className="text-3xl font-extrabold text-[#063B45]">$49</span>
                  <span className="text-xs text-[#526B74] ml-1">/ month</span>
                </div>

                <p className="text-xs text-[#526B74] mb-6">
                  For governments, universities & enterprises needing fine-tuned regional LLMs.
                </p>

                <div className="space-y-3 text-xs text-[#0B252C] mb-6">
                  <div className="font-semibold text-[#063B45] border-b border-[#F0F4F8] pb-1">Enterprise Features:</div>
                  <div className="flex items-center gap-2">
                    <Shield size={14} className="text-[#063B45] flex-shrink-0" />
                    <span>Fine-tuned models for 7 Sisters languages</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check size={14} className="text-emerald-500 flex-shrink-0" />
                    <span>Custom API Keys & Self-Hosted SDKs</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check size={14} className="text-emerald-500 flex-shrink-0" />
                    <span>99.9% Uptime SLA & Dedicated Support</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check size={14} className="text-emerald-500 flex-shrink-0" />
                    <span>Unlimited team seats</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => {
                  if (onSelectPlan) onSelectPlan('enterprise');
                  alert('Enterprise subscription requested! Our team will get in touch.');
                  onClose();
                }}
                className="w-full py-2.5 rounded-xl bg-[#063B45] text-white text-xs font-bold hover:bg-[#0B252C] transition-all"
              >
                Contact Enterprise Team
              </button>
            </div>

          </div>

          {/* Model Specification Details */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase text-[#526B74] tracking-wider">
              Supported LLM Providers & Models Overview
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {AVAILABLE_MODELS.map((model) => (
                <div
                  key={model.id}
                  className={`p-3 rounded-xl border text-xs flex flex-col justify-between ${
                    model.id === 'gemini-3.6-flash'
                      ? 'border-[#087E8B]/40 bg-[#087E8B]/5'
                      : model.requiresSubscription
                      ? 'border-amber-200 bg-amber-50/50'
                      : 'border-[#E1E9EC] bg-white'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span className="font-bold text-[#063B45]">{model.name}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        model.isFree ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800 flex items-center gap-0.5'
                      }`}>
                        {model.requiresSubscription && <Lock size={10} />}
                        {model.badge}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#526B74] line-clamp-2">{model.description}</p>
                  </div>
                  <div className="mt-2 text-[10px] text-[#063B45]/70 font-semibold uppercase">
                    Provider: {model.providerName}
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Footer info */}
        <div className="bg-[#F8FBFA] border-t border-[#E1E9EC] px-6 py-4 flex items-center justify-between text-xs text-[#526B74]">
          <span>By default, <strong>Google Gemini 3.6 Flash</strong> is active for all agents on the Free tier.</span>
          <button onClick={onClose} className="font-bold text-[#063B45] hover:underline">
            Dismiss
          </button>
        </div>

      </div>
    </div>
  );
};
