import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { FEATURED_AGENTS, LANGUAGES } from '../data/mockData';
import { Sparkles, X, Send, Bot, CornerDownLeft } from 'lucide-react';
import { ModelSelector } from './ModelSelector';
import type { LLMModelSpec } from '../services/llmService';
import { generateLLMResponse } from '../services/llmService';
import { useAppContext } from '../hooks/useAppContext';

interface WebsiteAgentWidgetProps {
  selectedLanguage?: string;
  selectedModelId?: string;
  onSelectModelId?: (modelId: string) => void;
  onOpenSubscriptionModal?: (targetModel?: LLMModelSpec) => void;
}

export const WebsiteAgentWidget: React.FC<WebsiteAgentWidgetProps> = ({
  selectedLanguage: propLang,
  selectedModelId = 'gemini-3.6-flash',
  onSelectModelId,
  onOpenSubscriptionModal
}) => {
  const navigate = useNavigate();
  const { selectedLanguage: ctxLang, setSelectedAgent } = useAppContext();
  const activeLangCode = propLang || ctxLang || 'en';

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Array<{ sender: 'user' | 'agent'; text: string }>>([
    {
      sender: 'agent',
      text: 'Namaste! I am the Northeast AI Agent. Ask me anything about Northeast India — from living root bridges, Hornbill & Bihu festivals, tea heritage, and biodiversity to indigenous languages and regional culture!'
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const activeAgent = FEATURED_AGENTS[0];
  const langInfo = LANGUAGES[activeLangCode] || LANGUAGES.en || LANGUAGES.as;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || input;
    if (!text.trim() || isTyping) return;

    setMessages(prev => [...prev, { sender: 'user', text }]);
    setInput('');
    setIsTyping(true);

    try {
      const llmResult = await generateLLMResponse({
        agent: activeAgent,
        userPrompt: text,
        selectedModelId: selectedModelId,
        languageName: langInfo.name
      });

      setMessages(prev => [...prev, { sender: 'agent', text: llmResult.text }]);
    } catch (err) {
      console.error('Website Agent error:', err);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end">
      
      {/* Expanded Floating AI Assistant Chat Drawer */}
      {isOpen && (
        <div className="mb-4 w-[340px] sm:w-[380px] h-[480px] bg-(--bg-surface) text-(--text-primary) rounded-3xl shadow-2xl border border-(--border-default) flex flex-col overflow-hidden animate-zoom-in">
          
          {/* Drawer Header */}
          <div className="bg-(--primary) text-white p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-(--secondary-muted) border border-white/20 flex items-center justify-center text-white shrink-0">
                <Bot size={20} />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h4 className="font-extrabold text-sm text-white">Northeast AI Agent</h4>
                  <span className="w-2 h-2 rounded-full bg-(--success) animate-pulse" />
                </div>
                <p className="text-[10px] text-white/80">Knowledge & Answers on Northeast India</p>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 text-white/80 hover:text-white rounded-full hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Close Assistant"
            >
              <X size={18} />
            </button>
          </div>

          {/* Quick Info & Model Strip */}
          <div className="bg-(--bg-elevated) px-3 py-1.5 border-b border-(--border-default) flex items-center justify-between text-[11px] gap-2">
            <ModelSelector
              selectedModelId={selectedModelId}
              onSelectModel={(m) => onSelectModelId && onSelectModelId(m.id)}
              onOpenSubscriptionModal={onOpenSubscriptionModal || (() => {})}
              compact={true}
            />

            <button
              onClick={() => {
                setSelectedAgent(activeAgent);
                navigate('/playground');
                setIsOpen(false);
              }}
              className="text-(--secondary) hover:text-(--primary) font-bold flex items-center gap-1 text-[10px] whitespace-nowrap cursor-pointer"
            >
              <span>Playground</span>
              <CornerDownLeft size={11} />
            </button>
          </div>

          {/* Messages Body */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-(--bg-canvas) text-xs">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] p-3 rounded-2xl leading-relaxed shadow-xs ${
                    msg.sender === 'user'
                      ? 'bg-(--primary) text-white rounded-br-none'
                      : 'bg-(--bg-surface) text-(--text-primary) border border-(--border-default) rounded-bl-none'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-(--bg-surface) border border-(--border-default) px-3 py-2 rounded-2xl text-[11px] text-(--text-secondary) flex items-center gap-1.5">
                  <Sparkles size={12} className="text-(--accent) animate-spin" />
                  <span>Northeast AI Agent is thinking...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Footer */}
          <div className="p-3 bg-(--bg-surface) border-t border-(--border-default) flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask anything about Northeast India..."
              className="flex-1 px-3 py-2 rounded-xl bg-(--bg-elevated) text-xs text-(--text-primary) outline-none border border-transparent focus:border-(--border-focus)"
            />
            <button
              onClick={() => handleSend()}
              className="p-2 rounded-xl bg-(--primary) text-white hover:bg-(--primary-hover) transition-colors cursor-pointer"
              aria-label="Send message"
            >
              <Send size={15} />
            </button>
          </div>

        </div>
      )}

      {/* Floating Northeast AI Agent Pill Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="group flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-(--primary) hover:bg-(--primary-hover) text-white shadow-xl hover:shadow-2xl transition-all border border-white/20 active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-(--border-focus)"
        title="Ask Northeast AI Agent questions on Northeast India"
        aria-label="Toggle Northeast AI Assistant"
      >
        <div className="relative flex items-center justify-center">
          <Sparkles className="w-4 h-4 text-(--accent) animate-pulse" />
          <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-(--success) border border-white" />
        </div>
        <span className="font-extrabold text-xs tracking-wide">Northeast AI Agent</span>
        <span className="bg-white/20 text-white text-[10px] px-2 py-0.5 rounded-full font-semibold hidden sm:inline-block">
          Ask
        </span>
      </button>

    </div>
  );
};
