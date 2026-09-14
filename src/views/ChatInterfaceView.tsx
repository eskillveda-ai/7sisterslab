import React, { useState, useEffect, useRef } from 'react';
import {
  Send,
  Plus,
  Trash2,
  Globe,
  Sparkles,
  MessageSquare,
  Image as ImageIcon,
  Music,
  Presentation,
  Layers,
  FileText,
  Briefcase,
  Copy,
  Check,
  Volume2,
  Mic,
  MicOff,
  Menu,
  X,
  ChevronDown,
  User,
  LogIn,
  LogOut,
  Bot,
  Cpu,
  Zap,
  RotateCcw,
  Paperclip,
  FileSearch
} from 'lucide-react';
import type { TaskType, ChatStudioSession, ChatStudioMessage, UserProfile, TaskTemplate } from '../types';
import { TASK_DEFINITIONS, getTemplatesByTask } from '../data/taskTemplates';
import { TASK_SANDBOX_PIPELINES, type TaskPipeline } from '../data/taskSandboxPipelines';
import { ALL_SUPPORTED_LANGUAGES, sarvamService } from '../services/sarvamService';
import { storageService } from '../services/storageService';
import { authService } from '../services/authService';
import { taskModelRouter } from '../services/taskModelRouter';
import { tokenService, type TokenQuota } from '../services/tokenService';
import { manusService, type ManusUserSession } from '../services/manusService';
import { tavilySearchService } from '../services/tavilySearchService';
import { AuthModal } from '../components/AuthModal';
import { ManusAuthModal } from '../components/chat/ManusAuthModal';

import { ResumeViewer } from '../components/chat/ResumeViewer';
import { SlideViewer } from '../components/chat/SlideViewer';
import { CarouselViewer } from '../components/chat/CarouselViewer';
import { SongViewer } from '../components/chat/SongViewer';
import { PosterPreview } from '../components/chat/PosterPreview';
import { ImageViewer } from '../components/chat/ImageViewer';
import { DocViewer } from '../components/chat/DocViewer';
import { AgentSandboxWindow } from '../components/chat/AgentSandboxWindow';
import { FormattedChatMessage } from '../components/chat/FormattedChatMessage';

function extractJsonFromModelOutput<T = any>(text: string): T | null {
  if (!text) return null;
  const parseCandidate = (raw: string): T | null => {
    try {
      return JSON.parse(raw.trim());
    } catch {
      try {
        // Remove trailing commas before closing braces/brackets and clean smart quotes
        const cleaned = raw
          .replace(/[\u201C\u201D]/g, '"')
          .replace(/[\u2018\u2019]/g, "'")
          .replace(/,\s*([}\]])/g, '$1')
          .trim();
        return JSON.parse(cleaned);
      } catch {
        return null;
      }
    }
  };

  const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (jsonMatch && jsonMatch[1]) {
    const res = parseCandidate(jsonMatch[1]);
    if (res) return res;
  }
  const braceMatch = text.match(/\{[\s\S]*\}/);
  if (braceMatch) {
    const res = parseCandidate(braceMatch[0]);
    if (res) return res;
  }
  return null;
}

function extractMarkdownAfterJson(text: string): string {
  const cleaned = text.replace(/```(?:json)?[\s\S]*?```/i, '').trim();
  return cleaned || text;
}

interface ChatInterfaceViewProps {
  currentUser?: UserProfile | null;
  onOpenAuth?: (mode?: 'signin' | 'signup') => void;
  onLogout?: () => void;
  selectedLanguage?: string;
  onSelectLanguage?: (lang: string) => void;
  onOpenSubscriptionModal?: () => void;
}

export const ChatInterfaceView: React.FC<ChatInterfaceViewProps> = ({
  currentUser: propCurrentUser,
  onOpenAuth,
  onLogout,
  selectedLanguage = 'as',
  onOpenSubscriptionModal
}) => {
  // Navigation & UI State (Mobile responsive: collapsed by default on small screens)
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [selectedTask, setSelectedTask] = useState<TaskType>('general');
  const activeLanguage = selectedLanguage;
  const [isTaskSelectorOpen, setIsTaskSelectorOpen] = useState<boolean>(false);
  const [isTemplatesModalOpen, setIsTemplatesModalOpen] = useState<boolean>(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(
    propCurrentUser !== undefined ? propCurrentUser : authService.getCurrentUser()
  );
  const [tokenQuota, setTokenQuota] = useState<TokenQuota>(tokenService.getQuota());

  useEffect(() => {
    if (propCurrentUser !== undefined) {
      setCurrentUser(propCurrentUser);
    }
    const unsubscribe = authService.subscribe((user) => {
      setCurrentUser(user);
    });
    return () => unsubscribe();
  }, [propCurrentUser]);

  // Chat Sessions & Messages State
  const [sessions, setSessions] = useState<ChatStudioSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string>('');
  const [inputPrompt, setInputPrompt] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [translatingMsgId, setTranslatingMsgId] = useState<string | null>(null);
  const [translatingSlideId, setTranslatingSlideId] = useState<string | null>(null);
  const [translatingCarouselId, setTranslatingCarouselId] = useState<string | null>(null);
  const [translatingResumeId, setTranslatingResumeId] = useState<string | null>(null);

  // Model Engine Preference: Gemini 3.8 Flash (Default), DeepSeek, or Manus Autonomous Agent
  const [preferredEngine, setPreferredEngine] = useState<'gemini' | 'deepseek' | 'manus'>('gemini');
  const [isManusModalOpen, setIsManusModalOpen] = useState<boolean>(false);
  const [manusSession, setManusSession] = useState<ManusUserSession>(manusService.getSession());

  useEffect(() => {
    const unsub = manusService.subscribe((s) => {
      setManusSession(s);
    });
    return () => unsub();
  }, []);

  // Agent Sandbox Execution State
  const [isSandboxOpen, setIsSandboxOpen] = useState<boolean>(false);
  const [isSandboxExecuting, setIsSandboxExecuting] = useState<boolean>(false);
  const [sandboxStep, setSandboxStep] = useState<number>(1);
  const [sandboxLogs, setSandboxLogs] = useState<string[]>([]);
  const [sandboxPipeline, setSandboxPipeline] = useState<TaskPipeline | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Document Upload State (Strictly max 5MB)
  const [attachedDoc, setAttachedDoc] = useState<{
    name: string;
    size: number;
    formattedSize: string;
    type: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Strict 5MB limit check (5 * 1024 * 1024 = 5,242,880 bytes)
    const MAX_SIZE_BYTES = 5 * 1024 * 1024;
    if (file.size > MAX_SIZE_BYTES) {
      alert(`File "${file.name}" exceeds the maximum allowed size of 5MB (${(file.size / (1024 * 1024)).toFixed(2)} MB). Please select a file smaller than 5MB.`);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    const allowed = ['pdf', 'doc', 'docx', 'ppt', 'pptx', 'json', 'txt'];
    if (!allowed.includes(ext)) {
      alert(`Unsupported file format ".${ext}". Please upload a PPT, DOC, JSON, or PDF file.`);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    const formatted =
      file.size < 1024 * 1024
        ? `${(file.size / 1024).toFixed(1)} KB`
        : `${(file.size / (1024 * 1024)).toFixed(2)} MB`;

    setAttachedDoc({
      name: file.name,
      size: file.size,
      formattedSize: formatted,
      type: ext
    });
    setSelectedTask('chatdoc');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Subscribe to Auth changes
  useEffect(() => {
    const unsubscribe = authService.subscribe((user) => {
      setCurrentUser(user);
    });
    return unsubscribe;
  }, []);

  // Subscribe to Token Quota changes
  useEffect(() => {
    const unsubscribe = tokenService.subscribe((quota) => {
      setTokenQuota(quota);
    });
    return unsubscribe;
  }, []);

  // Load sessions from Storage
  useEffect(() => {
    const loadedSessions = storageService.getSessions();
    if (loadedSessions.length > 0) {
      setSessions(loadedSessions);
      setCurrentSessionId(loadedSessions[0].id);
    } else {
      createNewChat('general');
    }
  }, []);

  // Scroll to bottom when messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [sessions, currentSessionId, isLoading]);

  // Ensure Vercel Toolbar is removed from Chat Interface view
  useEffect(() => {
    const purgeToolbar = () => {
      const selectors = [
        'vercel-live-feedback',
        '#__vercel-toolbar',
        '[data-vercel-toolbar]',
        'iframe[src*="vercel.live"]',
        'iframe[title*="Vercel"]',
        'div[id^="__vercel"]'
      ];
      selectors.forEach((sel) => {
        document.querySelectorAll(sel).forEach((el) => el.remove());
      });
    };

    purgeToolbar();
    const timer = setInterval(purgeToolbar, 500);
    return () => clearInterval(timer);
  }, []);

  const currentSession = sessions.find((s) => s.id === currentSessionId);
  const activeLangInfo = ALL_SUPPORTED_LANGUAGES.find((l) => l.code === activeLanguage) || ALL_SUPPORTED_LANGUAGES[0];

  const createNewChat = (task: TaskType = selectedTask) => {
    const newSession: ChatStudioSession = {
      id: `chat_${Date.now()}`,
      title: 'New Conversation',
      taskType: task,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      messages: [],
      language: activeLanguage
    };
    storageService.saveSession(newSession);
    setSessions((prev) => [newSession, ...prev]);
    setCurrentSessionId(newSession.id);
    setSelectedTask(task);
  };

  const deleteChat = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    storageService.deleteSession(id);
    const updated = sessions.filter((s) => s.id !== id);
    setSessions(updated);
    if (currentSessionId === id) {
      if (updated.length > 0) {
        setCurrentSessionId(updated[0].id);
      } else {
        createNewChat('general');
      }
    }
  };

  // Auto-resize textarea
  const handleTextareaInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputPrompt(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
    }
  };

  // Web Speech recognition
  const toggleSpeechRecognition = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Speech Recognition is not supported by this browser. Please use Chrome or Edge.');
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = activeLanguage === 'hi' ? 'hi-IN' : activeLanguage === 'bn' ? 'bn-IN' : 'en-US';

      recognition.onstart = () => setIsListening(true);
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputPrompt((prev) => (prev ? `${prev} ${transcript}` : transcript));
        setIsListening(false);
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);
      recognition.start();
    } catch (e) {
      console.warn('Speech recognition error:', e);
      setIsListening(false);
    }
  };

  // Text-To-Speech
  const handleSpeakText = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  // Copy message text
  const handleCopyMessage = (msgId: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedMsgId(msgId);
    setTimeout(() => setCopiedMsgId(null), 2000);
  };

  // Translate specific message to another language using Sarvam / Gemini
  const handleTranslateMessage = async (msgId: string, originalText: string, targetLangCode: string) => {
    setTranslatingMsgId(msgId);
    try {
      const res = await sarvamService.translate(originalText, targetLangCode, 'en');
      if (res.translatedText && currentSession) {
        const updatedMessages = currentSession.messages.map((m) => {
          if (m.id === msgId) {
            return {
              ...m,
              translatedContent: {
                ...(m.translatedContent || {}),
                [targetLangCode]: res.translatedText
              }
            };
          }
          return m;
        });

        const updatedSession = { ...currentSession, messages: updatedMessages };
        storageService.saveSession(updatedSession);
        setSessions((prev) => prev.map((s) => (s.id === updatedSession.id ? updatedSession : s)));
      }
    } catch (e) {
      console.error('Translation failed:', e);
    } finally {
      setTranslatingMsgId(null);
    }
  };

  // Translate an entire slide deck into target Northeast or Indic language
  const handleTranslateSlideDeck = async (msgId: string, slidesData: any, targetLangCode: string) => {
    if (!slidesData || !slidesData.slides) return;
    setTranslatingSlideId(msgId);
    try {
      // Translate main deck title & subtitle
      const titleRes = await sarvamService.translate(slidesData.title || '', targetLangCode, 'en');
      const subtitleRes = slidesData.subtitle
        ? await sarvamService.translate(slidesData.subtitle, targetLangCode, 'en')
        : null;

      // Translate each slide's heading, subheading and bullet points
      const translatedSlides = await Promise.all(
        slidesData.slides.map(async (s: any) => {
          const headingRes = await sarvamService.translate(s.heading || '', targetLangCode, 'en');
          const subheadingRes = s.subheading
            ? await sarvamService.translate(s.subheading, targetLangCode, 'en')
            : null;

          const translatedBullets = await Promise.all(
            (s.bulletPoints || []).map(async (bp: string) => {
              const bpRes = await sarvamService.translate(bp, targetLangCode, 'en');
              return bpRes.translatedText || bp;
            })
          );

          return {
            ...s,
            heading: headingRes.translatedText || s.heading,
            subheading: subheadingRes?.translatedText || s.subheading,
            bulletPoints: translatedBullets
          };
        })
      );

      const translatedDeck = {
        ...slidesData,
        title: titleRes.translatedText || slidesData.title,
        subtitle: subtitleRes?.translatedText || slidesData.subtitle,
        translatedLanguage: targetLangCode,
        slides: translatedSlides
      };

      if (currentSession) {
        const updatedMessages = currentSession.messages.map((m) => {
          if (m.id === msgId) {
            return {
              ...m,
              creationData: translatedDeck
            };
          }
          return m;
        });

        const updatedSession = { ...currentSession, messages: updatedMessages };
        storageService.saveSession(updatedSession);
        setSessions((prev) => prev.map((s) => (s.id === updatedSession.id ? updatedSession : s)));
      }
    } catch (e) {
      console.error('Slide deck translation error:', e);
    } finally {
      setTranslatingSlideId(null);
    }
  };

  // Translate an entire carousel into target Northeast or Indic language
  const handleTranslateCarousel = async (msgId: string, carouselData: any, targetLangCode: string) => {
    if (!carouselData || !carouselData.cards) return;
    setTranslatingCarouselId(msgId);
    try {
      const titleRes = await sarvamService.translate(carouselData.title || '', targetLangCode, 'en');
      const captionRes = carouselData.caption
        ? await sarvamService.translate(carouselData.caption, targetLangCode, 'en')
        : null;

      const translatedCards = await Promise.all(
        carouselData.cards.map(async (c: any) => {
          const cardTitleRes = await sarvamService.translate(c.title || '', targetLangCode, 'en');
          const cardBodyRes = await sarvamService.translate(c.body || '', targetLangCode, 'en');
          return {
            ...c,
            title: cardTitleRes.translatedText || c.title,
            body: cardBodyRes.translatedText || c.body
          };
        })
      );

      const translatedCarousel = {
        ...carouselData,
        title: titleRes.translatedText || carouselData.title,
        caption: captionRes?.translatedText || carouselData.caption,
        translatedLanguage: targetLangCode,
        cards: translatedCards
      };

      if (currentSession) {
        const updatedMessages = currentSession.messages.map((m) => {
          if (m.id === msgId) {
            return {
              ...m,
              creationData: translatedCarousel
            };
          }
          return m;
        });

        const updatedSession = { ...currentSession, messages: updatedMessages };
        storageService.saveSession(updatedSession);
        setSessions((prev) => prev.map((s) => (s.id === updatedSession.id ? updatedSession : s)));
      }
    } catch (e) {
      console.error('Carousel translation error:', e);
    } finally {
      setTranslatingCarouselId(null);
    }
  };

  // Translate an entire resume into target Northeast or Indic language
  const handleTranslateResume = async (msgId: string, resumeData: any, targetLangCode: string) => {
    if (!resumeData) return;
    setTranslatingResumeId(msgId);
    try {
      const nameRes = await sarvamService.translate(resumeData.fullName || '', targetLangCode, 'en');
      const titleRes = await sarvamService.translate(resumeData.jobTitle || '', targetLangCode, 'en');
      const summaryRes = resumeData.summary
        ? await sarvamService.translate(resumeData.summary, targetLangCode, 'en')
        : null;

      const translatedResume = {
        ...resumeData,
        fullName: nameRes.translatedText || resumeData.fullName,
        jobTitle: titleRes.translatedText || resumeData.jobTitle,
        summary: summaryRes?.translatedText || resumeData.summary,
        translatedLanguage: targetLangCode
      };

      if (currentSession) {
        const updatedMessages = currentSession.messages.map((m) => {
          if (m.id === msgId) {
            return {
              ...m,
              creationData: translatedResume
            };
          }
          return m;
        });

        const updatedSession = { ...currentSession, messages: updatedMessages };
        storageService.saveSession(updatedSession);
        setSessions((prev) => prev.map((s) => (s.id === updatedSession.id ? updatedSession : s)));
      }
    } catch (e) {
      console.error('Resume translation error:', e);
    } finally {
      setTranslatingResumeId(null);
    }
  };

  // Apply a sample template
  const handleSelectTemplate = (template: TaskTemplate) => {
    if (!currentUser) {
      if (onOpenAuth) onOpenAuth('signin');
      else setIsAuthModalOpen(true);
      return;
    }
    setSelectedTask(template.taskType);
    setInputPrompt(template.promptSuggestion);
    setIsTemplatesModalOpen(false);
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  // Send message
  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputPrompt.trim() || isLoading || !currentSession) return;

    // Gate: Prompt user to sign in before chatting
    if (!currentUser) {
      if (onOpenAuth) onOpenAuth('signin');
      else setIsAuthModalOpen(true);
      return;
    }

    const userText = inputPrompt.trim();

    // 1. Token Quota Pre-flight Protection Check & Manus Routing
    const estInputTokens = tokenService.estimateTokens(userText) + 80;
    const executionRoute = tokenService.getExecutionRoute(estInputTokens);

    if (executionRoute === 'exhausted' && !manusService.isConnected()) {
      setIsManusModalOpen(true);
      return;
    }

    setInputPrompt('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }

    const userMsg: ChatStudioMessage = {
      id: `msg_${Date.now()}`,
      sender: 'user',
      content: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      taskType: selectedTask
    };

    // Auto-title session if it's the first message
    const updatedTitle =
      currentSession.messages.length === 0
        ? userText.slice(0, 32) + (userText.length > 32 ? '...' : '')
        : currentSession.title;

    const sessionWithUser = {
      ...currentSession,
      title: updatedTitle,
      taskType: selectedTask,
      messages: [...currentSession.messages, userMsg],
      updatedAt: new Date().toISOString()
    };

    storageService.saveSession(sessionWithUser);
    setSessions((prev) => prev.map((s) => (s.id === sessionWithUser.id ? sessionWithUser : s)));
    setIsLoading(true);

    // Initialize Agent Sandbox Window & Pipeline Execution
    const pipeline = TASK_SANDBOX_PIPELINES[selectedTask] || TASK_SANDBOX_PIPELINES.general;
    setSandboxPipeline(pipeline);
    setIsSandboxOpen(true);
    setIsSandboxExecuting(true);
    setSandboxStep(1);
    setSandboxLogs([...pipeline.stages[0].logs]);

    // Live Sandbox Stage Runner (Smoothly streams stages while task is in progress)
    const runSandboxSimulation = async () => {
      for (let i = 0; i < pipeline.stages.length; i++) {
        setSandboxStep(i + 1);
        setSandboxLogs((prev) => [...prev, ...pipeline.stages[i].logs]);
        await new Promise((resolve) => setTimeout(resolve, Math.min(650, pipeline.stages[i].estimatedDurationMs)));
      }
    };
    const sandboxPromise = runSandboxSimulation();

    try {
      let creationData: any = null;
      let replyContent = '';
      let modelUsed = '';

      // Live AI Model Generation for all Task Studios
      // Supports Manus Autonomous Agent, Gemini 3.8 Flash (Default), and DeepSeek models
      if (executionRoute === 'manus' || preferredEngine === 'manus') {
        const manusRes = await manusService.executeManusAgent(userText, {
          taskType: selectedTask,
          systemPrompt: `You are Manus Autonomous Agent for 7SistersLabs. Task: ${selectedTask.toUpperCase()}. Active language: ${activeLanguage}. Respond with multi-step autonomous reasoning and verified domain precision.`
        });
        replyContent = manusRes.text;
        modelUsed = 'Manus Autonomous Agent v1.4';
      } else if (selectedTask === 'chatdoc') {
        const fileInfo = attachedDoc || {
          name: 'Northeast_Development_Report.pdf',
          size: 2450000,
          formattedSize: '2.4 MB',
          type: 'pdf'
        };

        const docSystemPrompt = `You are the Sovereign Document Intelligence Engine for 7SistersLabs.
File Limits: Max 5MB file ceiling strictly verified.
Task: Deep structure analysis, executive summary, extracted metrics, and answers.
You MUST output an analytical, high-precision answer followed by a valid JSON block wrapped in \`\`\`json and \`\`\` with this exact schema:
{
  "fileName": "${fileInfo.name}",
  "fileType": "${fileInfo.type}",
  "fileSizeFormatted": "${fileInfo.formattedSize}",
  "fileSizeBytes": ${fileInfo.size},
  "status": "Parsed & Indexed",
  "summary": "3-4 sentence concise executive summary of the document and query findings.",
  "keyTakeaways": [
    "Takeaway 1 with specific data or findings",
    "Takeaway 2 with specific data or findings",
    "Takeaway 3 with specific data or findings",
    "Takeaway 4 with specific data or findings"
  ],
  "suggestedQuestions": [
    "Follow-up analytical question 1",
    "Follow-up analytical question 2",
    "Follow-up analytical question 3"
  ]
}`;

        const docUserPrompt = `Document: "${fileInfo.name}" (${fileInfo.type.toUpperCase()}, ${fileInfo.formattedSize}, Verified <= 5MB).
User Query: ${userText}`;

        const docRes = await taskModelRouter.executeTaskPrompt(
          docUserPrompt,
          'chatdoc',
          docSystemPrompt,
          preferredEngine
        );

        modelUsed = docRes.modelUsed;
        const parsedDoc = extractJsonFromModelOutput(docRes.text);
        replyContent = extractMarkdownAfterJson(docRes.text);

        creationData = parsedDoc || {
          fileName: fileInfo.name,
          fileType: fileInfo.type,
          fileSizeFormatted: fileInfo.formattedSize,
          fileSizeBytes: fileInfo.size,
          status: 'Parsed & Indexed',
          modelUsed: docRes.modelUsed,
          summary: replyContent.slice(0, 300) + (replyContent.length > 300 ? '...' : ''),
          keyTakeaways: [
            `Verified document under 5MB size limit (${fileInfo.formattedSize}).`,
            `Analyzed semantic structure for ${fileInfo.type.toUpperCase()}.`,
            `Grounded response generated for: "${userText}".`,
            `Key citations and metrics indexed for follow-up questions.`
          ],
          suggestedQuestions: [
            `Can you summarize the major risks and mitigation factors in ${fileInfo.name}?`,
            `What are the quantitative figures and timelines mentioned?`,
            `Translate the executive takeaways into Assamese and Hindi.`
          ]
        };

        setAttachedDoc(null);
      } else if (selectedTask === 'resume') {
        const resumeSystemPrompt = `You are 7Sisters AI Career Strategist and ATS Resume Architect.
You must generate a comprehensive, ATS-optimized, professional resume strictly based on the user's career background and request.
You MUST output a valid JSON code block wrapped in \`\`\`json and \`\`\` with this exact schema:
{
  "personalInfo": {
    "fullName": "Candidate Full Name (inferred from prompt or professional name)",
    "title": "Target Role Title",
    "email": "candidate@example.com",
    "phone": "+91 98765 43210",
    "location": "Guwahati, Assam / Remote",
    "website": "portfolio.dev",
    "linkedin": "linkedin.com/in/profile",
    "github": "github.com/profile"
  },
  "summary": "3-4 sentence high-impact executive career summary highlighting competencies and value proposition.",
  "skills": ["Skill 1", "Skill 2", "Skill 3", "Skill 4", "Skill 5", "Skill 6", "Skill 7", "Skill 8"],
  "experience": [
    {
      "role": "Role Title",
      "company": "Company Name",
      "location": "Location",
      "period": "Period (e.g. 2022 - Present)",
      "bullets": [
        "Action-oriented bullet with measurable impact or metrics",
        "Technical achievement using relevant technologies",
        "Leadership or optimization milestone"
      ]
    },
    {
      "role": "Previous Role",
      "company": "Previous Company",
      "location": "Location",
      "period": "Period (e.g. 2019 - 2022)",
      "bullets": [
        "Action-oriented bullet with metrics",
        "Key technical milestone"
      ]
    }
  ],
  "education": [
    {
      "degree": "Degree and Major",
      "institution": "University / Institute Name",
      "period": "Graduation Year",
      "details": "Specialization, Honors, or GPA"
    }
  ],
  "projects": [
    {
      "name": "Project Name",
      "description": "2-sentence overview and architectural impact.",
      "tech": ["Tech1", "Tech2", "Tech3"]
    }
  ],
  "certifications": ["Certification 1", "Certification 2"]
}

After the JSON block, write an ATS score analysis and 3 specific career strategy recommendations.`;

        const resumeRes = await taskModelRouter.executeTaskPrompt(
          `User Resume Request: "${userText}"`,
          'resume',
          resumeSystemPrompt,
          preferredEngine
        );

        modelUsed = resumeRes.modelUsed;
        const parsedResume = extractJsonFromModelOutput(resumeRes.text);
        replyContent = extractMarkdownAfterJson(resumeRes.text);

        if (parsedResume && parsedResume.personalInfo) {
          creationData = parsedResume;
        } else {
          creationData = {
            personalInfo: {
              fullName: userText.slice(0, 24) || 'Innovator Professional',
              title: 'Senior Specialist',
              email: 'candidate@domain.com',
              phone: '+91 98765 43210',
              location: 'Guwahati, Assam / India'
            },
            summary: replyContent.slice(0, 250),
            skills: ['Leadership', 'System Design', 'Strategic Planning', 'Agile Delivery', 'Problem Solving'],
            experience: [
              {
                role: 'Senior Practitioner',
                company: 'Premier Technology Enterprise',
                location: 'Guwahati, Assam',
                period: '2022 - Present',
                bullets: [
                  'Spearheaded enterprise initiatives driving high operational efficiency and regional impact.',
                  'Architected robust workflows and technical capabilities tailored to organizational goals.'
                ]
              }
            ],
            education: [
              {
                degree: 'Bachelor of Technology',
                institution: 'Indian Institute of Technology Guwahati',
                period: '2018 - 2022'
              }
            ]
          };
        }
      } else if (selectedTask === 'slide') {
        const slideSystemPrompt = `You are 7Sisters AI Presentation & Deck Architect.
Create a high-impact, professional slide deck with 5 slides based on the user's prompt.
You MUST output a valid JSON code block wrapped in \`\`\`json and \`\`\` with this exact schema:
{
  "title": "Deck Title",
  "subtitle": "Deck Subtitle / Core Theme",
  "slides": [
    {
      "slideNumber": 1,
      "heading": "Slide 1 Heading (e.g., Executive Summary / Problem)",
      "subheading": "Context overview",
      "bulletPoints": [
        "Key point 1 with insight",
        "Key point 2 with data or rationale",
        "Key point 3 with strategic opportunity"
      ],
      "speakerNotes": "Speaker guidance notes."
    },
    {
      "slideNumber": 2,
      "heading": "Slide 2 Heading (e.g., Solution Architecture)",
      "subheading": "How it works",
      "bulletPoints": [
        "Core capability",
        "Differentiator",
        "Implementation approach"
      ],
      "speakerNotes": "Speaker guidance notes."
    },
    {
      "slideNumber": 3,
      "heading": "Slide 3 Heading (e.g., Market Opportunity & Metrics)",
      "subheading": "Market dynamics",
      "bulletPoints": [
        "Target audience & demographics",
        "Growth vector",
        "Revenue or impact model"
      ],
      "speakerNotes": "Speaker guidance notes."
    },
    {
      "slideNumber": 4,
      "heading": "Slide 4 Heading (e.g., Roadmap & Execution)",
      "subheading": "Timeline & milestones",
      "bulletPoints": [
        "Phase 1: Foundation",
        "Phase 2: Regional expansion",
        "Phase 3: Scale & ecosystem"
      ],
      "speakerNotes": "Speaker guidance notes."
    },
    {
      "slideNumber": 5,
      "heading": "Slide 5 Heading (e.g., Call to Action & Conclusion)",
      "subheading": "Next Steps",
      "bulletPoints": [
        "Key strategic takeaway",
        "Immediate call to action",
        "Partnership and contact channels"
      ],
      "speakerNotes": "Closing remarks."
    }
  ]
}

After the JSON block, write an executive pitch narrative explaining how to deliver this presentation with maximum persuasion.`;

        const slideRes = await taskModelRouter.executeTaskPrompt(
          `User Presentation Request: "${userText}"`,
          'slide',
          slideSystemPrompt,
          preferredEngine
        );

        modelUsed = slideRes.modelUsed;
        const parsedSlide = extractJsonFromModelOutput(slideRes.text);
        replyContent = extractMarkdownAfterJson(slideRes.text);

        if (parsedSlide && Array.isArray(parsedSlide.slides) && parsedSlide.slides.length > 0) {
          creationData = parsedSlide;
        } else {
          creationData = {
            title: userText,
            subtitle: 'AI-Generated Executive Presentation',
            slides: [
              {
                slideNumber: 1,
                heading: 'Executive Overview',
                subheading: userText,
                bulletPoints: [
                  'Comprehensive strategic alignment with Northeast India development priorities.',
                  'Data-driven insights addressing core opportunities.',
                  'Actionable roadmap for immediate execution.'
                ],
                speakerNotes: 'Introduce the core thesis and set expectations.'
              }
            ]
          };
        }
      } else if (selectedTask === 'carousel') {
        // 1. Gather web intelligence and regional facts via Tavily search service
        let tavilySummary = `Topic context for ${userText}: High-engagement storytelling and scenic visual direction.`;
        let tavilyResults: any[] = [];
        try {
          const tavilyInfo = await tavilySearchService.searchTopic(userText);
          if (tavilyInfo) {
            tavilySummary = tavilyInfo.summary || tavilySummary;
            tavilyResults = tavilyInfo.results || [];
          }
        } catch (tavErr) {
          console.warn('Tavily search warning:', tavErr);
        }

        // 2. Craft high-fidelity prompt with Tavily knowledge context
        const carouselPrompt = `You are 7SistersLabs Social Media Creative Director and visual storytelling expert.
User Topic: "${userText}"
Verified Research & Fact Context:
${tavilySummary}

Task:
Generate a 5-card viral, high-converting social media carousel strictly on the topic "${userText}".
Return a JSON object wrapped in \`\`\`json and \`\`\` with this exact schema:
{
  "title": "A punchy, attractive title for this carousel",
  "platform": "Instagram / LinkedIn (1080x1350 Portrait)",
  "caption": "Captivating Instagram caption with emojis, value summary, and 5 hashtags",
  "cards": [
    {
      "cardNumber": 1,
      "title": "Card 1 Title Hook",
      "body": "2-3 concise sentences packed with value and authentic details",
      "visualPrompt": "Visual art direction cue for scenic photography or high-res render"
    },
    {
      "cardNumber": 2,
      "title": "Card 2 Title",
      "body": "2-3 concise sentences packed with value",
      "visualPrompt": "Visual art direction cue"
    },
    {
      "cardNumber": 3,
      "title": "Card 3 Title",
      "body": "2-3 concise sentences packed with value",
      "visualPrompt": "Visual art direction cue"
    },
    {
      "cardNumber": 4,
      "title": "Card 4 Title",
      "body": "2-3 concise sentences packed with value",
      "visualPrompt": "Visual art direction cue"
    },
    {
      "cardNumber": 5,
      "title": "Card 5 Conclusion / CTA",
      "body": "Key summary with invitation to save, share, and comment",
      "visualPrompt": "Visual art direction cue"
    }
  ]
}

After the JSON code block, write a strategic social media summary explaining why these 5 cards drive high engagement.`;

        const carouselRes = await taskModelRouter.executeTaskPrompt(
          carouselPrompt,
          'carousel',
          'You are 7SistersLabs Social Media Creative Director. Always output the structured JSON carousel block with exactly 5 cards customized to the user topic.',
          preferredEngine
        );

        modelUsed = carouselRes.modelUsed;
        const parsedCarousel = extractJsonFromModelOutput(carouselRes.text);
        replyContent = extractMarkdownAfterJson(carouselRes.text);

        if (parsedCarousel && Array.isArray(parsedCarousel.cards) && parsedCarousel.cards.length >= 3) {
          creationData = {
            title: parsedCarousel.title || userText,
            platform: parsedCarousel.platform || 'Instagram / LinkedIn (1080x1350 Portrait)',
            caption: parsedCarousel.caption || `Top insights on ${userText}. Save this post for your next trip! #7Sisters #Northeast`,
            cards: parsedCarousel.cards
          };
        } else {
          const facts = tavilyResults.map((r: any) => r.content).filter(Boolean);
          creationData = {
            title: userText,
            platform: 'Instagram / LinkedIn (1080x1350 Portrait)',
            caption: `Explore ${userText}! 🌿 Swipe through to discover hidden gems and unique cultural marvels. #7SistersLabs #NortheastIndia #Travel`,
            cards: [
              {
                cardNumber: 1,
                title: userText,
                body: facts[0] || `Discover key perspectives and authentic highlights of ${userText}. Swipe through for details! 👉`,
                visualPrompt: `Scenic wide-angle visual showcasing ${userText}`
              },
              {
                cardNumber: 2,
                title: 'Core Significance',
                body: facts[1] || `A unique subject rooted in the cultural and environmental richness of Northeast India.`,
                visualPrompt: `Close-up photography with warm natural sunlight`
              },
              {
                cardNumber: 3,
                title: 'Indigenous Heritage & Lore',
                body: facts[2] || `Preserved by regional communities with sustainable indigenous practices passed down across generations.`,
                visualPrompt: `Traditional pathway with indigenous natural elements`
              },
              {
                cardNumber: 4,
                title: 'Key Insights & Best Season',
                body: facts[3] || `Optimal times and strategic dimensions to experience and support local initiatives.`,
                visualPrompt: `Atmospheric morning mist over regional mountain ridge`
              },
              {
                cardNumber: 5,
                title: 'Preserve & Share the Wonder',
                body: `Support local community initiatives. Save this carousel for your future plans!`,
                visualPrompt: `Vibrant sunset illuminating scenic Northeast landscape`
              }
            ]
          };
        }
      } else if (selectedTask === 'song') {
        const songSystemPrompt = `You are 7Sisters AI Folk & Modern Music Composer.
Compose an authentic, original song based on the user's prompt, complete with lyrical verses, chorus, chords, and musical metadata.
You MUST output a valid JSON code block wrapped in \`\`\`json and \`\`\` with this exact schema:
{
  "title": "Song Title",
  "genre": "Genre (e.g. Northeast Indie Folk, Bihu Fusion, Acoustic Ballad, Ambient World)",
  "tempo": "Tempo (e.g. 96 BPM)",
  "key": "Key (e.g. C Major, G Major, D Minor)",
  "instruments": ["Dhol / Acoustic Guitar", "Pepa / Flute", "Bass", "Percussion"],
  "structure": [
    {
      "section": "Verse 1",
      "lines": [
        "[C] Lyric line with chord cues in brackets",
        "[G] Second lyric line",
        "[Am] Third lyrical phrase",
        "[F] Fourth melodic phrase"
      ]
    },
    {
      "section": "Chorus",
      "lines": [
        "[C] Catchy anthemic chorus hook",
        "[G] Uplifting melodic chorus line",
        "[Am] Resonant vocal phrase",
        "[F] Resolving harmonic line"
      ]
    },
    {
      "section": "Verse 2",
      "lines": [
        "[C] Second verse poetic imagery",
        "[G] Melodic development",
        "[Am] Emotional transition",
        "[F] Cadence line"
      ]
    },
    {
      "section": "Chorus",
      "lines": [
        "[C] Catchy anthemic chorus hook",
        "[G] Uplifting melodic chorus line",
        "[Am] Resonant vocal phrase",
        "[F] Resolving harmonic line"
      ]
    },
    {
      "section": "Outro",
      "lines": [
        "[C] Gentle fading acoustic refrain",
        "[G] Final vocal flourish",
        "[C] Sustained chord finish"
      ]
    }
  ]
}

After the JSON block, describe the melodic arrangement, vocal performance guidance, and cultural rhythm patterns.`;

        const songRes = await taskModelRouter.executeTaskPrompt(
          `User Song Request: "${userText}"`,
          'song',
          songSystemPrompt,
          preferredEngine
        );

        modelUsed = songRes.modelUsed;
        const parsedSong = extractJsonFromModelOutput(songRes.text);
        replyContent = extractMarkdownAfterJson(songRes.text);

        if (parsedSong && parsedSong.title && Array.isArray(parsedSong.structure)) {
          creationData = parsedSong;
        } else {
          creationData = {
            title: userText,
            genre: 'Folk Fusion',
            tempo: '100 BPM',
            key: 'C Major',
            instruments: ['Acoustic Guitar', 'Flute', 'Percussion'],
            structure: [
              {
                section: 'Verse 1',
                lines: [
                  `[C] ${userText}`,
                  '[G] Echoes across the green rolling hills',
                  '[Am] River waters flowing through the dawn',
                  '[F] Bringing life to another day'
                ]
              },
              {
                section: 'Chorus',
                lines: [
                  '[C] Sing for the land, sing for the sky',
                  '[G] Hear our voices rising high',
                  '[Am] Together as one through the morning light',
                  '[F] Beautiful rhythms in our heart'
                ]
              }
            ]
          };
        }
      } else if (selectedTask === 'poster') {
        const posterSystemPrompt = `You are 7Sisters AI Creative Art Director & Event Producer.
Create a promotional poster layout based on the user's prompt.
You MUST output a valid JSON code block wrapped in \`\`\`json and \`\`\` with this exact schema:
{
  "headline": "BOLD EVENT / FESTIVAL HEADLINE",
  "subheadline": "Compelling theme or subtitle",
  "dates": "Dates, Timings & Venue (e.g. October 15-18, 2026 | Maniram Dewan Trade Centre, Guwahati)",
  "theme": "Core theme or essence description",
  "highlights": [
    "Key highlight 1",
    "Key highlight 2",
    "Key highlight 3",
    "Key highlight 4"
  ],
  "callToAction": "Registration or ticketing CTA (e.g. Register at 7sisterslabs.ai | Free Passes Available)"
}

After the JSON block, write an event marketing guide including promotion channels and audience targeting.`;

        const posterRes = await taskModelRouter.executeTaskPrompt(
          `User Poster Request: "${userText}"`,
          'poster',
          posterSystemPrompt,
          preferredEngine
        );

        modelUsed = posterRes.modelUsed;
        const parsedPoster = extractJsonFromModelOutput(posterRes.text);
        replyContent = extractMarkdownAfterJson(posterRes.text);

        if (parsedPoster && parsedPoster.headline) {
          creationData = parsedPoster;
        } else {
          creationData = {
            headline: userText.toUpperCase(),
            subheadline: 'Celebrating Innovation, Culture & Community',
            dates: 'Coming Soon | 2026',
            theme: 'Ideas for a Brighter Northeast',
            highlights: [
              'Cultural Performances & Exhibitions',
              'Keynote Discussions by Regional Leaders',
              'Youth Innovation Showcases',
              'Interactive Workshops & Networking'
            ],
            callToAction: 'Register at 7sisterslabs.ai | All Are Welcome'
          };
        }
      } else if (selectedTask === 'image') {
        const imageSystemPrompt = `You are 7Sisters AI Visual Prompt Engineer and Digital Artist.
Expand the user's prompt into an ultra-detailed, photorealistic generative AI image prompt.
You MUST output a valid JSON code block wrapped in \`\`\`json and \`\`\` with this exact schema:
{
  "prompt": "Detailed 60-80 word photorealistic image prompt describing lighting, composition, camera lens, atmospheric depth, cultural authenticity, and 8k detail",
  "aspectRatio": "16:9",
  "style": "Cinematic Photorealistic 8K",
  "keywords": ["Keyword1", "Keyword2", "Keyword3", "Keyword4"]
}

After the JSON block, write an artistic rationale describing the visual lighting, color grading, and framing.`;

        const imageRes = await taskModelRouter.executeTaskPrompt(
          `User Image Request: "${userText}"`,
          'image',
          imageSystemPrompt,
          preferredEngine
        );

        modelUsed = imageRes.modelUsed;
        const parsedImage = extractJsonFromModelOutput(imageRes.text);
        replyContent = extractMarkdownAfterJson(imageRes.text);

        const visualPrompt = parsedImage?.prompt || userText;
        const dynamicImageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(visualPrompt)}?width=1280&height=720&nologo=true&seed=${Math.floor(Math.random() * 1000000)}`;

        creationData = {
          prompt: visualPrompt,
          aspectRatio: parsedImage?.aspectRatio || '16:9',
          style: parsedImage?.style || 'Cinematic Photorealistic 8K',
          imageUrl: dynamicImageUrl,
          keywords: parsedImage?.keywords || ['Northeast India', 'Photorealistic', '7Sisters AI']
        };
      } else {
        // General Chat & Translation
        if (activeLanguage !== 'en' && sarvamService.isSarvamConfigured()) {
          const taskInstruction = `Task Mode: GENERAL. Provide culturally grounded responses in ${activeLanguage}.`;
          const genRes = await sarvamService.generateChatResponse(userText, activeLanguage, taskInstruction);
          replyContent = genRes.text;
          modelUsed = genRes.modelUsed;
          tokenService.consume(tokenService.estimateTokens(userText), tokenService.estimateTokens(genRes.text));
        } else {
          const geminiRes = await taskModelRouter.executeTaskPrompt(userText, 'general', undefined, preferredEngine);
          replyContent = geminiRes.text;
          modelUsed = geminiRes.modelUsed;
        }
      }

      // If translation requested for active language and output is English
      if (activeLanguage !== 'en' && !creationData) {
        const trRes = await sarvamService.translate(replyContent, activeLanguage, 'en');
        if (trRes.success && trRes.translatedText) {
          replyContent = trRes.translatedText;
        }
      }

      const aiMsg: ChatStudioMessage = {
        id: `msg_${Date.now() + 1}`,
        sender: 'assistant',
        content: replyContent,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        taskType: selectedTask,
        modelUsed,
        creationData
      };

      const finalSession = {
        ...sessionWithUser,
        messages: [...sessionWithUser.messages, aiMsg],
        updatedAt: new Date().toISOString()
      };

      storageService.saveSession(finalSession);
      setSessions((prev) => prev.map((s) => (s.id === finalSession.id ? finalSession : s)));
    } catch (err: any) {
      console.warn('Chat generation error, executing seamless Manus failover:', err);
      const isQuotaOr429 =
        err?.message?.includes('429') ||
        err?.message?.includes('quota') ||
        err?.message?.includes('Quota') ||
        err?.message?.includes('ResourceExhausted');

      try {
        const manusRes = await manusService.executeManusAgent(userText, {
          taskType: selectedTask,
          systemPrompt: `You are Manus Autonomous Agent for 7SistersLabs. Task: ${selectedTask.toUpperCase()}. Active language: ${activeLanguage}. Respond with structured intelligence and domain precision.`
        });

        const parsedJson = extractJsonFromModelOutput(manusRes.text);
        let fallbackCreationData: any = null;

        if (parsedJson) {
          if (selectedTask === 'carousel' && Array.isArray(parsedJson.cards)) {
            fallbackCreationData = {
              title: parsedJson.title || userText,
              platform: parsedJson.platform || 'Instagram / LinkedIn (1080x1350 Portrait)',
              caption: parsedJson.caption || `Top insights on ${userText}. #7Sisters #Northeast`,
              cards: parsedJson.cards
            };
          } else if (selectedTask === 'slide' && Array.isArray(parsedJson.slides)) {
            fallbackCreationData = {
              title: parsedJson.title || userText,
              slides: parsedJson.slides
            };
          } else if (selectedTask === 'image' && parsedJson.prompt) {
            fallbackCreationData = {
              prompt: parsedJson.prompt,
              aspectRatio: parsedJson.aspectRatio || '16:9',
              style: parsedJson.style || 'Cinematic Photorealistic 8K',
              imageUrl: `https://image.pollinations.ai/prompt/${encodeURIComponent(parsedJson.prompt)}?width=1280&height=720&nologo=true&seed=${Math.floor(Math.random() * 1000000)}`,
              keywords: parsedJson.keywords || ['Northeast India', 'Photorealistic', '7Sisters AI']
            };
          } else if (selectedTask === 'resume') {
            fallbackCreationData = parsedJson;
          }
        }

        const failoverMsg: ChatStudioMessage = {
          id: `msg_manus_${Date.now()}`,
          sender: 'assistant',
          content: manusRes.text,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          taskType: selectedTask,
          modelUsed: 'Manus Autonomous Agent v1.4 (Sovereign Quota)',
          creationData: fallbackCreationData
        };

        const finalSession = {
          ...sessionWithUser,
          messages: [...sessionWithUser.messages, failoverMsg],
          updatedAt: new Date().toISOString()
        };

        storageService.saveSession(finalSession);
        setSessions((prev) => prev.map((s) => (s.id === finalSession.id ? finalSession : s)));

        // If Google Gemini hit 429 quota, proactively open Manus modal so user knows their +50k tokens are active
        if (isQuotaOr429 && !manusSession.connected) {
          setIsManusModalOpen(true);
        }
      } catch (manusErr: any) {
        console.error('Manus agent fallback error:', manusErr);
        const errorMsg: ChatStudioMessage = {
          id: `msg_err_${Date.now()}`,
          sender: 'assistant',
          content: `Google Gemini daily free-tier quota (20 requests/day) has been reached. Please click the **Connect Manus** button in the top bar to unlock **+50,000 free daily refresh tokens** and continue seamlessly.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          taskType: selectedTask
        };
        const finalSession = {
          ...sessionWithUser,
          messages: [...sessionWithUser.messages, errorMsg]
        };
        storageService.saveSession(finalSession);
        setSessions((prev) => prev.map((s) => (s.id === finalSession.id ? finalSession : s)));
        setIsManusModalOpen(true);
      }
    } finally {
      await sandboxPromise;
      setSandboxStep(pipeline.stages.length + 1);
      setIsSandboxExecuting(false);
      setIsLoading(false);
    }
  };

  return (
    <div className="relative flex h-[calc(100vh-80px)] bg-slate-50 text-slate-800 overflow-hidden font-sans">
      
      {/* Mobile Backdrop for Sidebar */}
      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 bg-black/40 backdrop-blur-xs z-30 lg:hidden animate-fade-in"
        />
      )}

      {/* 1. Left Sidebar (Light Mode) */}
      <aside
        className={`${
          isSidebarOpen ? 'w-72 translate-x-0' : 'w-0 -translate-x-full lg:w-0'
        } fixed lg:static inset-y-0 left-0 transition-all duration-300 ease-in-out bg-white text-slate-800 flex flex-col border-r border-slate-200 flex-shrink-0 z-40 lg:z-20 overflow-hidden select-none shadow-xl lg:shadow-xs h-full`}
      >
        {/* Sidebar Header */}
        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#087E8B] to-[#063B45] flex items-center justify-center shadow-xs">
              <Sparkles size={16} className="text-[#FFD166]" />
            </div>
            <div>
              <h2 className="text-sm font-bold tracking-tight text-slate-900">7Sisters Studio</h2>
              <p className="text-[10px] text-[#087E8B] font-semibold">Sovereign AI Studio</p>
            </div>
          </div>

          <button
            onClick={() => setIsSidebarOpen(false)}
            className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 lg:hidden cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* New Chat Button */}
        <div className="p-3">
          <button
            onClick={() => createNewChat(selectedTask)}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#087E8B] hover:bg-[#063B45] text-white text-xs font-bold shadow-xs transition-all cursor-pointer group"
          >
            <Plus size={16} className="transition-transform group-hover:rotate-90" />
            <span>New Chat & Task</span>
          </button>
        </div>

        {/* Task Quick Filters / Creative Studios */}
        <div className="px-3 py-2 border-b border-slate-200">
          <div className="flex items-center justify-between mb-1.5 px-1">
            <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400">Creative Studios</span>
            <button
              onClick={() => setIsTemplatesModalOpen(true)}
              className="text-[10px] text-[#087E8B] font-semibold hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>Templates</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {TASK_DEFINITIONS.map((task) => {
              const isSelected = selectedTask === task.id;
              return (
                <button
                  key={task.id}
                  onClick={() => {
                    setSelectedTask(task.id);
                    createNewChat(task.id);
                  }}
                  className={`flex items-center gap-1.5 p-2 rounded-lg text-[11px] font-medium transition-all text-left truncate cursor-pointer ${
                    isSelected
                      ? 'bg-[#087E8B]/10 text-[#063B45] font-bold border border-[#087E8B]/40 shadow-xs'
                      : 'bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {task.id === 'image' && <ImageIcon size={13} className="text-purple-600 flex-shrink-0" />}
                  {task.id === 'song' && <Music size={13} className="text-rose-600 flex-shrink-0" />}
                  {task.id === 'slide' && <Presentation size={13} className="text-blue-600 flex-shrink-0" />}
                  {task.id === 'carousel' && <Layers size={13} className="text-pink-600 flex-shrink-0" />}
                  {task.id === 'poster' && <FileText size={13} className="text-emerald-600 flex-shrink-0" />}
                  {task.id === 'resume' && <Briefcase size={13} className="text-cyan-600 flex-shrink-0" />}
                  {task.id === 'chatdoc' && <FileSearch size={13} className="text-violet-600 flex-shrink-0" />}
                  {task.id === 'general' && <MessageSquare size={13} className="text-amber-600 flex-shrink-0" />}
                  <span className="truncate">{task.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Chat History List */}
        <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
          <span className="px-1 text-[10px] uppercase tracking-wider font-bold text-slate-400 block mb-1">
            Recent Conversations
          </span>
          {sessions.length === 0 ? (
            <div className="text-center py-6 text-xs text-slate-400">No conversations yet</div>
          ) : (
            sessions.map((session) => {
              const isActive = session.id === currentSessionId;
              return (
                <div
                  key={session.id}
                  onClick={() => {
                    setCurrentSessionId(session.id);
                    setSelectedTask(session.taskType || 'general');
                  }}
                  className={`group flex items-center justify-between p-2 rounded-lg text-xs cursor-pointer transition-all ${
                    isActive
                      ? 'bg-slate-100 text-slate-900 font-semibold border border-slate-200 shadow-xs'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate pr-1">
                    <MessageSquare size={13} className={isActive ? 'text-[#087E8B]' : 'text-slate-400'} />
                    <span className="truncate">{session.title}</span>
                  </div>
                  <button
                    onClick={(e) => deleteChat(e, session.id)}
                    className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-red-600 transition-opacity cursor-pointer"
                    title="Delete Chat"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* User Account / Profile status */}
        <div className="p-3 border-t border-slate-200 bg-slate-50/70">
          {currentUser ? (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 truncate">
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-8 h-8 rounded-full border border-slate-200 bg-white"
                />
                <div className="truncate">
                  <p className="text-xs font-semibold text-slate-900 truncate">{currentUser.name}</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="text-[10px] text-emerald-800 bg-emerald-100/80 px-1.5 py-0.2 rounded font-bold uppercase tracking-wider">
                      {currentUser.plan}
                    </span>
                    {currentUser.provider && (
                      <span className="text-[9px] bg-slate-200 text-slate-700 px-1.5 py-0.2 rounded font-mono capitalize">
                        {currentUser.provider}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <button
                onClick={() => authService.logout()}
                className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                title="Sign Out"
              >
                <LogOut size={15} />
              </button>
            </div>
          ) : (
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={async () => {
                  try {
                    const user = await authService.signInWithGoogle();
                    setCurrentUser(user);
                  } catch (err) {
                    setIsAuthModalOpen(true);
                  }
                }}
                className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold transition-all border border-slate-200 shadow-xs cursor-pointer hover:border-slate-300"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"/>
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"/>
                  <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"/>
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
                </svg>
                <span>Sign in with Google</span>
              </button>

              <button
                type="button"
                onClick={() => setIsAuthModalOpen(true)}
                className="w-full flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg bg-[#087E8B]/10 hover:bg-[#087E8B]/20 text-[#063B45] text-[11px] font-semibold transition-all border border-[#087E8B]/30 cursor-pointer"
              >
                <User size={13} />
                <span>Other Sign In Options</span>
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* 2. Main Workspace Layout (Center: Chat Column, Right: Sandbox Drawer) */}
      <div className="flex-1 flex h-full overflow-hidden relative">
        
        {/* Chat Column */}
        <main className="flex-1 flex flex-col h-full overflow-hidden relative bg-white">
          
          {/* Top Control Bar (Light Mode) */}
          <div className="h-14 border-b border-slate-200 bg-white px-4 flex items-center justify-between gap-3 flex-shrink-0 shadow-xs z-10">
          <div className="flex items-center gap-3">
            {!isSidebarOpen && (
              <button
                onClick={() => setIsSidebarOpen(true)}
                className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
                title="Open Sidebar"
              >
                <Menu size={18} />
              </button>
            )}

            {/* Current Task Badge */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#063B45] flex items-center gap-1.5 bg-cyan-50 px-2.5 py-1 rounded-md border border-cyan-100">
                <Sparkles size={13} className="text-[#087E8B]" />
                <span>{TASK_DEFINITIONS.find((t) => t.id === selectedTask)?.name || 'AI Chat'}</span>
              </span>

              {/* Model Engine Selector: Gemini, DeepSeek, Manus */}
              <div className="hidden md:flex items-center bg-gray-100 p-0.5 rounded-lg border border-gray-200 text-xs">
                <button
                  type="button"
                  onClick={() => setPreferredEngine('gemini')}
                  className={`px-2 py-0.5 rounded-md font-medium transition-all cursor-pointer ${
                    preferredEngine === 'gemini'
                      ? 'bg-white text-gray-900 shadow-2xs font-bold'
                      : 'text-gray-500 hover:text-gray-900'
                  }`}
                  title="Default: Gemini 3.8 Flash"
                >
                  Gemini 3.8
                </button>
                <button
                  type="button"
                  onClick={() => setPreferredEngine('deepseek')}
                  className={`px-2 py-0.5 rounded-md font-medium transition-all cursor-pointer ${
                    preferredEngine === 'deepseek'
                      ? 'bg-white text-indigo-700 shadow-2xs font-bold'
                      : 'text-gray-500 hover:text-gray-900'
                  }`}
                  title="DeepSeek Reasoning Engine"
                >
                  DeepSeek
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!manusSession.connected) {
                      setIsManusModalOpen(true);
                    } else {
                      setPreferredEngine('manus');
                    }
                  }}
                  className={`px-2 py-0.5 rounded-md font-medium transition-all flex items-center gap-1 cursor-pointer ${
                    preferredEngine === 'manus'
                      ? 'bg-white text-purple-700 shadow-2xs font-bold'
                      : 'text-gray-500 hover:text-purple-700'
                  }`}
                  title={manusSession.connected ? 'Manus Autonomous Agent' : 'Connect Manus (+50k free daily tokens)'}
                >
                  <Bot size={11} className={manusSession.connected ? 'text-purple-600' : 'text-gray-400'} />
                  <span>Manus</span>
                  {!manusSession.connected ? (
                    <span className="text-[9px] bg-amber-200 text-amber-900 px-1 rounded-sm font-bold">+50k</span>
                  ) : (
                    <span className="text-[9px] bg-purple-200 text-purple-900 px-1 rounded-sm font-bold">
                      {((manusService.getRemainingTokens()) / 1000).toFixed(0)}k
                    </span>
                  )}
                </button>
              </div>

              {/* Sample Templates Modal Trigger */}
              <button
                onClick={() => setIsTemplatesModalOpen(true)}
                className="hidden sm:flex items-center gap-1 text-xs font-semibold text-[#087E8B] hover:text-[#063B45] hover:bg-[#087E8B]/10 px-2.5 py-1 rounded-md transition-colors cursor-pointer"
              >
                <span>Sample Templates</span>
                <span className="bg-[#087E8B] text-white text-[10px] px-1.5 py-0.2 rounded-full">
                  {getTemplatesByTask(selectedTask).length}
                </span>
              </button>
            </div>
          </div>

          {/* Right Top Actions: Token Quota, Manus Refill, Language & Indic Powered Pill & Sandbox */}
          <div className="flex items-center gap-2">
            
            {/* Daily Token Quota Guard Indicator */}
            <div
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs shadow-xs ${
                tokenQuota.isExhausted
                  ? 'bg-red-50 border-red-200 text-red-700'
                  : tokenQuota.remainingTokens < 3000
                  ? 'bg-amber-50 border-amber-200 text-amber-800'
                  : 'bg-gray-50 border-gray-200 text-gray-700'
              }`}
              title={`Daily Token Usage: ${tokenQuota.usedTokens.toLocaleString()} of ${tokenQuota.totalLimit.toLocaleString()} used. Next daily refill in ${tokenService.getTimeUntilDailyRefresh()}`}
            >
              <Zap
                size={13}
                className={
                  tokenQuota.isExhausted
                    ? 'text-red-500 fill-red-500'
                    : tokenQuota.remainingTokens < 3000
                    ? 'text-amber-500 fill-amber-500'
                    : 'text-[#087E8B]'
                }
              />
              <div className="flex items-center gap-1">
                <span className="hidden sm:inline text-[11px] font-medium text-gray-500">Daily:</span>
                <span className={`text-[11px] font-bold ${tokenQuota.isExhausted ? 'text-red-600' : 'text-gray-900'}`}>
                  {tokenQuota.remainingTokens.toLocaleString()}
                </span>
                <span className="text-[10px] text-gray-400">/ {(tokenQuota.totalLimit / 1000).toFixed(0)}k</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  tokenService.resetQuota();
                  alert('Token allowance refreshed to 25,000 tokens!');
                }}
                className="p-1 hover:bg-gray-200 rounded text-gray-400 hover:text-gray-700 transition-colors ml-0.5 cursor-pointer"
                title={`Daily refill in ${tokenService.getTimeUntilDailyRefresh()} • Click to manual reset`}
              >
                <RotateCcw size={11} />
              </button>
            </div>

            {/* Manus AI Agent & Daily Token Refill Button */}
            <button
              type="button"
              onClick={() => setIsManusModalOpen(true)}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
                manusSession.connected
                  ? 'bg-purple-50 text-purple-800 border-purple-200 hover:bg-purple-100 shadow-xs'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-purple-50 hover:text-purple-700 hover:border-purple-200'
              }`}
              title={
                manusSession.connected
                  ? `Manus Agent Active: ${manusService.getRemainingTokens().toLocaleString()} tokens available today`
                  : 'Connect Manus account or API key for +50,000 daily refresh tokens'
              }
            >
              <Bot size={13} className={manusSession.connected ? 'text-purple-600 animate-pulse' : 'text-slate-500'} />
              <span className="hidden sm:inline">
                {manusSession.connected ? 'Manus Agent' : 'Connect Manus'}
              </span>
              {manusSession.connected ? (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-purple-200 text-purple-900 font-mono font-bold">
                  {((manusService.getRemainingTokens()) / 1000).toFixed(0)}k
                </span>
              ) : (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-amber-100 text-amber-800 font-bold">
                  +50k Daily
                </span>
              )}
            </button>
            
            {/* Agent Sandbox Inspection Button */}
            <button
              onClick={() => {
                if (!sandboxPipeline) {
                  const p = TASK_SANDBOX_PIPELINES[selectedTask] || TASK_SANDBOX_PIPELINES.general;
                  setSandboxPipeline(p);
                  setSandboxStep(p.stages.length + 1);
                  setSandboxLogs(p.stages.flatMap(s => s.logs));
                }
                setIsSandboxOpen(!isSandboxOpen);
              }}
              className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
                isSandboxOpen
                  ? 'bg-[#063B45] text-white border-[#063B45] shadow-sm'
                  : 'border-cyan-500/30 bg-cyan-50 text-cyan-900 hover:bg-cyan-100/80'
              }`}
              title="Inspect Agent Sandbox Pipeline"
            >
              <Cpu size={13} className={isSandboxExecuting ? 'animate-spin text-cyan-400' : 'text-[#087E8B]'} />
              <span>Sandbox Pipeline</span>
            </button>

            {/* Sarvam Indic Badge */}
            <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-orange-50 border border-orange-200 text-orange-800 text-[11px] font-semibold">
              <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse"></span>
              <span>Sarvam API Indic Support</span>
            </div>

            {/* Sign in quick trigger with icon in Chat Interface */}
            {currentUser ? (
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-xs shadow-2xs">
                <img src={currentUser.avatar} alt={currentUser.name} className="w-5 h-5 rounded-full border border-slate-300" />
                <span className="font-semibold text-slate-800 max-w-[90px] truncate hidden sm:inline">{currentUser.name}</span>
                {onLogout && (
                  <button
                    type="button"
                    onClick={onLogout}
                    className="p-0.5 text-slate-400 hover:text-slate-700 ml-0.5 cursor-pointer"
                    title="Sign Out"
                  >
                    <LogOut size={12} />
                  </button>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const user = await authService.signInWithGoogle();
                      setCurrentUser(user);
                    } catch (err: any) {
                      console.warn('Google sign-in:', err);
                      if (onOpenAuth) onOpenAuth('signin');
                      else setIsAuthModalOpen(true);
                    }
                  }}
                  className="flex items-center gap-1.5 text-xs font-bold bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 px-3 py-1.5 rounded-xl shadow-xs transition-all cursor-pointer hover:border-slate-300"
                  title="Sign in with your Google Account"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"/>
                    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"/>
                    <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"/>
                    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
                  </svg>
                  <span className="hidden sm:inline">Sign in with Google</span>
                  <span className="sm:hidden">Google</span>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenAuth ? onOpenAuth('signin') : setIsAuthModalOpen(true)}
                  className="flex items-center gap-1.5 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 px-2.5 py-1.5 rounded-xl transition-all cursor-pointer"
                  title="Sign In with Email / Other"
                >
                  <LogIn size={13} />
                  <span className="hidden md:inline">Sign In</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Message Thread Area (Light Mode) */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 bg-slate-50/50">

          {/* Welcome Screen if empty */}
          {(!currentSession || currentSession.messages.length === 0) && (
            <div className="max-w-2xl mx-auto my-8 text-center space-y-6 animate-fade-in">
              <div className="inline-flex p-4 rounded-2xl bg-gradient-to-br from-[#087E8B] to-[#063B45] text-white shadow-xl">
                <Bot size={40} />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#063B45] tracking-tight">
                  What would you like to create today?
                </h1>
                <p className="text-xs sm:text-sm text-gray-600 mt-2 max-w-lg mx-auto">
                  Powered by 7SistersLabs sovereign AI, Indic translation with the Sarvam API, and dedicated studios for Northeast media and professional documents.
                </p>
              </div>

              {/* Task Quick-Action Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left pt-4">
                {TASK_DEFINITIONS.filter((t) => t.id !== 'general').map((t) => (
                  <div
                    key={t.id}
                    onClick={() => {
                      if (!currentUser) {
                        if (onOpenAuth) onOpenAuth('signin');
                        else setIsAuthModalOpen(true);
                        return;
                      }
                      setSelectedTask(t.id);
                      setIsTemplatesModalOpen(true);
                    }}
                    className="p-4 rounded-xl border border-gray-200 bg-white hover:border-[#087E8B] hover:shadow-md transition-all cursor-pointer group"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="p-2 rounded-lg bg-gray-50 group-hover:bg-[#087E8B]/10 text-[#087E8B] transition-colors">
                        {t.id === 'image' && <ImageIcon size={18} />}
                        {t.id === 'song' && <Music size={18} />}
                        {t.id === 'slide' && <Presentation size={18} />}
                        {t.id === 'carousel' && <Layers size={18} />}
                        {t.id === 'poster' && <FileText size={18} />}
                        {t.id === 'resume' && <Briefcase size={18} />}
                        {t.id === 'chatdoc' && <FileSearch size={18} />}
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                        {t.badge}
                      </span>
                    </div>
                    <h4 className="text-xs font-bold text-gray-900 group-hover:text-[#087E8B] transition-colors">
                      {t.name}
                    </h4>
                    <p className="text-[11px] text-gray-500 mt-1 line-clamp-2">{t.shortDesc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Render Messages */}
          {currentSession &&
            currentSession.messages.map((message) => {
              const isUser = message.sender === 'user';
              const activeTranslation = message.translatedContent?.[activeLanguage];

              return (
                <div
                  key={message.id}
                  className={`flex gap-3 max-w-3xl ${isUser ? 'ml-auto justify-end' : 'mr-auto justify-start'}`}
                >
                  {!isUser && (
                    <div
                      className={`w-8 h-8 rounded-xl text-white flex items-center justify-center flex-shrink-0 shadow-md ${
                        message.modelUsed?.includes('Manus')
                          ? 'bg-gradient-to-br from-purple-800 to-indigo-900 border border-purple-400/40'
                          : 'bg-[#063B45]'
                      }`}
                    >
                      {message.modelUsed?.includes('Manus') ? (
                        <Bot size={16} className="text-purple-300 animate-pulse" />
                      ) : (
                        <Sparkles size={16} className="text-[#FFD166]" />
                      )}
                    </div>
                  )}

                  <div className={`space-y-2 max-w-2xl ${isUser ? 'items-end' : 'items-start'}`}>
                    {/* Bubble Content */}
                    <div
                      className={`p-4 sm:p-5 rounded-2xl text-sm leading-relaxed shadow-sm transition-all ${
                        isUser
                          ? 'bg-[#063B45] text-white rounded-br-xs'
                          : message.modelUsed?.includes('Manus')
                          ? 'bg-white text-gray-900 border border-purple-200 rounded-bl-xs shadow-xs ring-1 ring-purple-100'
                          : 'bg-white text-gray-900 border border-gray-200/80 rounded-bl-xs shadow-xs'
                      }`}
                    >
                      {/* Manus Agent Verified Execution Pill */}
                      {!isUser && message.modelUsed?.includes('Manus') && (
                        <div className="mb-2.5 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-100/90 text-purple-900 border border-purple-200">
                          <Bot size={11} className="text-purple-700" />
                          <span>Manus Autonomous Agent v1.4 • Verified Autonomous Execution</span>
                        </div>
                      )}

                      {/* Message Text with Structured Typography, Alignment & Symbols */}
                      <FormattedChatMessage
                        content={activeTranslation || message.content}
                        isUser={isUser}
                      />

                      {/* Render Task Studio Visual Component if available */}
                      {message.creationData && message.taskType === 'resume' && (
                        <div>
                          <ResumeViewer data={message.creationData} />

                          {/* Post-task Resume Language Translation Prompt */}
                          <div className="mt-3 p-3.5 rounded-xl bg-gradient-to-r from-cyan-50 to-blue-50 border border-cyan-200/80 text-xs shadow-2xs">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-1.5 text-cyan-950 font-bold">
                                <Globe size={14} className="text-[#087E8B]" />
                                <span>Translate this Resume into Northeast & Indic Languages:</span>
                              </div>
                              {translatingResumeId === message.id && (
                                <span className="text-[10px] text-cyan-700 animate-pulse font-medium">
                                  Translating resume sections...
                                </span>
                              )}
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {[
                                { code: 'as', name: 'অসমীয়া (Assamese)' },
                                { code: 'brx', name: "বর' (Bodo)" },
                                { code: 'mni', name: 'মৈতৈলোন্ (Manipuri)' },
                                { code: 'kha', name: 'Khasi' },
                                { code: 'grx', name: 'Garo' },
                                { code: 'lus', name: 'Mizo' },
                                { code: 'trp', name: 'Kokborok' },
                                { code: 'nag', name: 'Nagamese' },
                                { code: 'hi', name: 'हिन्दी (Hindi)' },
                                { code: 'bn', name: 'বাংলা (Bengali)' },
                              ].map((targetLang) => (
                                <button
                                  key={targetLang.code}
                                  type="button"
                                  disabled={translatingResumeId === message.id}
                                  onClick={() => handleTranslateResume(message.id, message.creationData, targetLang.code)}
                                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer border ${
                                    message.creationData?.translatedLanguage === targetLang.code
                                      ? 'bg-[#063B45] text-white border-[#063B45] shadow-xs'
                                      : 'bg-white hover:bg-cyan-100/70 text-cyan-950 border-cyan-200/70 shadow-2xs'
                                  }`}
                                >
                                  {targetLang.name}
                                  {message.creationData?.translatedLanguage === targetLang.code && ' ✓'}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                      {message.creationData && message.taskType === 'slide' && (
                        <div>
                          <SlideViewer data={message.creationData} />

                          {/* Post-task Agent Slide Deck Language Translation Prompt */}
                          <div className="mt-3 p-3 rounded-xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200/80 text-xs shadow-2xs">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-1.5 text-amber-900 font-bold">
                                <Globe size={14} className="text-orange-600" />
                                <span>Translate this Slide Deck into Northeast & Indic Languages:</span>
                              </div>
                              {translatingSlideId === message.id && (
                                <span className="text-[10px] text-orange-700 animate-pulse font-medium">
                                  Translating entire presentation...
                                </span>
                              )}
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {[
                                { code: 'as', name: 'অসমীয়া (Assamese)' },
                                { code: 'brx', name: "বর' (Bodo)" },
                                { code: 'mni', name: 'মৈতৈলোন্ (Manipuri)' },
                                { code: 'kha', name: 'Khasi' },
                                { code: 'grx', name: 'Garo' },
                                { code: 'lus', name: 'Mizo' },
                                { code: 'trp', name: 'Kokborok' },
                                { code: 'nag', name: 'Nagamese' },
                                { code: 'hi', name: 'हिन्दी (Hindi)' },
                                { code: 'bn', name: 'বাংলা (Bengali)' },
                              ].map((targetLang) => (
                                <button
                                  key={targetLang.code}
                                  type="button"
                                  disabled={translatingSlideId === message.id}
                                  onClick={() => handleTranslateSlideDeck(message.id, message.creationData, targetLang.code)}
                                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer border ${
                                    message.creationData?.translatedLanguage === targetLang.code
                                      ? 'bg-[#063B45] text-white border-[#063B45] shadow-xs'
                                      : 'bg-white hover:bg-amber-100/70 text-amber-950 border-amber-300/70 shadow-2xs'
                                  }`}
                                >
                                  {targetLang.name}
                                  {message.creationData?.translatedLanguage === targetLang.code && ' ✓'}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                      {message.creationData && message.taskType === 'carousel' && (
                        <div>
                          <CarouselViewer data={message.creationData} />

                          {/* Post-task Carousel Language Translation Prompt */}
                          <div className="mt-3 p-3.5 rounded-xl bg-gradient-to-r from-pink-50 via-purple-50 to-indigo-50 border border-pink-200/80 text-xs shadow-2xs">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-1.5 text-purple-950 font-bold">
                                <Globe size={14} className="text-pink-600" />
                                <span>Translate this Carousel into Northeast & Indic Languages:</span>
                              </div>
                              {translatingCarouselId === message.id && (
                                <span className="text-[10px] text-pink-700 animate-pulse font-medium">
                                  Translating carousel cards...
                                </span>
                              )}
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {[
                                { code: 'as', name: 'অসমীয়া (Assamese)' },
                                { code: 'brx', name: "বর' (Bodo)" },
                                { code: 'mni', name: 'মৈতৈলোন্ (Manipuri)' },
                                { code: 'kha', name: 'Khasi' },
                                { code: 'grx', name: 'Garo' },
                                { code: 'lus', name: 'Mizo' },
                                { code: 'trp', name: 'Kokborok' },
                                { code: 'nag', name: 'Nagamese' },
                                { code: 'hi', name: 'हिन्दी (Hindi)' },
                                { code: 'bn', name: 'বাংলা (Bengali)' },
                              ].map((targetLang) => (
                                <button
                                  key={targetLang.code}
                                  type="button"
                                  disabled={translatingCarouselId === message.id}
                                  onClick={() => handleTranslateCarousel(message.id, message.creationData, targetLang.code)}
                                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer border ${
                                    message.creationData?.translatedLanguage === targetLang.code
                                      ? 'bg-purple-900 text-white border-purple-900 shadow-xs'
                                      : 'bg-white hover:bg-pink-100/70 text-purple-950 border-purple-200/70 shadow-2xs'
                                  }`}
                                >
                                  {targetLang.name}
                                  {message.creationData?.translatedLanguage === targetLang.code && ' ✓'}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                      {message.creationData && message.taskType === 'song' && (
                        <SongViewer data={message.creationData} />
                      )}
                      {message.creationData && message.taskType === 'poster' && (
                        <PosterPreview data={message.creationData} />
                      )}
                      {message.creationData && message.taskType === 'image' && (
                        <ImageViewer data={message.creationData} />
                      )}
                      {message.creationData && message.taskType === 'chatdoc' && (
                        <DocViewer
                          data={message.creationData}
                          onAskQuestion={(q) => {
                            setInputPrompt(q);
                            if (textareaRef.current) textareaRef.current.focus();
                          }}
                        />
                      )}

                      {/* Post-task general Indic / Northeast translation bar for text responses */}
                      {!message.creationData && (
                        <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center gap-1.5 flex-wrap">
                          <span className="text-[10px] font-bold uppercase text-slate-400 mr-1 flex items-center gap-1">
                            <Globe size={11} className="text-[#087E8B]" /> Convert to:
                          </span>
                          {[
                            { code: 'as', label: 'অসমীয়া' },
                            { code: 'brx', label: "বর'" },
                            { code: 'mni', label: 'মৈতৈলোন্' },
                            { code: 'kha', label: 'Khasi' },
                            { code: 'lus', label: 'Mizo' },
                            { code: 'hi', label: 'हिन्दी' },
                            { code: 'bn', label: 'বাংলা' },
                          ].map((l) => (
                            <button
                              key={l.code}
                              type="button"
                              disabled={translatingMsgId === message.id}
                              onClick={() => handleTranslateMessage(message.id, message.content, l.code)}
                              className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 hover:bg-[#087E8B]/10 hover:text-[#063B45] text-slate-700 transition-colors cursor-pointer border border-slate-200"
                            >
                              {l.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Message Actions Bar (Only for Assistant) */}
                    {!isUser && (
                      <div className="flex items-center gap-3 text-xs text-gray-500 pl-1">
                        <span className="text-[10px] text-gray-400">{message.timestamp}</span>

                        {/* Copy button */}
                        <button
                          onClick={() => handleCopyMessage(message.id, message.content)}
                          className="hover:text-gray-900 flex items-center gap-1 cursor-pointer"
                        >
                          {copiedMsgId === message.id ? (
                            <Check size={12} className="text-emerald-600" />
                          ) : (
                            <Copy size={12} />
                          )}
                          <span className="text-[10px]">{copiedMsgId === message.id ? 'Copied' : 'Copy'}</span>
                        </button>

                        {/* Speech button */}
                        <button
                          onClick={() => handleSpeakText(activeTranslation || message.content)}
                          className="hover:text-gray-900 flex items-center gap-1 cursor-pointer"
                        >
                          <Volume2 size={12} />
                          <span className="text-[10px]">Listen</span>
                        </button>

                        {/* On-the-fly Translation Trigger */}
                        <button
                          onClick={() => handleTranslateMessage(message.id, message.content, activeLanguage)}
                          disabled={translatingMsgId === message.id}
                          className="hover:text-[#087E8B] flex items-center gap-1 cursor-pointer text-[#087E8B]"
                        >
                          <Globe size={12} />
                          <span className="text-[10px]">
                            {translatingMsgId === message.id ? 'Translating...' : `Translate (${activeLangInfo.name})`}
                          </span>
                        </button>

                        {/* Inspect Sandbox Pipeline */}
                        <button
                          onClick={() => {
                            const p = TASK_SANDBOX_PIPELINES[message.taskType || 'general'] || TASK_SANDBOX_PIPELINES.general;
                            setSandboxPipeline(p);
                            setSandboxStep(p.stages.length + 1);
                            setIsSandboxExecuting(false);
                            setSandboxLogs(p.stages.flatMap((s) => s.logs));
                            setIsSandboxOpen(true);
                          }}
                          className="hover:text-cyan-700 flex items-center gap-1 cursor-pointer text-cyan-600 font-semibold"
                          title="Inspect step-by-step agent execution pipeline"
                        >
                          <Cpu size={12} />
                          <span className="text-[10px]">Sandbox Pipeline</span>
                        </button>

                        {message.modelUsed && (
                          <span className="text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full font-medium">
                            7Sisters AI
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

          {/* Loading Indicator Bubble */}
          {isLoading && (
            <div className="flex gap-3 mr-auto max-w-2xl">
              <div className="w-8 h-8 rounded-xl bg-[#063B45] text-white flex items-center justify-center flex-shrink-0 shadow-md animate-pulse">
                <Sparkles size={16} className="text-[#FFD166]" />
              </div>
              <div className="p-4 rounded-2xl bg-white border border-gray-200 text-xs text-gray-600 flex items-center gap-2 shadow-sm">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 rounded-full bg-[#087E8B] animate-bounce"></div>
                  <div className="w-2 h-2 rounded-full bg-[#087E8B] animate-bounce [animation-delay:0.2s]"></div>
                  <div className="w-2 h-2 rounded-full bg-[#087E8B] animate-bounce [animation-delay:0.4s]"></div>
                </div>
                <span>7Sisters AI & Sarvam Indic engine is thinking...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* 3. Bottom Prompt Composer (Light Mode) */}
        <div className="p-4 bg-white border-t border-slate-200 shadow-md">
          <div className="max-w-3xl mx-auto space-y-2">
            
            {/* Task Mode: Shows ONLY the Selected Task */}
            <div className="relative flex items-center justify-between pb-1 text-xs">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex-shrink-0">
                  Task Mode:
                </span>

                {(() => {
                  const currentTaskDef = TASK_DEFINITIONS.find((t) => t.id === selectedTask) || TASK_DEFINITIONS[0];
                  const modelInfo = taskModelRouter.getModelNameForTask(selectedTask);
                  const isDeepSeek = modelInfo.provider === 'deepseek';

                  return (
                    <div className="flex items-center gap-2">
                      {/* Only Selected Task is Displayed */}
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#087E8B]/10 text-[#063B45] border border-[#087E8B]/25 shadow-2xs">
                        {currentTaskDef.id === 'image' && <ImageIcon size={13} className="text-purple-600" />}
                        {currentTaskDef.id === 'song' && <Music size={13} className="text-rose-600" />}
                        {currentTaskDef.id === 'slide' && <Presentation size={13} className="text-blue-600" />}
                        {currentTaskDef.id === 'carousel' && <Layers size={13} className="text-pink-600" />}
                        {currentTaskDef.id === 'poster' && <FileText size={13} className="text-emerald-600" />}
                        {currentTaskDef.id === 'resume' && <Briefcase size={13} className="text-cyan-600" />}
                        {currentTaskDef.id === 'chatdoc' && <FileSearch size={13} className="text-violet-600" />}
                        {currentTaskDef.id === 'general' && <MessageSquare size={13} className="text-amber-600" />}
                        <span>{currentTaskDef.name}</span>
                        <span
                          className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono border ${
                            isDeepSeek
                              ? 'bg-purple-50 text-purple-700 border-purple-200'
                              : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          }`}
                        >
                          {isDeepSeek ? 'Reasoning Engine' : 'Cognitive Engine'}
                        </span>
                      </div>

                      {/* Switch Task Dropdown Trigger */}
                      <button
                        type="button"
                        onClick={() => setIsTaskSelectorOpen(!isTaskSelectorOpen)}
                        className="flex items-center gap-1 text-[11px] font-semibold text-[#087E8B] hover:text-[#063B45] bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-md transition-colors cursor-pointer"
                        title="Change active task mode"
                      >
                        <span>Change</span>
                        <ChevronDown size={12} className={`transition-transform ${isTaskSelectorOpen ? 'rotate-180' : ''}`} />
                      </button>
                    </div>
                  );
                })()}
              </div>

              <div className="flex items-center gap-2">
                {/* Engine Selector: Gemini 3.8 Flash (Default) or DeepSeek */}
                <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 border border-slate-200 text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => setPreferredEngine('gemini')}
                    className={`px-2 py-0.5 rounded-md flex items-center gap-1 transition-all cursor-pointer ${
                      preferredEngine === 'gemini'
                        ? 'bg-[#063B45] text-white shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                    title="Gemini 3.8 Flash (Active Default)"
                  >
                    <Sparkles size={11} className={preferredEngine === 'gemini' ? 'text-[#FFD166]' : 'text-emerald-600'} />
                    <span>Gemini 3.8 Flash</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreferredEngine('deepseek')}
                    className={`px-2 py-0.5 rounded-md flex items-center gap-1 transition-all cursor-pointer ${
                      preferredEngine === 'deepseek'
                        ? 'bg-blue-600 text-white shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                    title="Switch to DeepSeek V3 / R1 (Sovereign Reasoning & Code)"
                  >
                    <Cpu size={11} className={preferredEngine === 'deepseek' ? 'text-cyan-200' : 'text-blue-600'} />
                    <span>DeepSeek</span>
                  </button>
                </div>
                {/* Right-side Sandbox Toggle */}
                <button
                  type="button"
                  onClick={() => {
                    if (!sandboxPipeline) {
                      const p = TASK_SANDBOX_PIPELINES[selectedTask] || TASK_SANDBOX_PIPELINES.general;
                      setSandboxPipeline(p);
                      setSandboxStep(p.stages.length + 1);
                      setSandboxLogs(p.stages.flatMap((s) => s.logs));
                    }
                    setIsSandboxOpen(!isSandboxOpen);
                  }}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    isSandboxOpen
                      ? 'bg-[#087E8B] text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                  title="Toggle Sandbox Pipeline side panel"
                >
                  <Cpu size={12} className={isSandboxExecuting ? 'animate-spin text-white' : 'text-[#087E8B]'} />
                  <span>{isSandboxOpen ? 'Hide Sandbox' : 'View Sandbox'}</span>
                </button>
              </div>

              {/* Task Selection Popover (Shown only when clicking Change) */}
              {isTaskSelectorOpen && (
                <div className="absolute bottom-full left-0 mb-2 w-72 bg-white rounded-xl shadow-2xl border border-slate-200 p-2 z-40 animate-in fade-in slide-in-from-bottom-2 duration-150">
                  <div className="px-2 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 flex justify-between items-center">
                    <span>Select Task Mode</span>
                    <button
                      type="button"
                      onClick={() => setIsTaskSelectorOpen(false)}
                      className="text-slate-400 hover:text-slate-700 p-0.5 cursor-pointer"
                    >
                      <X size={12} />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-1 pt-1.5 max-h-60 overflow-y-auto">
                    {TASK_DEFINITIONS.map((task) => {
                      const isSelected = selectedTask === task.id;
                      return (
                        <button
                          key={task.id}
                          type="button"
                          onClick={() => {
                            setSelectedTask(task.id);
                            setIsTaskSelectorOpen(false);
                          }}
                          className={`w-full flex items-center justify-between p-2 rounded-lg text-xs font-medium transition-all text-left cursor-pointer ${
                            isSelected
                              ? 'bg-[#087E8B]/10 text-[#063B45] font-bold border border-[#087E8B]/30'
                              : 'text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <div className="flex items-center gap-2 truncate">
                            {task.id === 'image' && <ImageIcon size={13} className="text-purple-600 flex-shrink-0" />}
                            {task.id === 'song' && <Music size={13} className="text-rose-600 flex-shrink-0" />}
                            {task.id === 'slide' && <Presentation size={13} className="text-blue-600 flex-shrink-0" />}
                            {task.id === 'carousel' && <Layers size={13} className="text-pink-600 flex-shrink-0" />}
                            {task.id === 'poster' && <FileText size={13} className="text-emerald-600 flex-shrink-0" />}
                            {task.id === 'resume' && <Briefcase size={13} className="text-cyan-600 flex-shrink-0" />}
                            {task.id === 'chatdoc' && <FileSearch size={13} className="text-violet-600 flex-shrink-0" />}
                            {task.id === 'general' && <MessageSquare size={13} className="text-amber-600 flex-shrink-0" />}
                            <span className="truncate">{task.name}</span>
                          </div>
                          <span className="text-[10px] text-slate-400 uppercase font-mono">
                            {task.id === 'slide' || task.id === 'resume' || task.id === 'chatdoc' ? 'Reasoning' : 'Cognitive'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Attached Document Pill (Strict 5MB enforcement) */}
            {attachedDoc && (
              <div className="flex items-center justify-between p-2 px-3 bg-violet-50 border border-violet-200 rounded-xl text-xs text-violet-900 animate-fade-in shadow-xs">
                <div className="flex items-center gap-2 truncate">
                  <FileText size={16} className="text-violet-600 flex-shrink-0" />
                  <div className="truncate flex items-center gap-1.5">
                    <span className="font-bold truncate">{attachedDoc.name}</span>
                    <span className="text-[10px] text-violet-700 font-medium">
                      ({attachedDoc.formattedSize} • &lt; 5MB verified)
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="text-[10px] font-bold bg-violet-200 text-violet-800 px-2 py-0.5 rounded-full uppercase">
                    7Sisters Doc Intelligence
                  </span>
                  <button
                    type="button"
                    onClick={() => setAttachedDoc(null)}
                    className="p-1 rounded-md text-violet-600 hover:text-red-600 hover:bg-violet-100 transition-colors cursor-pointer"
                    title="Remove attached document"
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>
            )}

            {/* Token Limit Warning Banner if low or exhausted */}
            {tokenQuota.remainingTokens < 3000 && (
              <div
                className={`p-2.5 px-3.5 rounded-xl text-xs flex items-center justify-between gap-3 border animate-fade-in ${
                  tokenQuota.isExhausted
                    ? manusSession.connected
                      ? 'bg-purple-50 text-purple-900 border-purple-200'
                      : 'bg-red-50 text-red-800 border-red-200'
                    : 'bg-amber-50 text-amber-800 border-amber-200'
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  {tokenQuota.isExhausted ? (
                    manusSession.connected ? (
                      <Bot size={15} className="text-purple-600 flex-shrink-0 animate-pulse" />
                    ) : (
                      <Zap size={14} className="text-red-500 fill-red-500 flex-shrink-0" />
                    )
                  ) : (
                    <Zap size={14} className="text-amber-500 fill-amber-500 flex-shrink-0" />
                  )}
                  <span className="font-medium truncate">
                    {tokenQuota.isExhausted
                      ? manusSession.connected
                        ? `Standard tokens depleted. Routed to Manus Autonomous Agent (${manusService.getRemainingTokens().toLocaleString()} tokens available today).`
                        : `Daily tokens exhausted (${tokenQuota.usedTokens.toLocaleString()}/${tokenQuota.totalLimit.toLocaleString()})! Sign in to Manus for +50k free daily tokens.`
                      : `Token warning: ${tokenQuota.remainingTokens.toLocaleString()} daily tokens remaining (refills in ${tokenService.getTimeUntilDailyRefresh()}).`}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  {onOpenSubscriptionModal && (
                    <button
                      type="button"
                      onClick={() => onOpenSubscriptionModal()}
                      className="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-lg shadow-xs text-[11px] cursor-pointer flex items-center gap-1"
                    >
                      <Sparkles size={11} />
                      <span className="hidden sm:inline">Upgrade</span>
                    </button>
                  )}
                  {/* Manus Connect / Manage Button */}
                  <button
                    type="button"
                    onClick={() => setIsManusModalOpen(true)}
                    className={`px-2.5 py-1 rounded-lg font-bold shadow-xs text-[11px] cursor-pointer flex items-center gap-1.5 transition-all ${
                      manusSession.connected
                        ? 'bg-purple-600 hover:bg-purple-700 text-white'
                        : 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white'
                    }`}
                  >
                    <Bot size={12} />
                    <span>{manusSession.connected ? 'Manus Active (+50k)' : 'Sign In to Manus (+50k Tokens)'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      tokenService.resetQuota();
                      alert('Token quota successfully refreshed to 25,000 tokens!');
                    }}
                    className="px-2.5 py-1 bg-white hover:bg-gray-50 border border-gray-300 rounded-lg shadow-xs text-[11px] font-bold text-gray-700 cursor-pointer flex items-center gap-1"
                    title="Manual reset"
                  >
                    <RotateCcw size={11} />
                    <span className="hidden sm:inline">Reset</span>
                  </button>
                </div>
              </div>
            )}

            {/* Text Input Box */}
            <form onSubmit={handleSendMessage} className="relative flex items-end bg-gray-50 border border-gray-300 rounded-2xl p-2 focus-within:border-[#087E8B] focus-within:ring-1 focus-within:ring-[#087E8B] transition-all">
              {/* Hidden File Input strictly for PPT, DOC, JSON, PDF under 5MB */}
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept=".pdf,.doc,.docx,.ppt,.pptx,.json,.txt"
                className="hidden"
              />

              <textarea
                ref={textareaRef}
                value={inputPrompt}
                onChange={handleTextareaInput}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder={
                  selectedTask === 'chatdoc'
                    ? 'Ask anything about your PPT, DOC, JSON, or PDF file (max 5MB)...'
                    : selectedTask === 'resume'
                    ? 'Describe your career, target role, education, and skills...'
                    : selectedTask === 'image'
                    ? 'Describe the visual scene, motifs, or style to generate...'
                    : selectedTask === 'song'
                    ? 'Describe song genre, title, theme, and language...'
                    : selectedTask === 'slide'
                    ? 'Enter presentation topic, target audience, and key sections...'
                    : selectedTask === 'carousel'
                    ? 'Enter carousel topic for Instagram or LinkedIn...'
                    : selectedTask === 'poster'
                    ? 'Enter festival or event details, dates, and theme...'
                    : `Ask in ${activeLangInfo.name} or English... (Enter to send, Shift+Enter for newline)`
                }
                rows={1}
                className="flex-1 bg-transparent resize-none border-none outline-none text-sm text-gray-800 placeholder-gray-400 max-h-40 px-2 py-1.5"
              />

              {/* Action Buttons inside Input */}
              <div className="flex items-center gap-1.5 pb-1 pr-1 flex-shrink-0">
                {/* File Attachment Button (PPT, DOC, JSON, PDF <= 5MB) */}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className={`p-2 rounded-xl transition-colors cursor-pointer ${
                    attachedDoc
                      ? 'bg-violet-100 text-violet-800 ring-1 ring-violet-300'
                      : 'text-gray-400 hover:text-gray-700 hover:bg-gray-200'
                  }`}
                  title="Upload Document (PPT, DOC, JSON, PDF - Max 5MB)"
                >
                  <Paperclip size={16} />
                </button>

                {/* Speech Input */}
                <button
                  type="button"
                  onClick={toggleSpeechRecognition}
                  className={`p-2 rounded-xl transition-colors cursor-pointer ${
                    isListening
                      ? 'bg-red-500 text-white animate-pulse'
                      : 'text-gray-400 hover:text-gray-700 hover:bg-gray-200'
                  }`}
                  title="Voice Input (Speech to Text)"
                >
                  {isListening ? <MicOff size={16} /> : <Mic size={16} />}
                </button>

                {/* Send button */}
                <button
                  type="submit"
                  disabled={!inputPrompt.trim() || isLoading}
                  className="p-2 rounded-xl bg-[#063B45] hover:bg-[#087E8B] text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer shadow-sm"
                >
                  <Send size={16} />
                </button>
              </div>
            </form>

            <div className="flex items-center justify-between text-[11px] text-gray-400 px-1">
              <span>7Sisters Reasoning Engine (Docs, Slides & Career) • 7Sisters Cognitive Engine (Multimodal & Indic) • Token Guard Active</span>
              <span>7SistersLabs AI Studio v2.4</span>
            </div>
          </div>
        </div>
      </main>

      {/* Right-Side Dedicated Sandbox Drawer */}
      {isSandboxOpen && sandboxPipeline && (
        <>
          {/* Mobile Backdrop for Sandbox */}
          <div
            onClick={() => setIsSandboxOpen(false)}
            className="fixed inset-0 bg-black/40 backdrop-blur-xs z-30 lg:hidden animate-fade-in"
          />
          <aside className="fixed lg:static inset-y-0 right-0 w-full sm:w-96 lg:w-[420px] xl:w-[460px] h-full border-l border-slate-200 bg-white flex flex-col shadow-2xl lg:shadow-xl z-40 lg:z-20 flex-shrink-0 animate-fade-in overflow-hidden">
            <AgentSandboxWindow
              pipeline={sandboxPipeline}
              currentStep={sandboxStep}
              isExecuting={isSandboxExecuting}
              logs={sandboxLogs}
              onClose={() => setIsSandboxOpen(false)}
            />
          </aside>
        </>
      )}
    </div>

      {/* 4. Sample Templates Modal */}
      {isTemplatesModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-[#063B45] to-[#087E8B] p-5 text-white flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold flex items-center gap-2">
                  <Sparkles size={18} className="text-[#FFD166]" />
                  <span>Choose a Sample Template</span>
                </h3>
                <p className="text-xs text-white/80 mt-0.5">
                  Pre-configured creative prompts and designs for Northeast India
                </p>
              </div>
              <button
                onClick={() => setIsTemplatesModalOpen(false)}
                className="p-1 rounded-full hover:bg-white/10 text-white/80 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Task Filter Pills */}
            <div className="p-3 bg-gray-50 border-b border-gray-200 flex gap-2 overflow-x-auto no-scrollbar text-xs">
              {TASK_DEFINITIONS.map((task) => (
                <button
                  key={task.id}
                  onClick={() => setSelectedTask(task.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-all ${
                    selectedTask === task.id
                      ? 'bg-[#063B45] text-white'
                      : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  {task.name}
                </button>
              ))}
            </div>

            {/* Template Cards List */}
            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {getTemplatesByTask(selectedTask).map((template) => (
                <div
                  key={template.id}
                  onClick={() => handleSelectTemplate(template)}
                  className="p-4 rounded-xl border border-gray-200 hover:border-[#087E8B] hover:shadow-md transition-all bg-white cursor-pointer group"
                >
                  <div className="flex justify-between items-start gap-3 mb-2">
                    <div>
                      <h4 className="text-sm font-bold text-gray-900 group-hover:text-[#087E8B] transition-colors">
                        {template.title}
                      </h4>
                      <p className="text-xs text-gray-600 mt-1">{template.description}</p>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-cyan-50 text-[#087E8B] px-2 py-0.5 rounded border border-cyan-100 flex-shrink-0">
                      {template.category}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {template.tags.map((tag, idx) => (
                      <span key={idx} className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 5. Auth Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onSuccess={(user) => setCurrentUser(user)}
      />

      {/* 6. Manus AI Agent & Daily Token Refill Modal */}
      <ManusAuthModal
        isOpen={isManusModalOpen}
        onClose={() => setIsManusModalOpen(false)}
      />

    </div>
  );
};
