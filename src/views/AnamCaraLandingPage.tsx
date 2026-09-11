import React, { useState, useEffect, useRef } from 'react';
import type { ChatMessage, MrBookingSession, TabType } from '../types';
import { 
  processMrBookingStep, 
  DISPLAY_CALENDAR_ACCOUNT,
  CLINIC_NAME,
  createIcsCalendarDataUri, 
  createClinicMailtoLink,
  checkIstWindow
} from '../services/mrBookingService';
import { sendAgentStepToPythonBackend, checkPythonBackendHealth } from '../services/pythonBackendClient';
import { Logo } from '../components/Logo';
import { 
  Send, Mic, ShieldCheck, Clock, CheckCircle2, ArrowLeft, 
  MapPin, Building2, ChevronDown, ChevronUp, Download, Mail, RefreshCw, ExternalLink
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

  // Session state for Anam Cara (Patient Appointment Assistant)
  const [bookingSession, setBookingSession] = useState<MrBookingSession>(() => ({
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
  }));

  // MCP tool execution log
  const [mcpLogs, setMcpLogs] = useState<Array<{
    toolName: string;
    timestamp: string;
    args: Record<string, any>;
    result: Record<string, any>;
  }>>([]);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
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

  // Check Python backend health on mount & init session
  useEffect(() => {
    checkPythonBackendHealth().then(res => {
      setIsPythonBackendOnline(res.isOnline);
    });

    // Initialize initial greeting step
    const initResult = processMrBookingStep(bookingSession, 'BOOK', bypassIstCheck);
    setBookingSession(initResult.nextSession);

    if (initResult.mcpToolCall) {
      setMcpLogs([{
        toolName: initResult.mcpToolCall.toolName,
        timestamp: new Date().toLocaleTimeString(),
        args: initResult.mcpToolCall.args,
        result: initResult.mcpToolCall.result
      }]);
    }

    setMessages([{
      id: 'msg-init',
      sender: 'agent',
      text: initResult.responseMessage,
      language: 'English',
      timestamp: 'Just now'
    }]);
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
    <div className="min-h-screen bg-gradient-to-b from-[#f5fbfb] via-[#edf8f8] to-[#f6f7f0] text-slate-800 flex flex-col font-sans selection:bg-[#087E8B]/20 selection:text-[#0b2d34]">
      
      {/* Top Header Bar */}
      <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-md border-b border-teal-100 px-4 lg:px-8 py-3.5 shadow-sm">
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
            <div className="hidden sm:block border-l border-slate-700/60 pl-3">
              <span className="text-[10px] font-extrabold tracking-wider uppercase text-teal-400 block">
                {CLINIC_NAME}
              </span>
              <span className="text-xs font-semibold text-slate-300">
                Anam Cara Booking Portal
              </span>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex items-center gap-3">
            {onOpenPlayground && (
              <button
                onClick={onOpenPlayground}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-teal-900/60 hover:bg-teal-800/80 text-teal-200 rounded-xl transition-all border border-teal-700/60"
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
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-[#0A262E] hover:bg-[#0D323D] text-slate-200 rounded-xl transition-all border border-teal-900/60"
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
            <div className="bg-white/90 p-5 rounded-3xl border border-teal-100 space-y-4 shadow-lg shadow-teal-100/70">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-teal-600 to-[#063B45] text-white flex items-center justify-center font-bold text-xl shadow-lg">
                  <Building2 size={24} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{CLINIC_NAME}</h3>
                  <span className="text-[11px] text-teal-600 font-semibold flex items-center gap-1">
                    <MapPin size={11} /> Guwahati, Assam
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                Official automated appointment desk for Medical Representatives (MRs) and clinical consultation booking powered by Anam Cara.
              </p>

              <div className="space-y-2.5 text-xs text-slate-700 pt-3 border-t border-teal-100">
                <div className="grid grid-cols-[auto_1fr] gap-x-2 gap-y-1 items-start">
                  <span className="text-slate-600 font-medium">Calendar:</span>
                  <span className="font-mono text-teal-700 font-semibold bg-teal-50 px-2 py-0.5 rounded border border-teal-200 break-all">
                    {DISPLAY_CALENDAR_ACCOUNT}
                  </span>
                </div>

                <div className="grid grid-cols-[auto_1fr] gap-x-2 gap-y-1 items-start">
                  <span className="text-slate-500 font-medium">Booking Window:</span>
                  <span className="font-bold text-amber-700 font-mono flex items-center gap-1 break-words">
                    <Clock size={12} /> {CLINIC_HOURS}
                  </span>
                </div>

                <div className="grid grid-cols-[auto_1fr] gap-x-2 gap-y-1 items-start">
                  <span className="text-slate-500 font-medium">Timezone:</span>
                  <span className="font-semibold text-slate-800">Asia/Kolkata (IST)</span>
                </div>

                <div className="grid grid-cols-[auto_1fr] gap-x-2 gap-y-1 items-start">
                  <span className="text-slate-500 font-medium">Available Slots:</span>
                  <span className="text-slate-800 font-mono text-[11px] break-words">10:00, 10:30, 11:00, 11:30</span>
                </div>

                <div className="grid grid-cols-[auto_1fr] gap-x-2 gap-y-1 items-start">
                  <span className="text-slate-500 font-medium">Policy:</span>
                  <span className="text-emerald-700 font-semibold flex items-center gap-1 break-words">
                    <ShieldCheck size={12} /> 1 MR visit per company per month
                  </span>
                </div>
              </div>

              {/* Reset Session / Start Fresh Button */}
              <button
                onClick={handleResetSession}
                className="w-full py-2 px-3 text-xs font-semibold text-slate-300 bg-[#07191E] hover:bg-[#0D2D35] rounded-xl border border-teal-900/60 transition-all flex items-center justify-center gap-1.5"
              >
                <RefreshCw size={13} className="text-teal-400" />
                <span>Start Fresh Booking Session</span>
              </button>
            </div>

            {/* Live IST Check Toggle */}
            <div className="bg-white/90 p-4 rounded-3xl border border-teal-100 space-y-2 text-xs shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="font-bold text-slate-700">IST Booking Window Validation:</span>
                <button
                  onClick={() => setBypassIstCheck(!bypassIstCheck)}
                  className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-colors ${
                    bypassIstCheck ? 'bg-emerald-700 text-white' : 'bg-amber-600 text-white'
                  }`}
                >
                  {bypassIstCheck ? 'Active (Test Anytime)' : 'Strict 10-12 PM IST'}
                </button>
              </div>
              <p className="text-[10px] text-slate-600 leading-relaxed">
                {bypassIstCheck 
                  ? 'Testing mode enabled: Allows testing Anam Cara outside 10:00 AM - 12:00 PM IST.' 
                  : 'Strict mode: Enforces the real clinic 10:00 AM – 12:00 PM IST policy.'}
              </p>
            </div>

            {/* Quick Diagnostic / MCP Log Drawer (Optional) */}
            <div className="bg-white/90 p-4 rounded-3xl border border-teal-100 space-y-2.5 shadow-sm">
              <button 
                onClick={() => setShowMcpLogs(!showMcpLogs)}
                className="w-full flex items-center justify-between text-xs font-bold text-slate-700 hover:text-slate-900 transition-colors"
              >
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-teal-600" />
                  Calendar Tools Diagnostics ({mcpLogs.length})
                </span>
                {showMcpLogs ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </button>

              {showMcpLogs && (
                <div className="pt-2 border-t border-teal-950 space-y-2 max-h-48 overflow-y-auto pr-1">
                  {mcpLogs.length === 0 ? (
                    <p className="text-[11px] text-slate-400 italic">No tools called yet.</p>
                  ) : (
                    mcpLogs.map((log, idx) => (
                      <div key={idx} className="p-2 bg-[#06161B] rounded-xl border border-teal-900/30 text-[10px] font-mono space-y-0.5">
                        <div className="flex justify-between text-teal-300 font-bold">
                          <span>{log.toolName}</span>
                          <span className="text-slate-400">{log.timestamp}</span>
                        </div>
                        <div className="text-slate-400 truncate">Args: {JSON.stringify(log.args)}</div>
                        <div className="text-emerald-300 truncate">Result: {JSON.stringify(log.result)}</div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

          </div>

          {/* Right Column: Live Anam Cara Booking Agent Chat */}
          <div className="lg:col-span-8">
            
            <div className="bg-white/95 rounded-3xl p-5 sm:p-6 border border-teal-100 shadow-xl shadow-teal-100/70 flex flex-col h-[calc(100vh-13rem)] min-h-[540px] max-h-[760px] justify-between relative overflow-hidden">
              
              {/* Agent Session Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-teal-200">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-teal-500 to-[#087E8B] text-white flex items-center justify-center font-bold text-lg shadow-md">
                      AC
                    </div>
                    <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-400 border-2 border-white rounded-full animate-pulse" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-sm sm:text-base font-bold text-slate-800">Anam Cara</h2>
                      <span className="text-[10px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full border border-teal-200">
                        Official Booking Agent
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600">
                      Dr. Dinesh Agarwal Clinic · Secure calendar invite
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-1 text-[11px] font-bold font-mono rounded-lg border flex items-center gap-1.5 ${
                    isPythonBackendOnline 
                      ? 'bg-emerald-950/80 text-emerald-300 border-emerald-700' 
                      : 'bg-teal-950/80 text-teal-300 border-teal-800'
                  }`}>
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    {isPythonBackendOnline ? 'Python API: Online' : 'Client Engine: Active'}
                  </span>
                </div>
              </div>

              {/* Chat Message Stream */}
              <div ref={chatContainerRef} className="flex-1 overflow-y-auto py-4 space-y-4 pr-1">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    <div className="flex items-center gap-2 text-[10px] text-slate-400 mb-1">
                      <span>{msg.sender === 'user' ? 'You' : 'Anam Cara (Clinic Concierge)'}</span>
                      <span>{msg.timestamp}</span>
                    </div>

                    <div
                      className={`max-w-[90%] sm:max-w-[85%] p-4 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                        msg.sender === 'user'
                          ? 'bg-[#1877F2] text-white rounded-tr-none shadow-md'
                          : 'bg-[#06181E] border border-teal-900/60 text-slate-100 rounded-tl-none shadow-md'
                      }`}
                    >
                      <p className="whitespace-pre-line">{msg.text}</p>

                      {/* Interactive Step Buttons for Single-Click Booking */}
                      {msg.sender === 'agent' && (
                        <div className="mt-3 pt-3 border-t border-teal-900/40 space-y-2">
                          
                          {/* Step 1: MR vs Patient */}
                          {bookingSession.step === 'CONFIRM_MR_ELIGIBILITY' && (
                            <div className="flex flex-wrap gap-2">
                              <button
                                onClick={() => handleSendMessage('1. MR Appointment')}
                                disabled={!checkIstWindow(bypassIstCheck).isWithinWindow}
                                className={`px-3.5 py-2 rounded-xl font-bold text-xs transition-all shadow flex items-center gap-1.5 ${checkIstWindow(bypassIstCheck).isWithinWindow ? 'bg-[#1877F2] text-white hover:bg-blue-600' : 'bg-slate-300 text-slate-500 cursor-not-allowed opacity-70'}`}
                              >
                                <Building2 size={13} />
                                1. MR Appointment
                              </button>
                              <button
                                onClick={() => handleSendMessage('2. Patient Appointment')}
                                className="px-3.5 py-2 bg-[#0A262E] text-slate-200 rounded-xl font-bold text-xs hover:bg-[#0E3540] transition-all border border-teal-900/60"
                              >
                                2. Patient Appointment
                              </button>
                            </div>
                          )}

                          {/* Step 2: Language Selection */}
                          {bookingSession.step === 'SELECT_LANGUAGE' && (
                            <div className="space-y-1.5">
                              <span className="text-[11px] text-slate-400 font-semibold block">Select Preferred Language:</span>
                              <div className="flex flex-wrap gap-1.5">
                                {['1. English', '2. Assamese', '3. Hindi', '4. Mizo', '5. Manipuri', '6. Khasi', '7. Bengali'].map((langOpt, i) => (
                                  <button
                                    key={i}
                                    onClick={() => handleSendMessage(langOpt)}
                                    className="px-3 py-1.5 bg-[#0A262E] border border-teal-900/60 text-slate-200 hover:bg-teal-900/50 hover:border-teal-400 rounded-xl text-xs font-semibold transition-all"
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
                              <span className="text-[11px] text-slate-400 font-semibold block">Select Patient Gender:</span>
                              <div className="flex flex-wrap gap-2">
                                {['1. Male', '2. Female', '3. Transgender', '4. Other'].map((gOpt, i) => (
                                  <button
                                    key={i}
                                    onClick={() => handleSendMessage(gOpt)}
                                    className="px-3.5 py-1.5 bg-[#0A262E] border border-teal-900/60 text-slate-200 hover:bg-teal-900/50 hover:border-teal-400 rounded-xl text-xs font-semibold transition-all"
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
                              <span className="text-[11px] text-slate-400 font-semibold block">
                                Pick a 30-min Consultation Slot ({bookingSession.appointmentType === 'Patient' ? '1:00 PM - 5:00 PM IST' : '10:00 AM - 12:00 PM IST'}):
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
                                    className="px-3.5 py-2 bg-teal-600 text-white rounded-xl font-bold text-xs hover:bg-teal-500 transition-all shadow flex items-center gap-1.5"
                                  >
                                    <Clock size={13} />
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
                                className="px-4 py-2.5 bg-emerald-600 text-white rounded-xl font-bold text-xs hover:bg-emerald-500 transition-all shadow flex items-center gap-1.5"
                              >
                                <CheckCircle2 size={15} />
                                CONFIRM APPOINTMENT
                              </button>
                              <button
                                onClick={() => handleSendMessage('EDIT')}
                                className="px-4 py-2.5 bg-[#0A262E] text-slate-200 rounded-xl font-bold text-xs hover:bg-[#0E3540] transition-all border border-teal-900/60"
                              >
                                Edit Details
                              </button>
                            </div>
                          )}

                          {/* Step 5: Confirmed Booking Actions */}
                          {(bookingSession.step === 'CONFIRMED' || bookingSession.calendarInviteLink) && (
                            <div className="space-y-2.5 pt-1">
                              <div className="p-3 bg-emerald-950/70 border border-emerald-800/80 rounded-xl text-emerald-200 text-xs space-y-1">
                                <div className="font-bold flex items-center gap-1.5 text-emerald-300">
                                  <CheckCircle2 size={14} /> Appointment Confirmed!
                                </div>
                                <p className="text-[11px]">
                                  Scheduled with {CLINIC_NAME} in the private clinic calendar.
                                </p>
                              </div>

                              <div className="flex flex-wrap gap-2">
                                {bookingSession.calendarInviteLink && (
                                  <a
                                    href={bookingSession.calendarInviteLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold text-xs transition-all shadow flex items-center gap-1.5"
                                  >
                                    <ExternalLink size={13} />
                                    Open in Google Calendar
                                  </a>
                                )}

                                <a
                                  href={createIcsCalendarDataUri({
                                    fullName: bookingSession.fullName || 'Medical Representative',
                                    companyName: bookingSession.companyName || 'Pharma Co.',
                                    slotTime: bookingSession.selectedSlot || '10:00 AM IST',
                                    language: bookingSession.language || 'English',
                                    eventId: bookingSession.calendarEventId || 'anam-cara-event',
                                    age: bookingSession.age,
                                    gender: bookingSession.gender,
                                    email: bookingSession.email,
                                    phone: bookingSession.phone,
                                    appointmentType: bookingSession.appointmentType
                                  })}
                                  download="dr-dinesh-agarwal-appointment.ics"
                                  className="px-3.5 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-xl font-bold text-xs transition-all shadow flex items-center gap-1.5"
                                >
                                  <Download size={13} />
                                  Download Calendar Invite (.ics)
                                </a>

                                <a
                                  href={createClinicMailtoLink({
                                    fullName: bookingSession.fullName || 'Medical Representative',
                                    companyName: bookingSession.companyName || 'Pharma Co.',
                                    slotTime: bookingSession.selectedSlot || '10:00 AM IST',
                                    language: bookingSession.language || 'English',
                                    eventId: bookingSession.calendarEventId || 'anam-cara-event',
                                    age: bookingSession.age,
                                    gender: bookingSession.gender,
                                    email: bookingSession.email,
                                    phone: bookingSession.phone,
                                    appointmentType: bookingSession.appointmentType
                                  })}
                                  className="px-3.5 py-2 bg-[#0A262E] hover:bg-[#0E3540] text-slate-200 rounded-xl font-bold text-xs transition-all border border-teal-900/60 flex items-center gap-1.5"
                                >
                                  <Mail size={13} className="text-teal-400" />
                                  Email Clinic
                                </a>
                              </div>
                            </div>
                          )}

                        </div>
                      )}

                    </div>
                  </div>
                ))}

                {isGenerating && (
                  <div className="flex items-center gap-2 text-xs text-teal-400 italic p-2 bg-teal-950/40 rounded-xl max-w-xs border border-teal-900/50">
                    <RefreshCw size={14} className="animate-spin text-teal-400" />
                    <span>Anam Cara is updating calendar slots...</span>
                  </div>
                )}
              </div>

              {/* Chat Input Bar */}
              <div className="pt-3 border-t border-teal-900/50 flex items-center gap-2">
                <button
                  onClick={handleVoiceSimulate}
                  className={`p-3 rounded-xl transition-all ${
                    isRecording 
                      ? 'bg-[#F28C28] text-white animate-pulse' 
                      : 'text-slate-400 hover:text-white hover:bg-[#07191E]'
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
                  placeholder="Type your response (e.g. BOOK, Representative Name, Pharma Co., CONFIRM)..."
                  className="flex-1 px-4 py-3 bg-[#06181E] rounded-xl border border-teal-900/60 text-xs sm:text-sm font-medium text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500/40"
                />

                <button
                  onClick={() => handleSendMessage()}
                  disabled={!inputText.trim() || isGenerating}
                  className="px-4 py-3 bg-teal-600 hover:bg-teal-500 text-white rounded-xl font-bold text-xs shadow transition-all disabled:opacity-50 flex items-center gap-1.5"
                >
                  <Send size={16} />
                </button>
              </div>

            </div>

          </div>

        </div>

      </main>

      {/* Footer */}
      <footer className="border-t border-teal-950/80 bg-[#051216] py-4 px-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-slate-600">
          <span>Dr. Dinesh Agarwal Clinic &middot; Powered by 7SistersLab Anam Cara</span>
          <span>Calendar: <strong className="text-teal-700 font-mono">{DISPLAY_CALENDAR_ACCOUNT}</strong></span>
        </div>
      </footer>

    </div>
  );
};
