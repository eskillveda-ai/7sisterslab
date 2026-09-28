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

  const getProviderBadge = (provider: LLMProviderId) => {
    switch (provider) {
      case 'gemini':
        return 'bg-(--success-light) text-(--success) border-(--success)/20';
      case 'openai':
        return 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20';
      case 'claude':
        return 'bg-(--warning-muted) text-(--warning) border-(--warning)/20';
      default:
        return 'bg-(--primary-muted) text-(--text-primary) border-(--border-default)';
    }
  };

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 rounded-xl border transition-all cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-(--border-focus) ${
          compact
            ? 'px-2.5 py-1 text-xs bg-(--bg-surface) hover:bg-(--bg-elevated) border-(--border-default) text-(--text-primary)'
            : 'px-3.5 py-1.5 text-xs font-medium bg-(--bg-surface) hover:bg-(--bg-elevated) border-(--border-default) text-(--text-primary) shadow-xs'
        }`}
        title="Switch LLM Model Provider"
        type="button"
        aria-expanded={isOpen}
      >
        <Cpu size={14} className="text-(--secondary) shrink-0" />
        <span className="font-bold text-(--text-primary) whitespace-nowrap">{selectedModel.name}</span>
        <span className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold border shrink-0 ${getProviderBadge(selectedModel.provider)}`}>
          {selectedModel.providerName}
        </span>
        {selectedModel.requiresSubscription && !isUserSubscribed && (
          <Lock size={12} className="text-(--warning) shrink-0" />
        )}
        <ChevronDown size={14} className={`text-(--text-muted) shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-(--bg-surface) rounded-2xl shadow-xl border border-(--border-default) py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
          
          <div className="px-4 py-2 border-b border-(--border-default) flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-(--text-secondary)">
              Select Model Provider
            </span>
            <button
              onClick={() => {
                setIsOpen(false);
                onOpenSubscriptionModal();
              }}
              type="button"
              className="text-[10px] font-bold text-(--secondary) hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Sparkles size={11} /> Upgrade Plan
            </button>
          </div>

          <div className="max-h-72 overflow-y-auto py-1 divide-y divide-(--border-subtle)">
            
            {/* Google Gemini Models */}
            <div className="py-1.5">
              <div className="px-3 py-1 text-[10px] font-bold uppercase text-(--success) bg-(--success-light) flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-(--success) shrink-0" />
                Google Gemini (Default Provider)
              </div>
              {AVAILABLE_MODELS.filter(m => m.provider === 'gemini').map(model => {
                const isSelected = model.id === selectedModel.id;
                const isLocked = model.requiresSubscription && !isUserSubscribed;

                return (
                  <button
                    key={model.id}
                    onClick={() => handleSelect(model)}
                    type="button"
                    className={`w-full text-left px-4 py-2 flex items-center justify-between text-xs transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-(--secondary-muted) font-bold text-(--text-primary)'
                        : 'hover:bg-(--bg-elevated) text-(--text-primary)'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold">{model.name}</span>
                        {model.id === 'gemini-3.6-flash' && (
                          <span className="text-[9px] bg-(--success-light) text-(--success) px-1.5 py-0.5 rounded font-extrabold">Active Default</span>
                        )}
                      </div>
                      <p className="text-[10px] text-(--text-muted) line-clamp-1">{model.description}</p>
                    </div>

                    <div className="flex items-center gap-1 ml-2 shrink-0">
                      {isLocked ? (
                        <span className="text-[10px] bg-(--warning-muted) text-(--warning) px-1.5 py-0.5 rounded font-bold flex items-center gap-1">
                          <Lock size={10} /> Pro
                        </span>
                      ) : isSelected ? (
                        <Check size={14} className="text-(--secondary)" />
                      ) : null}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* OpenAI Models */}
            <div className="py-1.5">
              <div className="px-3 py-1 text-[10px] font-bold uppercase text-purple-600 dark:text-purple-400 bg-purple-500/10 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-500 shrink-0" />
                OpenAI Models
              </div>
              {AVAILABLE_MODELS.filter(m => m.provider === 'openai').map(model => {
                const isSelected = model.id === selectedModel.id;
                const isLocked = model.requiresSubscription && !isUserSubscribed;

                return (
                  <button
                    key={model.id}
                    onClick={() => handleSelect(model)}
                    type="button"
                    className={`w-full text-left px-4 py-2 flex items-center justify-between text-xs transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-(--secondary-muted) font-bold text-(--text-primary)'
                        : 'hover:bg-(--bg-elevated) text-(--text-primary)'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold">{model.name}</span>
                      </div>
                      <p className="text-[10px] text-(--text-muted) line-clamp-1">{model.description}</p>
                    </div>

                    <div className="flex items-center gap-1 ml-2 shrink-0">
                      {isLocked ? (
                        <span className="text-[10px] bg-(--warning-muted) text-(--warning) px-1.5 py-0.5 rounded font-bold flex items-center gap-1">
                          <Lock size={10} /> Pro
                        </span>
                      ) : isSelected ? (
                        <Check size={14} className="text-(--secondary)" />
                      ) : null}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Anthropic Claude Models */}
            <div className="py-1.5">
              <div className="px-3 py-1 text-[10px] font-bold uppercase text-(--warning) bg-(--warning-muted) flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-(--warning) shrink-0" />
                Anthropic Claude Models
              </div>
              {AVAILABLE_MODELS.filter(m => m.provider === 'claude').map(model => {
                const isSelected = model.id === selectedModel.id;
                const isLocked = model.requiresSubscription && !isUserSubscribed;

                return (
                  <button
                    key={model.id}
                    onClick={() => handleSelect(model)}
                    type="button"
                    className={`w-full text-left px-4 py-2 flex items-center justify-between text-xs transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-(--secondary-muted) font-bold text-(--text-primary)'
                        : 'hover:bg-(--bg-elevated) text-(--text-primary)'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold">{model.name}</span>
                      </div>
                      <p className="text-[10px] text-(--text-muted) line-clamp-1">{model.description}</p>
                    </div>

                    <div className="flex items-center gap-1 ml-2 shrink-0">
                      {isLocked ? (
                        <span className="text-[10px] bg-(--warning-muted) text-(--warning) px-1.5 py-0.5 rounded font-bold flex items-center gap-1">
                          <Lock size={10} /> Pro
                        </span>
                      ) : isSelected ? (
                        <Check size={14} className="text-(--secondary)" />
                      ) : null}
                    </div>
                  </button>
                );
              })}
            </div>

          </div>

          <div className="px-4 py-2 bg-(--bg-elevated) border-t border-(--border-default) text-[10px] text-(--text-secondary) flex justify-between items-center">
            <span>Keys in <code>.env</code> / local</span>
            <span className="font-semibold text-(--text-primary)">Default: Gemini 3.6 Flash</span>
          </div>

        </div>
      )}
    </div>
  );
};
