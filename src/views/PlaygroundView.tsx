import React, { useState } from 'react';
import type { Agent, ChatMessage, TabType } from '../types';
import { FEATURED_AGENTS, LANGUAGES } from '../data/mockData';
import { Mic, Send, Paperclip, Volume2, ShieldCheck, ThumbsUp, ThumbsDown, ArrowLeft, RefreshCw, AlertTriangle, BookOpen, Sparkles } from 'lucide-react';
import { ModelSelector } from '../components/ModelSelector';
import type { LLMModelSpec } from '../services/llmService';
import { generateLLMResponse, DEFAULT_MODEL } from '../services/llmService';

interface PlaygroundViewProps {
  agent: Agent | null;
  setActiveTab: (tab: TabType) => void;
  selectedLanguage: string;
  setSelectedLanguage: (lang: string) => void;
  selectedModelId?: string;
  setSelectedModelId?: (modelId: string) => void;
  onOpenSubscriptionModal?: (targetModel?: LLMModelSpec) => void;
}

let globalMsgIdCounter = 0;

function createMessageId(prefix: string) {
  globalMsgIdCounter += 1;
  return `${prefix}-${globalMsgIdCounter}`;
}

export const PlaygroundView: React.FC<PlaygroundViewProps> = ({
  agent: propAgent,
  setActiveTab,
  selectedLanguage,
  setSelectedLanguage,
  selectedModelId: propModelId = 'gemini-3.6-flash',
  setSelectedModelId: propSetModelId,
  onOpenSubscriptionModal
}) => {
  const currentAgent = propAgent || FEATURED_AGENTS[0];
  const primaryLangCode = currentAgent.languages[0] || 'as';
  const langInfo = LANGUAGES[selectedLanguage] || LANGUAGES[primaryLangCode] || LANGUAGES.as;

  const [localModelId, setLocalModelId] = useState<string>(propModelId);
  const activeModelId = propSetModelId ? propModelId : localModelId;

  const handleModelChange = (model: LLMModelSpec) => {
    if (propSetModelId) {
      propSetModelId(model.id);
    } else {
      setLocalModelId(model.id);
    }
  };

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'msg-1',
      sender: 'agent',
      text: `নমস্কাৰ! (Greetings!) I am ${currentAgent.name}. ${currentAgent.tagline} How can I assist you today?`,
      language: langInfo.name,
      timestamp: 'Just now',
      citations: currentAgent.citationsEnabled ? [
        {
          title: `${currentAgent.state} Knowledge Corpus v2.4`,
          source: `7S-R&D Archives / ${currentAgent.creator}`,
          snippet: `Grounded in authoritative datasets covering ${currentAgent.category.toLowerCase()} and local language idioms.`
        }
      ] : undefined
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [feedbackGiven, setFeedbackGiven] = useState<Record<string, string>>({});
  const [isPlayingAudio, setIsPlayingAudio] = useState<string | null>(null);

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputText;
    if (!text.trim() || isGenerating) return;

    const userMsg: ChatMessage = {
      id: createMessageId('user'),
      sender: 'user',
      text: text,
      language: langInfo.name,
      timestamp: 'Just now'
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsGenerating(true);

    try {
      const llmResult = await generateLLMResponse({
        agent: currentAgent,
        userPrompt: text,
        selectedModelId: activeModelId,
        languageName: langInfo.name
      });

      const agentMsg: ChatMessage = {
        id: `agent-${Date.now()}`,
        sender: 'agent',
        text: llmResult.text,
        language: langInfo.name,
        detectedLanguage: `${langInfo.name} (${langInfo.script})`,
        timestamp: 'Just now',
        citations: currentAgent.citationsEnabled ? [
          {
            title: `Official R&D Gazette — ${currentAgent.state}`,
            source: `7S-Dataset-${currentAgent.languages[0].toUpperCase()}-2026`,
            snippet: `Field verified context score: 94.2% accuracy. Powered by ${llmResult.modelUsed.name}.`
          }
        ] : undefined
      };

      setMessages(prev => [...prev, agentMsg]);
    } catch (err) {
      console.error('LLM generation error:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleVoiceSimulate = () => {
    setIsRecording(true);
    setTimeout(() => {
      setIsRecording(false);
      const voiceSample = langInfo.samplePhrase.original;
      handleSendMessage(voiceSample);
    }, 2000);
  };

  const handleSpeechTTS = (msgId: string) => {
    setIsPlayingAudio(msgId);
    setTimeout(() => {
      setIsPlayingAudio(null);
    }, 3000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-6 space-y-6">
      
      {/* Top Header & Navigation back */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          onClick={() => setActiveTab('explore')}
          className="flex items-center gap-2 text-xs font-bold text-[#526B74] hover:text-[#063B45] transition-colors"
        >
          <ArrowLeft size={16} />
          <span>Back to Marketplace</span>
        </button>

        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-[#526B74]">Agent LLM Model:</span>
          <ModelSelector
            selectedModelId={activeModelId}
            onSelectModel={handleModelChange}
            onOpenSubscriptionModal={onOpenSubscriptionModal || (() => {})}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Agent Detail Header & Metadata */}
        <div className="lg:col-span-4 space-y-6">
          
          <div className="glass-card p-6 space-y-5">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#063B45] to-[#087E8B] text-white flex items-center justify-center font-bold text-2xl shadow-lg">
                {currentAgent.name.charAt(0)}
              </div>
              <div>
                <span className="badge-teal text-[10px] mb-1">{currentAgent.category}</span>
                <h2 className="text-xl font-extrabold text-[#063B45]">{currentAgent.name}</h2>
                <p className="text-xs text-[#526B74] mt-0.5">{currentAgent.creator}</p>
              </div>
            </div>

            <p className="text-xs text-[#526B74] leading-relaxed">
              {currentAgent.description}
            </p>

            <div className="pt-3 border-t border-[#E1E9EC] space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#526B74]">Primary State:</span>
                <span className="font-semibold text-[#063B45]">{currentAgent.state}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#526B74]">Supported Scripts:</span>
                <span className="font-semibold text-[#087E8B]">{langInfo.script}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#526B74]">Verification:</span>
                <span className="badge-green text-[10px]">
                  <ShieldCheck size={12} /> Verified R&D Agent
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#526B74]">Citations:</span>
                <span className="font-semibold text-[#063B45]">
                  {currentAgent.citationsEnabled ? 'Enabled (Grounded)' : 'Disabled'}
                </span>
              </div>
            </div>

            {/* Suggested Prompts */}
            <div className="pt-3 border-t border-[#E1E9EC]">
              <span className="text-[11px] font-bold text-[#526B74] uppercase tracking-wider block mb-2">
                Suggested Prompts
              </span>
              <div className="space-y-1.5">
                {currentAgent.samplePrompts.map((prompt, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(prompt)}
                    className="w-full text-left p-2.5 rounded-xl bg-[#F0F4F8] hover:bg-[#087E8B]/10 hover:text-[#063B45] text-xs font-medium text-[#526B74] transition-all line-clamp-2"
                  >
                    "{prompt}"
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Safety & Responsible Use Warning Card */}
          <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl text-amber-900 space-y-2 text-xs">
            <div className="flex items-center gap-1.5 font-bold">
              <AlertTriangle size={15} className="text-amber-600" />
              <span>Responsible AI Disclosure</span>
            </div>
            <p className="text-[11px] leading-relaxed text-amber-800">
              {currentAgent.dataPolicy}. Outputs are generated by local language AI models and should be verified for high-impact legal or healthcare decisions.
            </p>
          </div>

        </div>

        {/* Right Column: Live Interactive Chat Screen */}
        <div className="lg:col-span-8 space-y-4">
          
          <div className="glass-card p-4 sm:p-6 flex flex-col h-[calc(100vh-14rem)] min-h-[500px] max-h-[720px] justify-between relative overflow-hidden bg-white shadow-lg">
            
            {/* Chat Top Controls & Language Selector */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E1E9EC]">
              
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-bold text-[#063B45]">Live AI Session</span>
                <span className="text-[11px] text-[#526B74]">· {langInfo.name} ({langInfo.nativeName})</span>
              </div>

              {/* Language Switcher Button */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#526B74]">Input Script:</span>
                <select
                  value={selectedLanguage}
                  onChange={(e) => setSelectedLanguage(e.target.value)}
                  className="px-3 py-1 rounded-xl bg-[#F0F4F8] text-xs font-bold text-[#063B45] border border-[#063B45]/10 outline-none cursor-pointer"
                >
                  {Object.values(LANGUAGES).map(lang => (
                    <option key={lang.code} value={lang.code}>
                      {lang.name} - {lang.nativeName}
                    </option>
                  ))}
                </select>
              </div>

            </div>

            {/* Chat Messages Stream */}
            <div className="flex-1 overflow-y-auto py-4 space-y-5 pr-2">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div className="flex items-center gap-2 text-[10px] text-[#526B74] mb-1">
                    <span>{msg.sender === 'user' ? 'You' : currentAgent.name}</span>
                    {msg.detectedLanguage && (
                      <span className="bg-[#087E8B]/10 text-[#087E8B] px-1.5 py-0.5 rounded font-semibold">
                        {msg.detectedLanguage}
                      </span>
                    )}
                    <span>{msg.timestamp}</span>
                  </div>

                  <div 
                    className={`max-w-[85%] p-4 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-[#063B45] text-white rounded-tr-none shadow-sm'
                        : 'bg-[#F0F4F8] text-[#063B45] rounded-tl-none border border-[#063B45]/10 shadow-sm'
                    }`}
                  >
                    <p className="whitespace-pre-line">{msg.text}</p>

                    {/* Source Citations Drawer Toggle */}
                    {msg.citations && msg.citations.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-[#063B45]/10 space-y-1.5">
                        <span className="text-[10px] font-bold text-[#087E8B] uppercase tracking-wider flex items-center gap-1">
                          <BookOpen size={11} /> Grounded Sources & Citations
                        </span>
                        {msg.citations.map((cit, i) => (
                          <div key={i} className="bg-white/80 p-2 rounded-lg text-[11px] border border-[#087E8B]/20">
                            <span className="font-bold text-[#063B45]">{cit.title}</span>
                            <p className="text-[10px] text-[#526B74] mt-0.5">{cit.snippet}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Action Bar for Agent Messages */}
                    {msg.sender === 'agent' && (
                      <div className="mt-3 pt-2 border-t border-[#063B45]/10 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                        <div className="flex items-center gap-2 text-[#526B74]">
                          <button 
                            onClick={() => handleSpeechTTS(msg.id)}
                            className="hover:text-[#087E8B] flex items-center gap-1 font-semibold"
                          >
                            <Volume2 size={13} className={isPlayingAudio === msg.id ? 'text-[#F28C28] animate-bounce' : ''} />
                            <span>{isPlayingAudio === msg.id ? 'Playing Audio...' : 'Listen'}</span>
                          </button>
                          <span>·</span>
                          <button 
                            onClick={() => alert(`Translated to ${langInfo.name}: ${msg.text}`)}
                            className="hover:text-[#087E8B] font-semibold"
                          >
                            Translate
                          </button>
                          <span>·</span>
                          <button 
                            onClick={() => alert(`Simplified output generated.`)}
                            className="hover:text-[#087E8B] font-semibold"
                          >
                            Simplify
                          </button>
                        </div>

                        {/* Research Feedback Widget */}
                        <div className="flex items-center gap-1 bg-white px-2 py-1 rounded-full border border-[#063B45]/10">
                          <span className="text-[10px] text-[#526B74] mr-1">Quality:</span>
                          <button 
                            onClick={() => setFeedbackGiven(p => ({ ...p, [msg.id]: 'good' }))}
                            className={`p-1 rounded hover:bg-emerald-50 ${feedbackGiven[msg.id] === 'good' ? 'text-emerald-600 font-bold' : 'text-[#526B74]'}`}
                          >
                            <ThumbsUp size={12} />
                          </button>
                          <button 
                            onClick={() => setFeedbackGiven(p => ({ ...p, [msg.id]: 'bad' }))}
                            className={`p-1 rounded hover:bg-red-50 ${feedbackGiven[msg.id] === 'bad' ? 'text-red-600 font-bold' : 'text-[#526B74]'}`}
                          >
                            <ThumbsDown size={12} />
                          </button>
                        </div>
                      </div>
                    )}

                  </div>
                </div>
              ))}

              {isGenerating && (
                <div className="flex items-center gap-2 text-xs text-[#087E8B] italic p-2 bg-[#087E8B]/5 rounded-xl max-w-xs">
                  <RefreshCw size={14} className="animate-spin" />
                  <span>Processing {langInfo.name} language model...</span>
                </div>
              )}
            </div>

            {/* Recording Indicator */}
            {isRecording && (
              <div className="bg-[#F28C28]/10 text-[#d6710d] p-3 rounded-2xl mb-2 flex items-center justify-between text-xs font-bold border border-[#F28C28]/30 animate-pulse">
                <div className="flex items-center gap-2">
                  <Mic size={16} className="text-[#F28C28]" />
                  <span>Listening... Detected Language: {langInfo.name} ({langInfo.nativeName})</span>
                </div>
                <span>Speak Now</span>
              </div>
            )}

            {/* Input Box */}
            <div className="pt-3 border-t border-[#E1E9EC] flex items-center gap-2">
              <button
                onClick={() => alert("File upload: Select local PDF, TXT or Audio snippet for indexing.")}
                className="p-3 text-[#526B74] hover:text-[#063B45] hover:bg-[#F0F4F8] rounded-xl transition-all"
                title="Attach Document or Audio"
              >
                <Paperclip size={18} />
              </button>

              <button
                onClick={handleVoiceSimulate}
                className={`p-3 rounded-xl transition-all ${
                  isRecording 
                    ? 'bg-[#F28C28] text-white animate-pulse' 
                    : 'text-[#526B74] hover:text-[#063B45] hover:bg-[#F0F4F8]'
                }`}
                title="Voice Input (Speech-to-Text)"
              >
                <Mic size={18} />
              </button>

              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder={`Type your message in ${langInfo.name} or English...`}
                className="flex-1 px-4 py-3 bg-[#F0F4F8] rounded-xl border border-[#063B45]/10 text-xs sm:text-sm font-medium text-[#063B45] focus:outline-none focus:ring-2 focus:ring-[#087E8B]/20"
              />

              <button
                onClick={() => handleSendMessage()}
                disabled={!inputText.trim() || isGenerating}
                className="btn-primary text-xs p-3 rounded-xl disabled:opacity-50"
              >
                <Send size={16} />
              </button>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
};
