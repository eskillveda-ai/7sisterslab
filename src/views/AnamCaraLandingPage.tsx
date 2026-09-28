import React, { useState, useEffect, useRef } from 'react';
import type { ChatMessage, MrBookingSession, TabType } from '../types';
import { 
  processMrBookingStep, 
  CLINIC_NAME,
  checkIstWindow
} from '../services/mrBookingService';
import { sendAgentStepToPythonBackend, checkPythonBackendHealth } from '../services/pythonBackendClient';
import { Logo } from '../components/Logo';
import { GoogleCalendarIcon } from '../components/GoogleCalendarIcon';
import { 
  Send, Mic, ShieldCheck, Clock, CheckCircle2, ArrowLeft, 
  MapPin, Building2, ChevronDown, ChevronUp, RefreshCw, ExternalLink
} from 'lucide-react';

interface AnamCaraLandingPageProps {
  setActiveTab: (tab: TabType) => void;
  onOpenPlayground?: () => void;
}

const CLINIC_HOURS = '10:00 AM – 12:00 PM IST';

export const AnamCaraLandingPage: React.FC<AnamCaraLandingPageProps> = ({ 
  setActiveTab, 
  onOpenPlayground 
}) => {
  const [bypassIstCheck, setBypassIstCheck] = useState<boolean>(false);
  const [isPythonBackendOnline, setIsPythonBackendOnline] = useState<boolean>(false);
  const [showMcpLogs, setShowMcpLogs] = useState<boolean>(false);

  // Session state and initial greeting for Anam Cara (Patient Appointment Assistant)
  const [initData] = useState(() => {
    const rawSession: MrBookingSession = {
      sessionId: `anamcara-${Date.now()}`,
      senderId: 'facebook-cta-visitor',
      channel: 'messenger',
      step: 'TRIGGERED',
      language: 'English',
      appointmentType: 'Patient',
      fullName: '',
      companyName: '',
      selectedSlot: '',
      selectedDate: new Date().toISOString().substring(0, 10),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    const initResult = processMrBookingStep(rawSession, 'BOOK', false);
    return {
      session: initResult.nextSession,
      mcpLogs: initResult.mcpToolCall ? [{
        toolName: initResult.mcpToolCall.toolName,
        timestamp: new Date().toLocaleTimeString(),
        args: initResult.mcpToolCall.args,
        result: initResult.mcpToolCall.result
      }] : [],
      messages: [{
        id: 'msg-init',
        sender: 'agent' as const,
        text: initResult.responseMessage,
        language: 'English',
        timestamp: 'Just now'
      }]
    };
  });

  const [bookingSession, setBookingSession] = useState<MrBookingSession>(initData.session);
  const [mcpLogs, setMcpLogs] = useState<Array<{
    toolName: string;
    timestamp: string;
    args: Record<string, any>;
    result: Record<string, any>;
  }>>(initData.mcpLogs);
  const [messages, setMessages] = useState<ChatMessage[]>(initData.messages);
  const [inputText, setInputText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const chatContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    chatContainerRef.current?.scrollTo({
      top: chatContainerRef.current.scrollHeight,
      behavior: 'smooth'
    });
  }, [messages, isGenerating]);

  // Check Python backend health on mount
  useEffect(() => {
    checkPythonBackendHealth().then(res => {
      setIsPythonBackendOnline(res.isOnline);
    });
  }, []);

  const addAgentTextInstant = (text: string) => {
    const agentId = `agent-${Date.now()}`;
    setMessages(prev => [...prev, {
      id: agentId,
      sender: 'agent',
      text: text,
      language: 'English',
      timestamp: 'Just now'
    }]);
    setIsGenerating(false);
  };

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputText;
    if (!text.trim() || isGenerating) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: text,
      language: 'English',
      timestamp: 'Just now'
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsGenerating(true);

    try {
      let responseText = '';
      const pyHealth = await checkPythonBackendHealth();

      if (pyHealth.isOnline) {
        const pyRes = await sendAgentStepToPythonBackend(
          bookingSession.sessionId,
          text,
          bypassIstCheck,
          bookingSession
        );

        if (pyRes.isSuccess) {
          setBookingSession(pyRes.nextSession);
          responseText = pyRes.responseMessage;

          if (pyRes.mcpToolCall) {
            setMcpLogs(prev => [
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
          // Local fallback
          const fallbackRes = processMrBookingStep(bookingSession, text, bypassIstCheck);
          setBookingSession(fallbackRes.nextSession);
          responseText = fallbackRes.responseMessage;
        }
      } else {
        // Local engine
        const result = processMrBookingStep(bookingSession, text, bypassIstCheck);
        setBookingSession(result.nextSession);
        responseText = result.responseMessage;

        if (result.mcpToolCall) {
          setMcpLogs(prev => [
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

      addAgentTextInstant(responseText);
    } catch (err) {
      console.error('Error in Anam Cara step:', err);
      setIsGenerating(false);
    }
  };

  const handleVoiceSimulate = () => {
    setIsRecording(true);
    setTimeout(() => {
      setIsRecording(false);
      handleSendMessage('BOOK');
    }, 1800);
  };

  const handleResetSession = () => {
    const newSession: MrBookingSession = {
      sessionId: `anamcara-${Date.now()}`,
      senderId: 'facebook-cta-visitor',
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
    const initResult = processMrBookingStep(newSession, 'BOOK', bypassIstCheck);
    setBookingSession(initResult.nextSession);
    setMessages([{
      id: `msg-reset-${Date.now()}`,
      sender: 'agent',
      text: initResult.responseMessage,
      language: 'English',
      timestamp: 'Just now'
    }]);
  };

  return (
    <div className="min-h-screen bg-linear-to-b from-(--bg-canvas) via-(--bg-surface) to-(--bg-canvas) text-(--text-primary) flex flex-col font-sans selection:bg-(--secondary-muted) selection:text-(--primary)">
      
      {/* Top Header Bar */}
      <header className="sticky top-0 z-30 bg-(--bg-surface)/90 backdrop-blur-md border-b border-(--border-default) px-4 lg:px-8 py-3.5 shadow-xs">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          
          {/* Logo & Clinic Subtitle */}
          <div 
            onClick={() => {
              window.history.pushState({}, '', '/');
              setActiveTab('home');
            }} 
            className="flex items-center gap-3 cursor-pointer group"
          >
            <Logo variant="header" size="md" showTagline={false} />
            <div className="hidden sm:block border-l border-(--border-default) pl-3">
              <span className="text-[10px] font-extrabold tracking-wider uppercase text-(--secondary) block">
                {CLINIC_NAME}
              </span>
              <span className="text-xs font-semibold text-(--text-secondary)">
                Anam Cara Booking Portal
              </span>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex items-center gap-3">
            {onOpenPlayground && (
              <button
                onClick={onOpenPlayground}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-(--secondary-muted) hover:bg-(--secondary)/20 text-(--secondary) rounded-xl transition-all border border-(--secondary)/30 cursor-pointer"
              >
                <ExternalLink size={13} />
                <span>Open in Playground</span>
              </button>
            )}

            <button
              onClick={() => {
                window.history.pushState({}, '', '/explore');
                setActiveTab('explore');
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-(--primary) hover:bg-(--primary-hover) text-white rounded-xl transition-all border border-(--primary-hover) cursor-pointer"
            >
              <ArrowLeft size={14} />
              <span>Explore AI Agents</span>
            </button>
          </div>

        </div>
      </header>

      {/* Main Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-8 py-6 space-y-6">
        
        {/* Public booking page only; Facebook config details intentionally hidden */}

        {/* 2-Column Content Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Left Column: Clinic Scheduling Desk Details */}
          <div className="lg:col-span-4 space-y-5">
            
            {/* Clinic Card */}
            <div className="bg-(--bg-surface) p-5 rounded-3xl border border-(--border-default) space-y-4 shadow-lg text-(--text-primary)">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-linear-to-br from-teal-600 to-(--primary) text-white flex items-center justify-center font-bold text-xl shadow-lg">
                  <Building2 size={24} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-(--text-primary)">{CLINIC_NAME}</h3>
                  <span className="text-[11px] text-(--secondary) font-semibold flex items-center gap-1">
                    <MapPin size={11} /> Guwahati, Assam
                  </span>
                </div>
              </div>

              <p className="text-xs text-(--text-secondary) leading-relaxed">
                Official automated appointment desk for Medical Representatives (MRs) and clinical consultation booking powered by Anam Cara.
              </p>

              <div className="space-y-2.5 text-xs text-(--text-secondary) pt-3 border-t border-(--border-subtle)">
                <div className="grid grid-cols-[auto_1fr] gap-x-2 gap-y-1 items-center">
                  <span className="text-(--text-secondary) font-medium">Calendar:</span>
                  <span className="inline-flex items-center gap-1.5 font-semibold text-teal-800 bg-teal-50 px-2 py-0.5 rounded-lg border border-teal-200">
                    <GoogleCalendarIcon size={14} />
                    <span>Google Calendar</span>
                  </span>
                </div>

                <div className="grid grid-cols-[auto_1fr] gap-x-2 gap-y-1 items-start">
                  <span className="text-(--text-muted) font-medium">Booking Window:</span>
                  <span className="font-bold text-amber-700 font-mono flex items-center gap-1 wrap-break-word">
                    <Clock size={12} /> {CLINIC_HOURS}
                  </span>
                </div>

                <div className="grid grid-cols-[auto_1fr] gap-x-2 gap-y-1 items-start">
                  <span className="text-(--text-muted) font-medium">Timezone:</span>
                  <span className="font-semibold text-(--text-primary)">Asia/Kolkata (IST)</span>
                </div>

                <div className="grid grid-cols-[auto_1fr] gap-x-2 gap-y-1 items-start">
                  <span className="text-(--text-muted) font-medium">Available Slots:</span>
                  <span className="text-(--text-primary) font-mono text-[11px] wrap-break-word">10:00, 10:30, 11:00, 11:30</span>
                </div>

                <div className="grid grid-cols-[auto_1fr] gap-x-2 gap-y-1 items-start">
                  <span className="text-(--text-muted) font-medium">Policy:</span>
                  <span className="text-emerald-700 font-semibold flex items-center gap-1 wrap-break-word">
                    <ShieldCheck size={12} /> 1 MR visit per company per month
                  </span>
                </div>
              </div>

              {/* Reset Session / Start Fresh Button */}
              <button
                onClick={handleResetSession}
                className="w-full py-2 px-3 text-xs font-semibold text-(--text-secondary) bg-(--bg-elevated) hover:bg-(--bg-surface) rounded-xl border border-(--border-default) transition-all flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
              >
                <RefreshCw size={13} className="text-(--secondary)" />
                <span>Start Fresh Booking Session</span>
              </button>
            </div>

            {/* Live IST Check Toggle */}
            <div className="bg-(--bg-surface) p-4 rounded-3xl border border-(--border-default) space-y-2 text-xs shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="font-bold text-(--text-primary)">IST Booking Window Validation:</span>
                <button
                  onClick={() => setBypassIstCheck(!bypassIstCheck)}
                  className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-colors cursor-pointer ${
                    bypassIstCheck ? 'bg-emerald-700 text-white' : 'bg-amber-600 text-white'
                  }`}
                >
                  {bypassIstCheck ? 'Active (Test Anytime)' : 'Strict 10-12 PM IST'}
                </button>
              </div>
              <p className="text-[10px] text-(--text-secondary) leading-relaxed">
                {bypassIstCheck 
                  ? 'Testing mode enabled: Allows testing Anam Cara outside 10:00 AM-12:00 PM IST.' 
                  : 'Strict mode: Enforces the real clinic 10:00 AM – 12:00 PM IST policy.'}
              </p>
            </div>

            {/* Quick Diagnostic / MCP Log Drawer (Optional) */}
            <div className="bg-(--bg-surface) p-4 rounded-3xl border border-(--border-default) space-y-2.5 shadow-sm">
              <button 
                onClick={() => setShowMcpLogs(!showMcpLogs)}
                className="w-full flex items-center justify-between text-xs font-bold text-(--text-secondary) hover:text-(--text-primary) transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-(--secondary)" />
                  Calendar Tools Diagnostics ({mcpLogs.length})
                </span>
                {showMcpLogs ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </button>

              {showMcpLogs && (
                <div className="pt-2 border-t border-(--border-subtle) space-y-2 max-h-48 overflow-y-auto pr-1">
                  {mcpLogs.length === 0 ? (
                    <p className="text-[11px] text-(--text-muted) italic">No tools called yet.</p>
                  ) : (
                    mcpLogs.map((log, idx) => (
                      <div key={idx} className="p-2 bg-(--bg-elevated) rounded-xl border border-(--border-default) text-[10px] font-mono space-y-0.5">
                        <div className="flex justify-between text-(--secondary) font-bold">
                          <span>{log.toolName}</span>
                          <span className="text-(--text-muted)">{log.timestamp}</span>
                        </div>
                        <div className="text-(--text-secondary) truncate">Args: {JSON.stringify(log.args)}</div>
                        <div className="text-emerald-700 truncate font-semibold">Result: {JSON.stringify(log.result)}</div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

          </div>

          {/* Right Column: Live Anam Cara Booking Agent Chat */}
          <div className="lg:col-span-8">
            
            <div className="bg-(--bg-surface) rounded-3xl p-5 sm:p-6 border border-(--border-default) shadow-xl flex flex-col h-[calc(100vh-13rem)] min-h-135 max-h-190 justify-between relative overflow-hidden">
              
              {/* Agent Session Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-(--border-default)">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="w-10 h-10 rounded-2xl bg-linear-to-br from-teal-500 to-(--secondary) text-white flex items-center justify-center font-bold text-lg shadow-md">
                      AC
                    </div>
                    <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-400 border-2 border-white rounded-full animate-pulse" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-sm sm:text-base font-bold text-(--text-primary)">Anam Cara</h2>
                      <span className="text-[10px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full border border-teal-200">
                        Official Booking Agent
                      </span>
                    </div>
                    <p className="text-[11px] text-(--text-secondary)">
                      Dr. Dinesh Agarwal Clinic · Secure calendar invite
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-1 text-[11px] font-bold font-mono rounded-lg border flex items-center gap-1.5 shadow-xs ${
                    isPythonBackendOnline 
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                      : 'bg-teal-50 text-teal-800 border-teal-200'
                  }`}>
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    7SistersLabs AI Agent Online
                  </span>
                </div>
              </div>

              {/* Chat Message Stream-ChatGPT Light Mode */}
              <div ref={chatContainerRef} className="flex-1 overflow-y-auto py-4 space-y-5 pr-1">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    <div className="flex items-center gap-2 text-[10px] text-gray-400 mb-1 px-1">
                      <span className="font-semibold text-gray-500">{msg.sender === 'user' ? 'You' : 'Anam Cara'}</span>
                      <span>{msg.timestamp}</span>
                    </div>

                    <div
                      className={`max-w-[90%] sm:max-w-[85%] p-4 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                        msg.sender === 'user'
                          ? 'bg-(--primary) text-white rounded-tr-none shadow-xs'
                          : 'bg-(--bg-surface) border border-(--border-default) text-(--text-primary) rounded-tl-none shadow-xs'
                      }`}
                    >
                      <p className="whitespace-pre-line">{msg.text}</p>

                      {/* Interactive Step Buttons for Single-Click Booking-Light Mode (ChatGPT Style) */}
                      {msg.sender === 'agent' && (
                        <div className="mt-3.5 pt-3 border-t border-(--border-subtle) space-y-2.5">
                          
                          {/* Step 1: MR vs Patient */}
                          {bookingSession.step === 'CONFIRM_MR_ELIGIBILITY' && (
                            <div className="flex flex-wrap gap-2">
                              <button
                                onClick={() => handleSendMessage('1. MR Appointment')}
                                disabled={!checkIstWindow(bypassIstCheck).isWithinWindow}
                                className={`px-3.5 py-2 rounded-xl font-bold text-xs transition-all shadow-xs flex items-center gap-1.5 ${
                                  checkIstWindow(bypassIstCheck).isWithinWindow 
                                    ? 'bg-(--bg-elevated) border border-(--border-default) text-(--text-primary) hover:bg-(--bg-surface) hover:border-(--secondary) cursor-pointer' 
                                    : 'bg-(--bg-elevated) text-(--text-muted) border border-(--border-subtle) cursor-not-allowed opacity-70'
                                }`}
                              >
                                <Building2 size={13} className="text-(--secondary)" />
                                1. MR Appointment
                              </button>
                              <button
                                onClick={() => handleSendMessage('2. Patient Appointment')}
                                className="px-3.5 py-2 bg-(--primary) hover:bg-(--primary-hover) text-white rounded-xl font-bold text-xs transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                              >
                                <CheckCircle2 size={13} />
                                2. Patient Appointment
                              </button>
                            </div>
                          )}

                          {/* Step 2: Language Selection */}
                          {bookingSession.step === 'SELECT_LANGUAGE' && (
                            <div className="space-y-1.5">
                              <span className="text-[11px] text-(--text-secondary) font-semibold block">Select Preferred Language:</span>
                              <div className="flex flex-wrap gap-1.5">
                                {['1. English', '2. Assamese', '3. Hindi', '4. Mizo', '5. Manipuri', '6. Khasi', '7. Bengali'].map((langOpt, i) => (
                                  <button
                                    key={i}
                                    onClick={() => handleSendMessage(langOpt)}
                                    className="px-3 py-1.5 bg-(--bg-elevated) border border-(--border-default) text-(--text-secondary) hover:bg-(--bg-surface) hover:text-(--text-primary) hover:border-(--secondary) rounded-xl text-xs font-semibold transition-all shadow-xs cursor-pointer"
                                  >
                                    {langOpt}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Step 2b: Gender Selection for Patient */}
                          {bookingSession.step === 'COLLECT_GENDER' && (
                            <div className="space-y-1.5">
                              <span className="text-[11px] text-(--text-secondary) font-semibold block">Select Patient Gender:</span>
                              <div className="flex flex-wrap gap-2">
                                {['1. Male', '2. Female', '3. Transgender', '4. Other'].map((gOpt, i) => (
                                  <button
                                    key={i}
                                    onClick={() => handleSendMessage(gOpt)}
                                    className="px-3.5 py-1.5 bg-(--bg-elevated) border border-(--border-default) text-(--text-secondary) hover:bg-(--bg-surface) hover:text-(--text-primary) hover:border-(--secondary) rounded-xl text-xs font-semibold transition-all shadow-xs cursor-pointer"
                                  >
                                    {gOpt}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Step 3: Slot Selection */}
                          {bookingSession.step === 'SELECT_SLOT' && (
                            <div className="space-y-1.5">
                              <span className="text-[11px] text-(--text-secondary) font-semibold block">
                                Pick a 30-min Consultation Slot ({bookingSession.appointmentType === 'Patient' ? '1:00 PM-5:00 PM IST' : '10:00 AM-12:00 PM IST'}):
                              </span>
                              <div className="flex flex-wrap gap-2">
                                {(bookingSession.appointmentType === 'Patient' ? [
                                  '1. 1:00 PM IST', '2. 1:30 PM IST', '3. 2:00 PM IST', '4. 2:30 PM IST',
                                  '5. 3:00 PM IST', '6. 3:30 PM IST', '7. 4:00 PM IST', '8. 4:30 PM IST'
                                ] : [
                                  '1. 10:00 AM IST', '2. 10:30 AM IST', '3. 11:00 AM IST', '4. 11:30 AM IST'
                                ]).map((slot, i) => (
                                  <button
                                    key={i}
                                    onClick={() => handleSendMessage(`${i + 1}`)}
                                    className="px-3.5 py-2 bg-(--bg-elevated) border border-(--border-default) text-(--text-secondary) hover:bg-(--bg-surface) hover:text-(--text-primary) hover:border-(--secondary) rounded-xl font-semibold text-xs transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                                  >
                                    <Clock size={13} className="text-(--secondary)" />
                                    {slot}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Step 4: Review & Final Confirmation */}
                          {bookingSession.step === 'REVIEW_CONFIRMATION' && (
                            <div className="flex flex-wrap gap-2 pt-1">
                              <button
                                onClick={() => handleSendMessage('CONFIRM')}
                                className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
                              >
                                <CheckCircle2 size={15} />
                                CONFIRM APPOINTMENT
                              </button>
                              <button
                                onClick={() => handleSendMessage('EDIT')}
                                className="px-4 py-2.5 bg-(--bg-elevated) text-(--text-secondary) hover:bg-(--bg-surface) hover:text-(--text-primary) rounded-xl font-semibold text-xs transition-all border border-(--border-default) shadow-xs cursor-pointer"
                              >
                                Edit Details
                              </button>
                            </div>
                          )}

                          {/* Step 5: Confirmed Booking Actions */}
                          {(bookingSession.step === 'CONFIRMED' || bookingSession.calendarInviteLink) && (
                            <div className="space-y-3 pt-1">
                              <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-(--text-primary) text-xs space-y-1.5">
                                <div className="font-bold flex items-center gap-1.5 text-emerald-600">
                                  <CheckCircle2 size={15} className="text-emerald-500" /> Your appointment is confirmed!
                                </div>
                                <p className="text-[11px] text-(--text-secondary) leading-relaxed">
                                  Google Calendar invite created &middot; Clinic email sent.
                                </p>
                              </div>

                              <div className="flex flex-wrap gap-2.5">
                                {bookingSession.calendarInviteLink && (
                                  <a
                                    href={bookingSession.calendarInviteLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-xs transition-all shadow-xs flex items-center gap-1.5"
                                  >
                                    <GoogleCalendarIcon size={14} />
                                    Open Google Calendar
                                  </a>
                                )}
                              </div>
                            </div>
                          )}

                        </div>
                      )}

                    </div>
                  </div>
                ))}

                {isGenerating && (
                  <div className="flex items-center gap-2 text-xs text-(--text-secondary) italic p-2.5 bg-(--bg-elevated) rounded-xl max-w-xs border border-(--border-default)">
                    <RefreshCw size={14} className="animate-spin text-(--secondary)" />
                    <span>Anam Cara is updating calendar slots...</span>
                  </div>
                )}
              </div>

              {/* Chat Input Bar */}
              <div className="pt-3 border-t border-(--border-default) flex items-center gap-2">
                <button
                  onClick={handleVoiceSimulate}
                  className={`p-3 rounded-2xl transition-all cursor-pointer ${
                    isRecording 
                      ? 'bg-(--accent) text-black animate-pulse' 
                      : 'text-(--text-secondary) hover:text-(--text-primary) hover:bg-(--bg-elevated)'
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
                  placeholder="Type your response (e.g. 1, Patient Name, CONFIRM)..."
                  className="flex-1 px-4 py-3 bg-(--bg-elevated) rounded-2xl border border-(--border-default) text-xs sm:text-sm font-medium text-(--text-primary) placeholder:text-(--text-muted) focus:bg-(--bg-surface) focus:outline-none focus:ring-2 focus:ring-(--secondary)/20 focus:border-(--secondary) transition-all shadow-inner"
                />

                <button
                  onClick={() => handleSendMessage()}
                  disabled={!inputText.trim() || isGenerating}
                  className="px-4 py-3 bg-(--primary) hover:bg-(--primary-hover) text-white rounded-2xl font-bold text-xs shadow-xs transition-all disabled:opacity-40 flex items-center gap-1.5 cursor-pointer"
                >
                  <Send size={16} />
                </button>
              </div>

            </div>

          </div>

        </div>

      </main>

      {/* Footer */}
      <footer className="border-t border-(--border-default) bg-(--bg-surface) py-4 px-4 text-center text-xs text-(--text-muted)">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-(--text-secondary)">
          <span>Dr. Dinesh Agarwal Clinic &middot; Powered by 7SistersLabs Anam Cara</span>
          <span className="inline-flex items-center gap-1.5">
            <span>Target Calendar:</span>
            <span className="inline-flex items-center gap-1 font-semibold text-teal-800">
              <GoogleCalendarIcon size={14} />
              <span>Google Calendar (Connected)</span>
            </span>
          </span>
        </div>
      </footer>

    </div>
  );
};
