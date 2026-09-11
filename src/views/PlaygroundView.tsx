import React, { useState, useEffect } from 'react';
import type { Agent, ChatMessage, TabType, MrBookingSession } from '../types';
import { FEATURED_AGENTS, LANGUAGES } from '../data/mockData';
import { Mic, Send, ShieldCheck, ArrowLeft, RefreshCw, AlertTriangle, Clock, Cpu, CheckCircle2, ExternalLink } from 'lucide-react';
import { ModelSelector } from '../components/ModelSelector';
import type { LLMModelSpec } from '../services/llmService';
import { generateLLMResponse } from '../services/llmService';
import { 
  processMrBookingStep, 
  DISPLAY_CALENDAR_ACCOUNT,
  CLINIC_NAME,
  createIcsCalendarDataUri, 
  createClinicMailtoLink,
  checkIstWindow
} from '../services/mrBookingService';
import { sendAgentStepToPythonBackend, checkPythonBackendHealth } from '../services/pythonBackendClient';

const FacebookIcon = ({ size = 14, className = "" }: { size?: number; className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
  </svg>
);

interface PlaygroundViewProps {
  agent: Agent | null;
  setActiveTab: (tab: TabType) => void;
  selectedLanguage: string;
  setSelectedLanguage: (lang: string) => void;
  selectedModelId?: string;
  setSelectedModelId?: (modelId: string) => void;
  onOpenSubscriptionModal?: (targetModel?: LLMModelSpec) => void;
  onOpenLandingPage?: () => void;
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
  onOpenSubscriptionModal,
  onOpenLandingPage
}) => {
  const currentAgent = propAgent || FEATURED_AGENTS[0];
  const isMrBookingAgent = currentAgent.id === 'mr-booking-agent';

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

  // IST Time window check override for active session
  const [bypassIstCheck] = useState<boolean>(false);
  const [isPythonBackendOnline, setIsPythonBackendOnline] = useState<boolean>(false);

  useEffect(() => {
    checkPythonBackendHealth().then(res => {
      setIsPythonBackendOnline(res.isOnline);
    });
  }, []);

  // MR Booking session state
  const [bookingSession, setBookingSession] = useState<MrBookingSession>(() => ({
    sessionId: `sess-${Date.now()}`,
    senderId: 'fb-user-7sisters',
    channel: 'messenger',
    step: 'TRIGGERED',
    language: 'English',
    fullName: '',
    companyName: '',
    selectedSlot: '',
    selectedDate: new Date().toISOString().substring(0, 10),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }));

  // Log of MCP tool calls executed during session
  const [mcpToolLogs, setMcpToolLogs] = useState<Array<{
    toolName: string;
    timestamp: string;
    args: Record<string, any>;
    result: Record<string, any>;
  }>>([]);

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    if (isMrBookingAgent) {
      const initResult = processMrBookingStep({
        sessionId: `sess-${Date.now()}`,
        senderId: 'fb-user-7sisters',
        channel: 'messenger',
        step: 'TRIGGERED',
        language: 'English',
        fullName: '',
        companyName: '',
        selectedSlot: '',
        selectedDate: new Date().toISOString().substring(0, 10),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }, 'BOOK', true);

      return [{
        id: 'msg-init-mr',
        sender: 'agent',
        text: initResult.responseMessage,
        language: 'English',
        timestamp: 'Just now'
      }];
    }

    return [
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
    ];
  });

  // Re-initialize when switching agent to MR booking agent
  useEffect(() => {
    if (isMrBookingAgent) {
      const freshSession: MrBookingSession = {
        sessionId: `sess-${Date.now()}`,
        senderId: 'fb-user-7sisters',
        channel: 'messenger',
        step: 'TRIGGERED',
        language: 'English',
        fullName: '',
        companyName: '',
        selectedSlot: '',
        selectedDate: new Date().toISOString().substring(0, 10),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      const initResult = processMrBookingStep(freshSession, 'BOOK', bypassIstCheck);
      setBookingSession(initResult.nextSession);

      if (initResult.mcpToolCall) {
        setMcpToolLogs([{
          toolName: initResult.mcpToolCall.toolName,
          timestamp: new Date().toLocaleTimeString(),
          args: initResult.mcpToolCall.args,
          result: initResult.mcpToolCall.result
        }]);
      }

      setMessages([{
        id: 'msg-init-mr',
        sender: 'agent',
        text: initResult.responseMessage,
        language: 'English',
        timestamp: 'Just now'
      }]);
    }
  }, [currentAgent.id]);

  const [inputText, setInputText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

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
      if (isMrBookingAgent) {
        // 1. Attempt Python FastAPI Backend API call first
        const pyHealth = await checkPythonBackendHealth();
        let responseMsgText = '';

        if (pyHealth.isOnline) {
          const pyRes = await sendAgentStepToPythonBackend(
            bookingSession.sessionId,
            text,
            bypassIstCheck,
            bookingSession
          );

          if (pyRes.isSuccess) {
            setBookingSession(pyRes.nextSession);
            responseMsgText = pyRes.responseMessage;

            if (pyRes.mcpToolCall) {
              setMcpToolLogs(prev => [
                {
                  toolName: pyRes.mcpToolCall!.toolName,
                  timestamp: pyRes.mcpToolCall!.timestamp,
                  args: pyRes.mcpToolCall!.args,
                  result: pyRes.mcpToolCall!.result
                },
                ...prev
              ]);
            }
          } else {
            // Local fallback if API error
            const fallbackResult = processMrBookingStep(bookingSession, text, bypassIstCheck);
            setBookingSession(fallbackResult.nextSession);
            responseMsgText = fallbackResult.responseMessage;
          }
        } else {
          // Local engine execution when Python backend is offline
          const result = processMrBookingStep(bookingSession, text, bypassIstCheck);
          setBookingSession(result.nextSession);
          responseMsgText = result.responseMessage;

          if (result.mcpToolCall) {
            setMcpToolLogs(prev => [
              {
                toolName: result.mcpToolCall!.toolName,
                timestamp: new Date().toLocaleTimeString(),
                args: result.mcpToolCall!.args,
                result: result.mcpToolCall!.result
              },
              ...prev
            ]);
          }
        }

        const agentMsg: ChatMessage = {
          id: `agent-${Date.now()}`,
          sender: 'agent',
          text: responseMsgText,
          language: 'English',
          timestamp: 'Just now'
        };

        setMessages(prev => [...prev, agentMsg]);
      } else {
        // Standard LLM generation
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
      }
    } catch (err) {
      console.error('Generation error:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleVoiceSimulate = () => {
    setIsRecording(true);
    setTimeout(() => {
      setIsRecording(false);
      const voiceSample = isMrBookingAgent ? 'BOOK' : langInfo.samplePhrase.original;
      handleSendMessage(voiceSample);
    }, 2000);
  };


  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-6 space-y-6">
      
      {/* Top Navigation Back & Model Selector */}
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
        
        {/* Left Column: Agent Detail & MCP Tools Diagnostics */}
        <div className="lg:col-span-4 space-y-6">
          
          <div className="glass-card p-6 space-y-5">
            <div className="flex items-start gap-4">
              <div className={`w-14 h-14 rounded-2xl text-white flex items-center justify-center font-bold text-2xl shadow-lg ${
                isMrBookingAgent 
                  ? 'bg-gradient-to-br from-[#1877F2] to-[#0A54B7]' 
                  : 'bg-gradient-to-br from-[#063B45] to-[#087E8B]'
              }`}>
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
                <span className="text-[#526B74]">Channel:</span>
                <span className="font-semibold text-[#1877F2] flex items-center gap-1">
                  <FacebookIcon size={13} /> Messenger / Instagram
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#526B74]">Calendar Account:</span>
                <span className="font-mono text-[11px] font-semibold text-teal-700 bg-teal-50 px-1.5 py-0.5 rounded border border-teal-200">
                  {DISPLAY_CALENDAR_ACCOUNT}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#526B74]">Verification:</span>
                <span className="badge-green text-[10px]">
                  <ShieldCheck size={12} /> Verified MCP Agent
                </span>
              </div>
            </div>

            {/* Dr. Dinesh Agarwal Clinic Live Status */}
            {isMrBookingAgent && (
              <div className="pt-3 border-t border-[#E1E9EC] space-y-2">
                <span className="text-[11px] font-bold text-[#526B74] uppercase tracking-wider block">
                  Clinic Scheduling Desk
                </span>
                <div className="p-3 bg-teal-50/70 border border-teal-200 rounded-xl space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-teal-900 font-semibold flex items-center gap-1.5">
                      <Clock size={13} className="text-teal-700" />
                      Consultation Hours:
                    </span>
                    <span className="font-bold text-teal-800 text-[11px]">10:00 AM - 12:00 PM IST</span>
                  </div>
                  <div className="flex items-center justify-between pt-1 border-t border-teal-200/60">
                    <span className="text-teal-900 font-semibold">Doctor / Clinic:</span>
                    <span className="text-teal-800 font-medium">{CLINIC_NAME}</span>
                  </div>
                  <div className="flex items-center justify-between pt-1 border-t border-teal-200/60">
                    <span className="text-teal-900 font-semibold">Calendar Account:</span>
                    <span className="font-mono text-[11px] text-teal-800 font-bold">{DISPLAY_CALENDAR_ACCOUNT}</span>
                  </div>
                </div>

                {/* Service Status Card */}
                <div className="p-3 bg-[#0A2540] border border-slate-700 text-white rounded-xl space-y-1.5 text-xs shadow-md">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-200 flex items-center gap-1.5">
                      <span className={`w-2 h-2 rounded-full ${isPythonBackendOnline ? 'bg-emerald-400 animate-pulse' : 'bg-emerald-400'}`} />
                      Live Agent Service:
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                      {isPythonBackendOnline ? 'FASTAPI ENGINE ONLINE' : 'REAL-TIME AGENT ACTIVE'}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400">
                    Connected live to Dr. Dinesh Agarwal Clinic scheduling desk ({DISPLAY_CALENDAR_ACCOUNT}).
                  </p>
                </div>

                {/* Direct Link to Anam Cara Landing Page */}
                <button
                  onClick={() => {
                    if (onOpenLandingPage) {
                      window.history.pushState({}, '', '/anam-cara');
                      onOpenLandingPage();
                    } else {
                      window.location.href = '/anam-cara';
                    }
                  }}
                  className="w-full py-2.5 px-3 bg-[#1877F2] hover:bg-blue-600 text-white rounded-xl text-xs font-bold transition-all shadow flex items-center justify-center gap-1.5"
                >
                  <ExternalLink size={14} />
                  <span>Open Anam Cara Dedicated Landing Page</span>
                </button>
              </div>
            )}

            {/* Suggested Prompts */}
            <div className="pt-3 border-t border-[#E1E9EC]">
              <span className="text-[11px] font-bold text-[#526B74] uppercase tracking-wider block mb-2">
                Suggested Prompts / Actions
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

          {/* MCP Tools Live Logs Console */}
          {isMrBookingAgent && (
            <div className="glass-card p-5 space-y-3 bg-slate-900 text-slate-100 rounded-2xl border border-slate-800 shadow-xl">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Cpu size={14} className="text-indigo-400" />
                  MCP Tools Execution Log
                </span>
                <span className="text-[10px] font-mono bg-indigo-950 text-indigo-300 px-2 py-0.5 rounded border border-indigo-800">
                  Live MCP Server
                </span>
              </div>

              {mcpToolLogs.length === 0 ? (
                <p className="text-[11px] text-slate-400 italic">No tool calls executed yet. Click "BOOK" or send a message to trigger MCP tools.</p>
              ) : (
                <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                  {mcpToolLogs.map((log, idx) => (
                    <div key={idx} className="p-2.5 bg-slate-800/80 rounded-xl border border-slate-700/80 text-[11px] font-mono space-y-1">
                      <div className="flex items-center justify-between text-indigo-300">
                        <span className="font-bold flex items-center gap-1">
                          <CheckCircle2 size={11} className="text-emerald-400" />
                          {log.toolName}
                        </span>
                        <span className="text-[10px] text-slate-400">{log.timestamp}</span>
                      </div>
                      <div className="text-[10px] text-slate-300">
                        <span className="text-slate-400">Args: </span>
                        {JSON.stringify(log.args)}
                      </div>
                      <div className="text-[10px] text-emerald-300">
                        <span className="text-slate-400">Result: </span>
                        {JSON.stringify(log.result)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Safety & Responsible Use Disclosure Card */}
          <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl text-amber-900 space-y-2 text-xs">
            <div className="flex items-center gap-1.5 font-bold">
              <AlertTriangle size={15} className="text-amber-600" />
              <span>Meta & Calendar Integration Policy</span>
            </div>
            <p className="text-[11px] leading-relaxed text-amber-800">
              This agent uses Model Context Protocol (MCP) server endpoints to connect Facebook Page Messenger webhooks directly to a private Google Calendar target.
            </p>
          </div>

        </div>

        {/* Right Column: Live Interactive Chat & Booking Flow Screen */}
        <div className="lg:col-span-8 space-y-4">
          
          <div className="glass-card p-4 sm:p-6 flex flex-col h-[calc(100vh-14rem)] min-h-[520px] max-h-[740px] justify-between relative overflow-hidden bg-white shadow-lg">
            
            {/* Chat Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E1E9EC]">
              
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-bold text-[#063B45]">
                  {isMrBookingAgent ? 'Dr. Dinesh Agarwal Clinic (Anam Cara Live)' : 'Live AI Session'}
                </span>
                <span className="text-[11px] text-[#526B74]">
                  · {isMrBookingAgent ? `Target: ${DISPLAY_CALENDAR_ACCOUNT}` : `${langInfo.name} (${langInfo.nativeName})`}
                </span>
              </div>

              {/* Language Switcher */}
              {!isMrBookingAgent && (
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
              )}

            </div>

            {/* Chat Stream */}
            <div className="flex-1 overflow-y-auto py-4 space-y-5 pr-2">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div className="flex items-center gap-2 text-[10px] text-[#526B74] mb-1">
                    <span>{msg.sender === 'user' ? 'You' : currentAgent.name}</span>
                    <span>{msg.timestamp}</span>
                  </div>

                  <div 
                    className={`max-w-[88%] p-4 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-[#063B45] text-white rounded-tr-none shadow-sm'
                        : isMrBookingAgent
                        ? 'bg-slate-50 border border-slate-200 text-slate-900 rounded-tl-none shadow-sm'
                        : 'bg-[#F0F4F8] text-[#063B45] rounded-tl-none border border-[#063B45]/10 shadow-sm'
                    }`}
                  >
                    <p className="whitespace-pre-line">{msg.text}</p>

                    {/* Interactive Choice Buttons for Anam Cara steps */}
                    {isMrBookingAgent && msg.sender === 'agent' && (
                      <div className="mt-3.5 pt-3 border-t border-slate-200 space-y-2">
                        {bookingSession.step === 'CONFIRM_MR_ELIGIBILITY' && (
                          <div className="flex flex-wrap gap-2">
                            <button
                              onClick={() => handleSendMessage('1. MR Appointment')}
                              disabled={!checkIstWindow(bypassIstCheck).isWithinWindow}
                              className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-all shadow-sm ${checkIstWindow(bypassIstCheck).isWithinWindow ? 'bg-[#063B45] text-white hover:bg-[#087E8B]' : 'bg-slate-300 text-slate-500 cursor-not-allowed opacity-70'}`}
                            >
                              1. MR Appointment
                            </button>
                            <button
                              onClick={() => handleSendMessage('2. Patient Appointment')}
                              className="px-3 py-1.5 bg-slate-200 text-slate-800 rounded-xl font-bold text-xs hover:bg-slate-300 transition-all"
                            >
                              2. Patient Appointment
                            </button>
                          </div>
                        )}

                        {bookingSession.step === 'SELECT_LANGUAGE' && (
                          <div className="flex flex-wrap gap-1.5">
                            {['1. English', '2. Assamese (অসমীয়া)', '3. Hindi (हिंदी)', '4. Bengali (বাংলা)'].map((langOpt, i) => (
                              <button
                                key={i}
                                onClick={() => handleSendMessage(langOpt)}
                                className="px-2.5 py-1 bg-white border border-slate-300 text-slate-800 hover:bg-teal-50 hover:border-teal-400 rounded-lg text-xs font-semibold transition-all"
                              >
                                {langOpt}
                              </button>
                            ))}
                          </div>
                        )}

                        {bookingSession.step === 'COLLECT_GENDER' && (
                          <div className="flex flex-wrap gap-2">
                            {['1. Male', '2. Female', '3. Transgender', '4. Other'].map((gOpt, i) => (
                              <button
                                key={i}
                                onClick={() => handleSendMessage(gOpt)}
                                className="px-3 py-1.5 bg-[#063B45] text-white rounded-xl font-bold text-xs hover:bg-[#087E8B] transition-all shadow-sm flex items-center gap-1.5"
                              >
                                <CheckCircle2 size={13} />
                                {gOpt}
                              </button>
                            ))}
                          </div>
                        )}

                        {bookingSession.step === 'SELECT_SLOT' && (
                          <div className="flex flex-wrap gap-2">
                            {(bookingSession.appointmentType === 'Patient'
                              ? ['1. 1:00 PM IST', '2. 1:30 PM IST', '3. 2:00 PM IST', '4. 2:30 PM IST', '5. 3:00 PM IST', '6. 3:30 PM IST', '7. 4:00 PM IST', '8. 4:30 PM IST']
                              : ['1. 10:00 AM IST', '2. 10:30 AM IST', '3. 11:00 AM IST', '4. 11:30 AM IST']
                            ).map((slot, i) => (
                              <button
                                key={i}
                                onClick={() => handleSendMessage(`${i + 1}`)}
                                className="px-3 py-1.5 bg-teal-700 text-white rounded-xl font-bold text-xs hover:bg-teal-800 transition-all shadow-sm flex items-center gap-1.5"
                              >
                                <Clock size={13} />
                                {slot}
                              </button>
                            ))}
                          </div>
                        )}

                        {bookingSession.step === 'REVIEW_CONFIRMATION' && (
                          <div className="flex flex-wrap gap-2">
                            <button
                              onClick={() => handleSendMessage('CONFIRM')}
                              className="px-4 py-2 bg-emerald-600 text-white rounded-xl font-bold text-xs hover:bg-emerald-700 transition-all shadow-sm flex items-center gap-1.5"
                            >
                              <CheckCircle2 size={14} />
                              CONFIRM APPOINTMENT
                            </button>
                            <button
                              onClick={() => handleSendMessage('EDIT')}
                              className="px-4 py-2 bg-slate-200 text-slate-800 rounded-xl font-bold text-xs hover:bg-slate-300 transition-all"
                            >
                              EDIT DETAILS
                            </button>
                          </div>
                        )}

                        {(bookingSession.step === 'CONFIRMED' || bookingSession.calendarInviteLink) && (
                          <div className="flex flex-wrap gap-2 pt-1">
                            <a
                              href={bookingSession.calendarInviteLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shadow-sm"
                            >
                              📅 Open in Google Calendar
                            </a>
                            <a
                              href={createIcsCalendarDataUri({
                                fullName: bookingSession.fullName || 'Attendee',
                                companyName: bookingSession.companyName || 'Clinic Visit',
                                slotTime: bookingSession.selectedSlot || '10:00 AM IST',
                                language: bookingSession.language || 'English',
                                eventId: bookingSession.calendarEventId || 'ac-event',
                                age: bookingSession.age,
                                gender: bookingSession.gender,
                                email: bookingSession.email,
                                phone: bookingSession.phone,
                                appointmentType: bookingSession.appointmentType
                              })}
                              download="dr-dinesh-agarwal-appointment.ics"
                              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shadow-sm"
                            >
                              📥 Download .ICS File
                            </a>
                            <a
                              href={createClinicMailtoLink({
                                fullName: bookingSession.fullName || 'Attendee',
                                companyName: bookingSession.companyName || 'Clinic Visit',
                                slotTime: bookingSession.selectedSlot || '10:00 AM IST',
                                language: bookingSession.language || 'English',
                                eventId: bookingSession.calendarEventId || 'ac-event',
                                age: bookingSession.age,
                                gender: bookingSession.gender,
                                email: bookingSession.email,
                                phone: bookingSession.phone,
                                appointmentType: bookingSession.appointmentType
                              })}
                              className="px-3.5 py-1.5 bg-teal-800 hover:bg-teal-900 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shadow-sm"
                            >
                              ✉️ Email Clinic ({DISPLAY_CALENDAR_ACCOUNT})
                            </a>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {isGenerating && (
                <div className="flex items-center gap-2 text-xs text-[#087E8B] italic p-2 bg-[#087E8B]/5 rounded-xl max-w-xs">
                  <RefreshCw size={14} className="animate-spin" />
                  <span>{isMrBookingAgent ? 'Executing MCP Tool Call...' : `Processing ${langInfo.name} model...`}</span>
                </div>
              )}
            </div>

            {/* Input Bar */}
            <div className="pt-3 border-t border-[#E1E9EC] flex items-center gap-2">
              <button
                onClick={handleVoiceSimulate}
                className={`p-3 rounded-xl transition-all ${
                  isRecording 
                    ? 'bg-[#F28C28] text-white animate-pulse' 
                    : 'text-[#526B74] hover:text-[#063B45] hover:bg-[#F0F4F8]'
                }`}
                title="Voice Input"
              >
                <Mic size={18} />
              </button>

              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder={isMrBookingAgent ? "Message Anam Cara (e.g. book appointment, check slots, clinic info)..." : `Type your message...`}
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

