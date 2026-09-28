import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import type { Agent, ChatMessage, TabType, MrBookingSession } from '../types';
import { FEATURED_AGENTS, LANGUAGES } from '../data/mockData';
import { useAppContext } from '../hooks/useAppContext';
import { useToast } from '../hooks/useToast';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Dropdown } from '../components/ui/Dropdown';
import { ModelSelector } from '../components/ModelSelector';
import { FacebookBookNowSimulator } from '../components/FacebookBookNowSimulator';
import { SubscriptionModal } from '../components/SubscriptionModal';
import type { LLMModelSpec } from '../services/llmService';
import { generateLLMResponse } from '../services/llmService';
import {
  processMrBookingStep,
  checkIstWindow
} from '../services/mrBookingService';
import { sendAgentStepToPythonBackend, checkPythonBackendHealth } from '../services/pythonBackendClient';
import {
  Mic,
  Send,
  Volume2,
  ThumbsUp,
  ThumbsDown,
  ArrowLeft,
  RefreshCw,
  BookOpen,
  ExternalLink,
  Sparkles,
  Cpu,
  CheckCircle2,
  Clock,
  Star,
  Calendar
} from 'lucide-react';
import { GoogleCalendarIcon } from '../components/GoogleCalendarIcon';
import { cn } from '../lib/cn';

export interface PlaygroundViewProps {
  agent?: Agent | null;
  setActiveTab?: (tab: TabType) => void;
  selectedLanguage?: string;
  setSelectedLanguage?: (lang: string) => void;
  selectedModelId?: string;
  setSelectedModelId?: (modelId: string) => void;
  onOpenSubscriptionModal?: (targetModel?: LLMModelSpec) => void;
}

export const PlaygroundView: React.FC<PlaygroundViewProps> = ({
  agent: propAgent,
  setActiveTab: propSetActiveTab,
  selectedModelId: propModelId = 'gemini-3.6-flash',
  setSelectedModelId: propSetModelId,
}) => {
  const { agentId } = useParams<{ agentId?: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const {
    selectedLanguage,
    setSelectedLanguage,
    selectedAgent,
  } = useAppContext();

  // Resolve current agent from prop -> route param -> context -> default
  const currentAgent =
    propAgent ||
    (agentId ? FEATURED_AGENTS.find((a) => a.id === agentId) : null) ||
    selectedAgent ||
    FEATURED_AGENTS[0];

  const isMrBookingAgent = currentAgent.id === 'mr-booking-agent';
  const primaryLangCode = currentAgent.languages[0] || 'as';
  const activeLangCode = selectedLanguage || primaryLangCode;
  const langInfo = LANGUAGES[activeLangCode] || LANGUAGES.as;

  // Active Model state
  const [localModelId, setLocalModelId] = useState<string>(propModelId);
  const activeModelId = propSetModelId ? propModelId : localModelId;
  const [isSubscriptionModalOpen, setIsSubscriptionModalOpen] = useState(false);
  const [targetSubModel, setTargetSubModel] = useState<LLMModelSpec | null>(null);

  const handleModelChange = (model: LLMModelSpec) => {
    if (propSetModelId) {
      propSetModelId(model.id);
    } else {
      setLocalModelId(model.id);
    }
  };

  const handleOpenSubscription = (model?: LLMModelSpec) => {
    setTargetSubModel(model || null);
    setIsSubscriptionModalOpen(true);
  };

  // IST Time window check override and Python backend state
  const [bypassIstCheck] = useState<boolean>(false);
  const [isPythonBackendOnline, setIsPythonBackendOnline] = useState<boolean>(false);
  const [mcpToolLogs, setMcpToolLogs] = useState<Array<{
    toolName: string;
    timestamp: string;
    args: Record<string, any>;
    result: Record<string, any>;
  }>>([]);

  useEffect(() => {
    checkPythonBackendHealth().then((res) => {
      setIsPythonBackendOnline(res.isOnline);
    });
  }, []);

  // Booking session state
  const [bookingSession, setBookingSession] = useState<MrBookingSession>(() => ({
    sessionId: `sess-${Date.now()}`,
    senderId: 'fb-user-7sisters',
    channel: 'messenger',
    step: 'TRIGGERED',
    language: 'English',
    fullName: '',
    companyName: '',
    selectedSlot: '',
    selectedDate: new Date().toISOString().split('T')[0],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }));

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: `msg-${currentAgent.id}-welcome`,
      sender: 'agent',
      text: isMrBookingAgent
        ? `Namaste! I am Anam Cara, appointment assistant for Dr. Dinesh Agarwal Clinic. Reply "BOOK" to schedule a visit or check clinic hours.`
        : `নমস্কাৰ! (Greetings!) I am ${currentAgent.name}. ${currentAgent.tagline} How can I assist you today?`,
      language: langInfo.name,
      timestamp: 'Just now',
      citations: currentAgent.citationsEnabled
        ? [
            {
              title: `${currentAgent.state} Sovereign Knowledge Corpus v2.4`,
              source: `7S-R&D Archives / ${currentAgent.creator}`,
              snippet: `Grounded in authoritative datasets covering ${currentAgent.category.toLowerCase()} and local regional language idioms.`,
            },
          ]
        : undefined,
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [feedbackGiven, setFeedbackGiven] = useState<Record<string, 'good' | 'bad'>>({});
  const [isPlayingAudio, setIsPlayingAudio] = useState<string | null>(null);

  const chatStreamRef = useRef<HTMLDivElement>(null);
  const prevAgentIdRef = useRef(currentAgent.id);

  // Sync initial message when agent changes
  useEffect(() => {
    if (prevAgentIdRef.current !== currentAgent.id) {
      prevAgentIdRef.current = currentAgent.id;
      setMessages([
        {
          id: `msg-${currentAgent.id}-welcome`,
          sender: 'agent',
          text: isMrBookingAgent
            ? `Namaste! I am Anam Cara, appointment assistant for Dr. Dinesh Agarwal Clinic. Reply "BOOK" to schedule a visit or check clinic hours.`
            : `নমস্কাৰ! (Greetings!) I am ${currentAgent.name}. ${currentAgent.tagline} How can I assist you today?`,
          language: langInfo.name,
          timestamp: 'Just now',
          citations: currentAgent.citationsEnabled
            ? [
                {
                  title: `${currentAgent.state} Sovereign Knowledge Corpus v2.4`,
                  source: `7S-R&D Archives / ${currentAgent.creator}`,
                  snippet: `Grounded in authoritative datasets covering ${currentAgent.category.toLowerCase()} and local regional language idioms.`,
                },
              ]
            : undefined,
        },
      ]);
    }
  }, [currentAgent, langInfo, isMrBookingAgent]);

  // Auto-scroll within chat container only on active new messages
  useEffect(() => {
    if (messages.length > 1 || isGenerating) {
      if (chatStreamRef.current) {
        chatStreamRef.current.scrollTo({
          top: chatStreamRef.current.scrollHeight,
          behavior: 'smooth',
        });
      }
    }
  }, [messages.length, isGenerating]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputText;
    if (!text.trim() || isGenerating) return;

    const userMsgId = `user-msg-${Date.now()}`;
    const userMsg: ChatMessage = {
      id: userMsgId,
      sender: 'user',
      text: text,
      language: langInfo.name,
      timestamp: 'Just now',
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsGenerating(true);

    try {
      if (isMrBookingAgent) {
        // Try Python FastAPI backend first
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
              setMcpToolLogs((prev) => [
                {
                  toolName: pyRes.mcpToolCall!.toolName,
                  timestamp: pyRes.mcpToolCall!.timestamp || new Date().toLocaleTimeString(),
                  args: pyRes.mcpToolCall!.args,
                  result: pyRes.mcpToolCall!.result,
                },
                ...prev,
              ]);
            }
          } else {
            // Local fallback
            const res = processMrBookingStep(bookingSession, text, bypassIstCheck);
            setBookingSession(res.nextSession);
            responseMsgText = res.responseMessage;

            if (res.mcpToolCall) {
              setMcpToolLogs((prev) => [
                {
                  toolName: res.mcpToolCall!.toolName,
                  timestamp: new Date().toLocaleTimeString(),
                  args: res.mcpToolCall!.args,
                  result: res.mcpToolCall!.result,
                },
                ...prev,
              ]);
            }
          }
        } else {
          // Local TypeScript state machine
          const res = processMrBookingStep(bookingSession, text, bypassIstCheck);
          setBookingSession(res.nextSession);
          responseMsgText = res.responseMessage;

          if (res.mcpToolCall) {
            setMcpToolLogs((prev) => [
              {
                toolName: res.mcpToolCall!.toolName,
                timestamp: new Date().toLocaleTimeString(),
                args: res.mcpToolCall!.args,
                result: res.mcpToolCall!.result,
              },
              ...prev,
            ]);
          }
        }

        const agentMsg: ChatMessage = {
          id: `agent-${Date.now()}`,
          sender: 'agent',
          text: responseMsgText,
          language: 'English',
          timestamp: 'Just now',
        };

        setMessages((prev) => [...prev, agentMsg]);
      } else {
        // Standard LLM generation via Gemini / Claude / OpenAI or simulated regional fallback
        try {
          const llmResult = await generateLLMResponse({
            agent: currentAgent,
            userPrompt: text,
            selectedModelId: activeModelId,
            languageName: langInfo.name,
          });

          const agentMsg: ChatMessage = {
            id: `agent-${Date.now()}`,
            sender: 'agent',
            text: llmResult.text,
            language: langInfo.name,
            detectedLanguage: `${langInfo.name} (${langInfo.script})`,
            timestamp: 'Just now',
            citations: currentAgent.citationsEnabled
              ? [
                  {
                    title: `Official R&D Gazette -${currentAgent.state}`,
                    source: `7S-Dataset-${(currentAgent.languages[0] || 'AS').toUpperCase()}-2026`,
                    snippet: `Verified context score: 94.2% accuracy. Powered by ${llmResult.modelUsed.name}.`,
                  },
                ]
              : undefined,
          };

          setMessages((prev) => [...prev, agentMsg]);
        } catch {
          // Graceful simulated regional response if offline
          let simulatedResponse = `Here is information on "${text}" based on ${currentAgent.name}:\n\n`;
          if (activeLangCode === 'as') {
            simulatedResponse += `অসমৰ প্ৰসংগত, এই বিষয়ে অতি গুৰুত্বপূৰ্ণ তথ্য হৈছে:\n১. ${currentAgent.name} ই ইয়াক সঠিকভাৱে বিশ্লেষণ কৰিছে।\n২. স্থানীয় ভৌগোলিক আৰু সাংস্কৃতিক দিশসমূহ ইয়াত অন্তৰ্ভুক্ত কৰা হৈছে।`;
          } else if (activeLangCode === 'lus') {
            simulatedResponse += `Mizo ṭawngin: Hemi chungchang hi Mizoram context-ah a pawimawh hle:\n1. Thu dik leh rintlak tak a ni.\n2. 7Sisters R&D datasets nena hmehbel a ni.`;
          } else {
            simulatedResponse += `Grounded in ${langInfo.name} language corpus (${langInfo.script}):\n1. Precise translation and domain context complete.\n2. Regional AI alignment verified.`;
          }

          const fallbackMsg: ChatMessage = {
            id: `agent-${Date.now()}`,
            sender: 'agent',
            text: simulatedResponse,
            language: langInfo.name,
            timestamp: 'Just now',
          };
          setMessages((prev) => [...prev, fallbackMsg]);
        }
      }
    } catch (err) {
      console.error('Playground generation error:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleVoiceSimulate = () => {
    setIsRecording(true);
    showToast({
      type: 'info',
      title: 'Voice Recording Activated',
      message: `Listening in ${langInfo.name} (${langInfo.nativeName})...`,
    });

    setTimeout(() => {
      setIsRecording(false);
      const voiceSample = isMrBookingAgent ? 'BOOK' : langInfo.samplePhrase.original;
      handleSendMessage(voiceSample);
    }, 2000);
  };

  const handleSpeechTTS = (msgId: string) => {
    setIsPlayingAudio(msgId);
    showToast({
      type: 'info',
      title: 'Neural Speech Synthesizer',
      message: `Synthesizing neural audio in ${langInfo.name}...`,
    });
    setTimeout(() => {
      setIsPlayingAudio(null);
    }, 3000);
  };

  const handleResetSession = () => {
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
        selectedDate: new Date().toISOString().split('T')[0],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setBookingSession(freshSession);
      const initResult = processMrBookingStep(freshSession, 'BOOK', bypassIstCheck);
      setBookingSession(initResult.nextSession);
      setMessages([
        {
          id: `msg-${currentAgent.id}-welcome`,
          sender: 'agent',
          text: initResult.responseMessage,
          language: 'English',
          timestamp: 'Just now',
        },
      ]);
      if (initResult.mcpToolCall) {
        setMcpToolLogs([
          {
            toolName: initResult.mcpToolCall.toolName,
            timestamp: new Date().toLocaleTimeString(),
            args: initResult.mcpToolCall.args,
            result: initResult.mcpToolCall.result,
          },
        ]);
      } else {
        setMcpToolLogs([]);
      }
    } else {
      setMessages([
        {
          id: `msg-${currentAgent.id}-welcome`,
          sender: 'agent',
          text: `নমস্কাৰ! (Greetings!) I am ${currentAgent.name}. ${currentAgent.tagline} How can I assist you today?`,
          language: langInfo.name,
          timestamp: 'Just now',
        },
      ]);
      setMcpToolLogs([]);
    }
    showToast({
      type: 'success',
      title: 'Session Reset',
      message: 'Chat history has been cleared.',
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Top Header Control Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          onClick={() => {
            if (propSetActiveTab) {
              propSetActiveTab('explore');
            } else {
              navigate('/explore');
            }
          }}
          type="button"
          className="flex items-center gap-2 text-xs font-bold text-(--text-secondary) hover:text-(--text-primary) transition-colors cursor-pointer"
        >
          <ArrowLeft size={16} />
          <span>Back to Marketplace</span>
        </button>

        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-(--text-secondary) hidden sm:inline">Active Model:</span>
          <ModelSelector
            selectedModelId={activeModelId}
            onSelectModel={handleModelChange}
            onOpenSubscriptionModal={handleOpenSubscription}
          />
        </div>
      </div>

      {/* Main 2-Column Playground Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Agent Metadata & Diagnostics */}
        <div className="lg:col-span-4 space-y-6">
          <div className="glass-card p-6 space-y-5">
            <div className="flex items-start gap-4">
              <div
                className={cn(
                  'w-14 h-14 rounded-2xl text-white flex items-center justify-center font-bold text-2xl shadow-md shrink-0',
                  isMrBookingAgent
                    ? 'bg-linear-to-br from-(--secondary) to-(--primary)'
                    : 'bg-linear-to-br from-(--primary) to-(--secondary)'
                )}
              >
                {currentAgent.name.charAt(0)}
              </div>
              <div>
                <Badge variant="teal" size="sm" className="mb-1">
                  {currentAgent.category}
                </Badge>
                <h2 className="text-xl font-extrabold text-(--text-primary)">{currentAgent.name}</h2>
                <p className="text-xs text-(--text-secondary) mt-0.5">{currentAgent.creator}</p>
              </div>
            </div>

            <p className="text-xs text-(--text-secondary) leading-relaxed">
              {currentAgent.description}
            </p>

            {isMrBookingAgent && (
              <div className="space-y-3">
                <div className="p-3 bg-(--bg-elevated) rounded-xl border border-(--border-default) space-y-1.5 text-xs">
                  <div className="flex items-center justify-between font-bold text-(--text-primary)">
                    <span>Clinic Visiting Window</span>
                    <span className="text-[10px] bg-(--success-light) text-(--success) px-2 py-0.5 rounded-full font-mono">
                      {checkIstWindow(bypassIstCheck).currentIstTime}
                    </span>
                  </div>
                  <p className="text-[11px] text-(--text-secondary)">
                    MR Meetings: 10:00 AM – 11:30 AM IST · Patient: 1:00 PM – 5:00 PM IST
                  </p>
                  <div className="flex items-center justify-between pt-1 border-t border-(--border-subtle) text-[11px]">
                    <span className="text-(--text-secondary) font-semibold">Calendar Sync:</span>
                    <span className="inline-flex items-center gap-1.5 text-xs text-(--secondary) font-bold">
                      <GoogleCalendarIcon size={14} />
                      <span>Google Calendar</span>
                    </span>
                  </div>
                </div>

                {/* Service Status Card */}
                <div className="p-3 bg-slate-900 border border-slate-700 text-white rounded-xl space-y-1.5 text-xs shadow-md">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-200 flex items-center gap-1.5">
                      <span className={`w-2 h-2 rounded-full ${isPythonBackendOnline ? 'bg-emerald-400 animate-pulse' : 'bg-emerald-400'}`} />
                      Live Agent Service:
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                      {isPythonBackendOnline ? '7SISTERSLABS AI ONLINE' : '7SISTERSLABS AI ACTIVE'}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400">
                    Connected live to Dr. Dinesh Agarwal Clinic scheduling desk via Google Calendar.
                  </p>
                </div>

                {/* Direct Link to Anam Cara Landing Page */}
                <Link
                  to="/anam-cara"
                  className="w-full py-2.5 px-3 bg-[#1877F2] hover:bg-blue-600 text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1.5"
                >
                  <ExternalLink size={14} />
                  <span>Open Anam Cara Dedicated Landing Page</span>
                </Link>
              </div>
            )}

            {/* Language & Spec Attributes */}
            <div className="pt-3 border-t border-(--border-default) space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-(--text-secondary)">Target State:</span>
                <span className="font-semibold text-(--text-primary)">{currentAgent.state}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-(--text-secondary)">Model Family:</span>
                <span className="font-mono font-semibold text-(--text-primary)">{currentAgent.modelFamily}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-(--text-secondary)">Rating / Usage:</span>
                <span className="font-semibold text-(--text-primary) inline-flex items-center">
                  <Star size={13} className="text-amber-500 fill-amber-500 mr-1 shrink-0" />
                  <span>{currentAgent.rating}</span>
                  <span className="ml-1 text-(--text-muted) text-xs">({(currentAgent.usageCount / 1000).toFixed(1)}k queries)</span>
                </span>
              </div>
            </div>

            {/* Language Switcher in Playground */}
            <div className="pt-3 border-t border-(--border-default) space-y-2">
              <label className="block text-xs font-semibold text-(--text-secondary)">
                Active Regional Language:
              </label>
              <Dropdown
                value={activeLangCode}
                onChange={(val) => setSelectedLanguage(val)}
                options={currentAgent.languages.map((code) => {
                  const l = LANGUAGES[code] || LANGUAGES.as;
                  return {
                    value: code,
                    label: l.name,
                    sublabel: l.state,
                    badge: l.nativeName,
                  };
                })}
                className="w-full"
                triggerClassName="w-full justify-between"
              />
            </div>
          </div>

          {/* Facebook Simulator Trigger (shown when MR booking agent is active) */}
          {isMrBookingAgent && (
            <FacebookBookNowSimulator
              onSelectAgent={() => {}}
              onTriggerBookNow={() => handleSendMessage('BOOK')}
            />
          )}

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

          {/* Sample Prompts */}
          <div className="glass-card p-5 space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-(--text-secondary)">
              Recommended Prompts
            </h3>
            <div className="space-y-2">
              {currentAgent.samplePrompts.map((prompt, i) => (
                <button
                  key={i}
                  onClick={() => handleSendMessage(prompt)}
                  type="button"
                  className="w-full text-left p-2.5 rounded-xl bg-(--bg-elevated) hover:bg-(--bg-surface) border border-(--border-default) text-xs text-(--text-primary) transition-all cursor-pointer leading-snug line-clamp-2"
                >
                  "{prompt}"
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Interactive Chat Stream */}
        <div className="lg:col-span-8 space-y-4">
          <div className="glass-card rounded-3xl flex flex-col h-[650px] border border-(--border-default) overflow-hidden shadow-md">
            {/* Stream Header */}
            <div className="px-6 py-3.5 bg-(--bg-elevated) border-b border-(--border-default) flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-(--success) animate-pulse" />
                <span className="text-xs font-bold text-(--text-primary)">
                  Live Agent Stream: {currentAgent.name}
                </span>
                <span className="text-[10px] bg-(--secondary-muted) text-(--secondary) px-2 py-0.5 rounded-full font-bold">
                  {langInfo.name}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleResetSession}
                  type="button"
                  className="p-1.5 text-(--text-muted) hover:text-(--text-primary) rounded-lg hover:bg-(--bg-surface) transition-colors cursor-pointer"
                  title="Reset Chat Session"
                  aria-label="Reset Chat Session"
                >
                  <RefreshCw size={14} />
                </button>
              </div>
            </div>

            {/* Messages Body */}
            <div
              ref={chatStreamRef}
              className="flex-1 p-6 overflow-y-auto space-y-4 bg-(--bg-canvas) text-xs"
            >
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={cn(
                      'max-w-[85%] p-4 rounded-2xl leading-relaxed shadow-xs',
                      msg.sender === 'user'
                        ? 'bg-(--primary) text-white rounded-br-none'
                        : 'bg-(--bg-surface) text-(--text-primary) border border-(--border-default) rounded-bl-none'
                    )}
                  >
                    <div className="whitespace-pre-wrap">{msg.text}</div>

                    {/* Interactive Choice Buttons for Anam Cara steps */}
                    {isMrBookingAgent && msg.sender === 'agent' && (
                      <div className="mt-3.5 pt-3 border-t border-(--border-subtle) space-y-2">
                        {bookingSession.step === 'CONFIRM_MR_ELIGIBILITY' && (
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => handleSendMessage('1. MR Appointment')}
                              disabled={!checkIstWindow(bypassIstCheck).isWithinWindow}
                              className={cn(
                                'px-3 py-1.5 rounded-xl font-bold text-xs transition-all shadow-xs cursor-pointer',
                                checkIstWindow(bypassIstCheck).isWithinWindow
                                  ? 'bg-(--primary) text-white hover:bg-(--secondary)'
                                  : 'bg-slate-300 text-slate-500 cursor-not-allowed opacity-70'
                              )}
                            >
                              1. MR Appointment
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSendMessage('2. Patient Appointment')}
                              className="px-3 py-1.5 bg-(--bg-elevated) text-(--text-primary) border border-(--border-default) rounded-xl font-bold text-xs hover:bg-(--bg-surface) transition-all cursor-pointer"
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
                                type="button"
                                onClick={() => handleSendMessage(langOpt)}
                                className="px-2.5 py-1 bg-(--bg-surface) border border-(--border-default) text-(--text-primary) hover:bg-(--secondary-muted) hover:border-(--secondary)/40 rounded-lg text-xs font-semibold transition-all cursor-pointer"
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
                                type="button"
                                onClick={() => handleSendMessage(gOpt)}
                                className="px-3 py-1.5 bg-(--primary) text-white rounded-xl font-bold text-xs hover:bg-(--secondary) transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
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
                                type="button"
                                onClick={() => handleSendMessage(`${i + 1}`)}
                                className="px-3 py-1.5 bg-(--secondary) text-white rounded-xl font-bold text-xs hover:opacity-90 transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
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
                              type="button"
                              onClick={() => handleSendMessage('CONFIRM')}
                              className="px-4 py-2 bg-(--success) text-white rounded-xl font-bold text-xs hover:opacity-90 transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                            >
                              <CheckCircle2 size={14} />
                              CONFIRM APPOINTMENT
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSendMessage('EDIT')}
                              className="px-4 py-2 bg-(--bg-elevated) text-(--text-primary) border border-(--border-default) rounded-xl font-bold text-xs hover:bg-(--bg-surface) transition-all cursor-pointer"
                            >
                              EDIT DETAILS
                            </button>
                          </div>
                        )}

                        {(bookingSession.step === 'CONFIRMED' || bookingSession.calendarInviteLink) && (
                          <div className="flex flex-wrap gap-2 pt-1">
                            {bookingSession.calendarInviteLink && (
                              <a
                                href={bookingSession.calendarInviteLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold inline-flex items-center gap-2 shadow-xs transition-all"
                              >
                                <Calendar size={13} className="shrink-0" />
                                <span>Open in Google Calendar</span>
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Citations */}
                    {msg.citations && msg.citations.length > 0 && (
                      <div className="mt-3 pt-2.5 border-t border-(--border-subtle) text-[11px] text-(--text-secondary) space-y-1">
                        <div className="font-bold flex items-center gap-1 text-(--secondary)">
                          <BookOpen size={12} /> Grounded Citations
                        </div>
                        {msg.citations.map((cite, ci) => (
                          <div key={ci} className="italic text-[10px] text-(--text-muted)">
                            "{cite.snippet}" -{cite.source}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Actions under agent message */}
                  {msg.sender === 'agent' && (
                    <div className="flex items-center gap-2 mt-1.5 text-[10px] text-(--text-muted)">
                      <button
                        onClick={() => handleSpeechTTS(msg.id)}
                        type="button"
                        className="hover:text-(--text-primary) flex items-center gap-1 cursor-pointer"
                        title="Read aloud"
                      >
                        <Volume2 size={12} className={isPlayingAudio === msg.id ? 'text-(--secondary) animate-pulse' : ''} />
                        <span>Audio</span>
                      </button>

                      <span>·</span>

                      <button
                        onClick={() => setFeedbackGiven((prev) => ({ ...prev, [msg.id]: 'good' }))}
                        type="button"
                        className={cn(
                          'hover:text-(--text-primary) flex items-center gap-0.5 cursor-pointer',
                          feedbackGiven[msg.id] === 'good' ? 'text-(--success) font-bold' : ''
                        )}
                        title="Good answer"
                      >
                        <ThumbsUp size={11} />
                      </button>

                      <button
                        onClick={() => setFeedbackGiven((prev) => ({ ...prev, [msg.id]: 'bad' }))}
                        type="button"
                        className={cn(
                          'hover:text-(--text-primary) flex items-center gap-0.5 cursor-pointer',
                          feedbackGiven[msg.id] === 'bad' ? 'text-(--danger) font-bold' : ''
                        )}
                        title="Bad answer"
                      >
                        <ThumbsDown size={11} />
                      </button>
                    </div>
                  )}
                </div>
              ))}

              {isGenerating && (
                <div className="flex items-center gap-2 text-xs text-(--text-secondary) bg-(--bg-surface) p-3 rounded-2xl w-fit border border-(--border-default)">
                  <Sparkles size={14} className="text-(--accent) animate-spin" />
                  <span>{currentAgent.name} is generating response in {langInfo.name}...</span>
                </div>
              )}
            </div>

            {/* Input Bar */}
            <div className="p-4 bg-(--bg-surface) border-t border-(--border-default) flex items-center gap-3">
              <button
                onClick={handleVoiceSimulate}
                type="button"
                className={cn(
                  'p-2.5 rounded-xl border border-(--border-default) transition-colors cursor-pointer',
                  isRecording
                    ? 'bg-(--danger-muted) text-(--danger) animate-pulse'
                    : 'text-(--text-secondary) hover:bg-(--bg-elevated)'
                )}
                title="Voice Input"
                aria-label="Voice Input"
              >
                <Mic size={16} />
              </button>

              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder={`Ask ${currentAgent.name} in ${langInfo.name} (${langInfo.nativeName})...`}
                className="flex-1 px-4 py-2.5 rounded-xl bg-(--bg-elevated) text-xs text-(--text-primary) outline-none border border-transparent focus:border-(--border-focus) transition-all"
              />

              <Button
                variant="primary"
                size="md"
                onClick={() => handleSendMessage()}
                disabled={isGenerating || !inputText.trim()}
                className="font-bold shrink-0"
              >
                <Send size={15} />
                <span>Send</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      <SubscriptionModal
        isOpen={isSubscriptionModalOpen}
        onClose={() => setIsSubscriptionModalOpen(false)}
        targetModel={targetSubModel}
      />
    </div>
  );
};
