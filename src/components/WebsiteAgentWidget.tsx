import React, { useState, useEffect, useRef } from 'react';
import type { TabType, Agent } from '../types';
import { FEATURED_AGENTS, LANGUAGES } from '../data/mockData';
import { Sparkles, X, Send, Bot, CornerDownLeft } from 'lucide-react';
import { ModelSelector } from './ModelSelector';
import type { LLMModelSpec } from '../services/llmService';
import { generateLLMResponse } from '../services/llmService';
import { FormattedChatMessage } from './chat/FormattedChatMessage';

interface WebsiteAgentWidgetProps {
  setActiveTab: (tab: TabType) => void;
  onSelectAgent: (agent: Agent) => void;
  selectedLanguage: string;
  selectedModelId?: string;
  onSelectModelId?: (modelId: string) => void;
  onOpenSubscriptionModal?: (targetModel?: LLMModelSpec) => void;
}

export const WebsiteAgentWidget: React.FC<WebsiteAgentWidgetProps> = ({
  setActiveTab,
  onSelectAgent,
  selectedLanguage,
  selectedModelId = 'gemini-3.8-flash',
  onSelectModelId,
  onOpenSubscriptionModal
}) => {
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
  const langInfo = LANGUAGES[selectedLanguage] || LANGUAGES.as;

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
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      
      {/* Expanded Floating AI Assistant Chat Drawer */}
      {isOpen && (
        <div className="mb-4 w-[350px] sm:w-[380px] h-[500px] bg-white rounded-3xl shadow-2xl border border-[#063B45]/15 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200">
          
          {/* Drawer Header */}
          <div className="bg-gradient-to-r from-[#063B45] to-[#04262E] text-white p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#10B981]/20 border border-[#10B981]/40 flex items-center justify-center text-[#10B981]">
                <Bot size={20} />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h4 className="font-extrabold text-sm text-white">Northeast AI Agent</h4>
                  <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
                </div>
                <p className="text-[10px] text-gray-300">Knowledge & Answers on Northeast India</p>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 text-gray-300 hover:text-white rounded-full hover:bg-white/10 transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          {/* Quick Info & Model Strip */}
          <div className="bg-[#F0F4F8] px-3 py-1.5 border-b border-[#E1E9EC] flex items-center justify-between text-[11px] gap-2">
            <ModelSelector
              selectedModelId={selectedModelId}
              onSelectModel={(m) => onSelectModelId && onSelectModelId(m.id)}
              onOpenSubscriptionModal={onOpenSubscriptionModal || (() => {})}
              compact={true}
            />

            <button
              onClick={() => {
                onSelectAgent(activeAgent);
                setActiveTab('playground');
                setIsOpen(false);
              }}
              className="text-[#087E8B] hover:text-[#063B45] font-bold flex items-center gap-1 text-[10px] whitespace-nowrap"
            >
              <span>Playground</span>
              <CornerDownLeft size={11} />
            </button>
          </div>

          {/* Messages Body */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#F8FBFA] text-xs">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] p-3.5 rounded-2xl leading-relaxed shadow-sm text-xs ${
                    msg.sender === 'user'
                      ? 'bg-[#063B45] text-white rounded-br-xs'
                      : 'bg-white text-[#062C43] border border-[#063B45]/10 rounded-bl-xs'
                  }`}
                >
                  <FormattedChatMessage content={msg.text} isUser={msg.sender === 'user'} />
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-white border border-[#063B45]/10 px-3 py-2 rounded-2xl text-[11px] text-[#526B74] flex items-center gap-1.5">
                  <Sparkles size={12} className="text-[#10B981] animate-spin" />
                  <span>Northeast AI Agent is thinking...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Footer */}
          <div className="p-3 bg-white border-t border-[#E1E9EC] flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask anything about Northeast India..."
              className="flex-1 px-3 py-2 rounded-xl bg-[#F0F4F8] text-xs text-[#063B45] outline-none border border-transparent focus:border-[#087E8B]/40"
            />
            <button
              onClick={() => handleSend()}
              className="p-2 rounded-xl bg-[#063B45] text-white hover:bg-[#087E8B] transition-colors cursor-pointer"
            >
              <Send size={15} />
            </button>
          </div>

        </div>
      )}

      {/* Floating Northeast AI Agent Pill Button (Bottom Right) */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="group flex items-center gap-2.5 px-4 py-3 rounded-full bg-gradient-to-r from-[#063B45] via-[#087E8B] to-[#10B981] text-white shadow-2xl hover:shadow-emerald-500/25 hover:scale-105 transition-all border border-white/20 active:scale-95 cursor-pointer"
        title="Click to ask Northeast AI Agent questions on Northeast India"
      >
        <div className="relative flex items-center justify-center">
          <Sparkles className="w-5 h-5 text-yellow-300 animate-pulse" />
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-white" />
        </div>
        <span className="font-extrabold text-xs tracking-wide">Northeast AI Agent</span>
        <span className="bg-white/20 text-white text-[10px] px-2 py-0.5 rounded-full font-semibold hidden sm:inline-block">
          NE
        </span>
      </button>

    </div>
  );
};
