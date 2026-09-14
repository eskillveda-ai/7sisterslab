import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Sparkles, Lock, Cpu, Check } from 'lucide-react';
import type { LLMModelSpec, LLMProviderId } from '../services/llmService';
import { AVAILABLE_MODELS, DEFAULT_MODEL } from '../services/llmService';

interface ModelSelectorProps {
  selectedModelId: string;
  onSelectModel: (model: LLMModelSpec) => void;
  onOpenSubscriptionModal: (targetModel?: LLMModelSpec) => void;
  isUserSubscribed?: boolean;
  compact?: boolean;
}

export const ModelSelector: React.FC<ModelSelectorProps> = ({
  selectedModelId,
  onSelectModel,
  onOpenSubscriptionModal,
  isUserSubscribed = false,
  compact = false
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedModel = AVAILABLE_MODELS.find(m => m.id === selectedModelId) || DEFAULT_MODEL;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (model: LLMModelSpec) => {
    if (model.requiresSubscription && !isUserSubscribed) {
      setIsOpen(false);
      onOpenSubscriptionModal(model);
      return;
    }
    onSelectModel(model);
    setIsOpen(false);
  };

  const getProviderColor = (provider: LLMProviderId) => {
    switch (provider) {
      case 'gemini':
        return 'bg-emerald-500/10 text-emerald-700 border-emerald-500/20';
      case 'deepseek':
        return 'bg-blue-600/10 text-blue-700 border-blue-600/20';
      case 'openai':
        return 'bg-purple-500/10 text-purple-700 border-purple-500/20';
      case 'claude':
        return 'bg-amber-500/10 text-amber-700 border-amber-500/20';
      default:
        return 'bg-[#063B45]/10 text-[#063B45] border-[#063B45]/20';
    }
  };

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 rounded-xl border transition-all ${
          compact
            ? 'px-2.5 py-1 text-xs bg-white/80 hover:bg-white border-[#063B45]/15'
            : 'px-3.5 py-1.5 text-xs font-medium bg-white hover:bg-[#F0F4F8] border-[#063B45]/20 shadow-sm'
        }`}
        title="Switch LLM Model Provider"
      >
        <Cpu size={14} className="text-[#087E8B]" />
        <span className="font-bold text-[#063B45] whitespace-nowrap">{selectedModel.name}</span>
        <span className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold border ${getProviderColor(selectedModel.provider)}`}>
          {selectedModel.providerName}
        </span>
        {selectedModel.requiresSubscription && !isUserSubscribed && (
          <Lock size={12} className="text-amber-600" />
        )}
        <ChevronDown size={14} className="text-[#526B74]" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-white rounded-2xl shadow-2xl border border-[#063B45]/15 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
          
          <div className="px-4 py-2 border-b border-[#E1E9EC] flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#526B74]">
              Select Model Provider
            </span>
            <button
              onClick={() => {
                setIsOpen(false);
                onOpenSubscriptionModal();
              }}
              className="text-[10px] font-bold text-[#087E8B] hover:underline flex items-center gap-1"
            >
              <Sparkles size={11} /> Upgrade Plan
            </button>
          </div>

          <div className="max-h-72 overflow-y-auto py-1 divide-y divide-[#F0F4F8]">
            
            {/* Google Gemini Models */}
            <div className="py-1.5">
              <div className="px-3 py-1 text-[10px] font-bold uppercase text-emerald-700 bg-emerald-50/50 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                Google Gemini (Default Provider)
              </div>
              {AVAILABLE_MODELS.filter(m => m.provider === 'gemini').map(model => {
                const isSelected = model.id === selectedModel.id;
                const isLocked = model.requiresSubscription && !isUserSubscribed;

                return (
                  <button
                    key={model.id}
                    onClick={() => handleSelect(model)}
                    className={`w-full text-left px-4 py-2 flex items-center justify-between text-xs transition-colors ${
                      isSelected ? 'bg-[#087E8B]/10 font-bold text-[#063B45]' : 'hover:bg-[#F0F4F8] text-[#0B252C]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span>{model.name}</span>
                        {(model.id === 'gemini-3.8-flash' || model.id === 'gemini-3.6-flash') && (
                          <span className="text-[9px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-extrabold">Active Default</span>
                        )}
                      </div>
                      <p className="text-[10px] text-[#526B74] line-clamp-1">{model.description}</p>
                    </div>

                    <div className="flex items-center gap-1 ml-2 flex-shrink-0">
                      {isLocked ? (
                        <span className="text-[10px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-bold flex items-center gap-1">
                          <Lock size={10} /> Pro
                        </span>
                      ) : isSelected ? (
                        <Check size={14} className="text-[#087E8B]" />
                      ) : null}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* DeepSeek AI Models */}
            <div className="py-1.5">
              <div className="px-3 py-1 text-[10px] font-bold uppercase text-blue-700 bg-blue-50/70 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600"></span>
                DeepSeek AI (Sovereign Reasoning & Code)
              </div>
              {AVAILABLE_MODELS.filter(m => m.provider === 'deepseek').map(model => {
                const isSelected = model.id === selectedModel.id;
                const isLocked = model.requiresSubscription && !isUserSubscribed;

                return (
                  <button
                    key={model.id}
                    onClick={() => handleSelect(model)}
                    className={`w-full text-left px-4 py-2 flex items-center justify-between text-xs transition-colors ${
                      isSelected ? 'bg-blue-50 font-bold text-blue-900' : 'hover:bg-[#F0F4F8] text-[#0B252C]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span>{model.name}</span>
                        {model.badge && (
                          <span className="text-[9px] bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded font-extrabold">{model.badge}</span>
                        )}
                      </div>
                      <p className="text-[10px] text-[#526B74] line-clamp-1">{model.description}</p>
                    </div>

                    <div className="flex items-center gap-1 ml-2 flex-shrink-0">
                      {isLocked ? (
                        <span className="text-[10px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-bold flex items-center gap-1">
                          <Lock size={10} /> Pro
                        </span>
                      ) : isSelected ? (
                        <Check size={14} className="text-blue-600" />
                      ) : null}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* OpenAI Models */}
            <div className="py-1.5">
              <div className="px-3 py-1 text-[10px] font-bold uppercase text-purple-700 bg-purple-50/50 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span>
                OpenAI Models
              </div>
              {AVAILABLE_MODELS.filter(m => m.provider === 'openai').map(model => {
                const isSelected = model.id === selectedModel.id;
                const isLocked = model.requiresSubscription && !isUserSubscribed;

                return (
                  <button
                    key={model.id}
                    onClick={() => handleSelect(model)}
                    className={`w-full text-left px-4 py-2 flex items-center justify-between text-xs transition-colors ${
                      isSelected ? 'bg-[#087E8B]/10 font-bold text-[#063B45]' : 'hover:bg-[#F0F4F8] text-[#0B252C]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span>{model.name}</span>
                      </div>
                      <p className="text-[10px] text-[#526B74] line-clamp-1">{model.description}</p>
                    </div>

                    <div className="flex items-center gap-1 ml-2 flex-shrink-0">
                      {isLocked ? (
                        <span className="text-[10px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-bold flex items-center gap-1">
                          <Lock size={10} /> Pro
                        </span>
                      ) : isSelected ? (
                        <Check size={14} className="text-[#087E8B]" />
                      ) : null}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Anthropic Claude Models */}
            <div className="py-1.5">
              <div className="px-3 py-1 text-[10px] font-bold uppercase text-amber-800 bg-amber-50/50 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-600"></span>
                Anthropic Claude Models
              </div>
              {AVAILABLE_MODELS.filter(m => m.provider === 'claude').map(model => {
                const isSelected = model.id === selectedModel.id;
                const isLocked = model.requiresSubscription && !isUserSubscribed;

                return (
                  <button
                    key={model.id}
                    onClick={() => handleSelect(model)}
                    className={`w-full text-left px-4 py-2 flex items-center justify-between text-xs transition-colors ${
                      isSelected ? 'bg-[#087E8B]/10 font-bold text-[#063B45]' : 'hover:bg-[#F0F4F8] text-[#0B252C]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span>{model.name}</span>
                      </div>
                      <p className="text-[10px] text-[#526B74] line-clamp-1">{model.description}</p>
                    </div>

                    <div className="flex items-center gap-1 ml-2 flex-shrink-0">
                      {isLocked ? (
                        <span className="text-[10px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-bold flex items-center gap-1">
                          <Lock size={10} /> Pro
                        </span>
                      ) : isSelected ? (
                        <Check size={14} className="text-[#087E8B]" />
                      ) : null}
                    </div>
                  </button>
                );
              })}
            </div>

          </div>

          <div className="px-4 py-2 bg-[#F8FBFA] border-t border-[#E1E9EC] text-[10px] text-[#526B74] flex justify-between items-center">
            <span>Keys configured in <code>.env</code></span>
            <span className="font-semibold text-[#063B45]">Default: Gemini 3.6 Flash</span>
          </div>

        </div>
      )}
    </div>
  );
};
