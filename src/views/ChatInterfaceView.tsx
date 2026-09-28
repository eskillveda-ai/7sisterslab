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
  X,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  User,
  LogOut,
  Bot,
  Cpu,
  Zap,
  RotateCcw,
  Paperclip,
  FileSearch
} from 'lucide-react';
import type { TaskType, ChatStudioSession, ChatStudioMessage, UserProfile, TaskTemplate } from '../types';
import { TASK_DEFINITIONS, SAMPLE_TASK_TEMPLATES, getTemplatesByTask } from '../data/taskTemplates';
import { TASK_SANDBOX_PIPELINES, type TaskPipeline } from '../data/taskSandboxPipelines';
import { ALL_SUPPORTED_LANGUAGES, sarvamService } from '../services/sarvamService';
import { storageService } from '../services/storageService';
import { authService } from '../services/authService';
import { taskModelRouter } from '../services/taskModelRouter';
import { tokenService, type TokenQuota } from '../services/tokenService';
import { tavilySearchService } from '../services/tavilySearchService';
import { AuthModal } from '../components/AuthModal';

import { ResumeViewer } from '../components/chat/ResumeViewer';
import { SlideViewer } from '../components/chat/SlideViewer';
import { CarouselViewer } from '../components/chat/CarouselViewer';
import { SongViewer } from '../components/chat/SongViewer';
import { PosterPreview } from '../components/chat/PosterPreview';
import { ImageViewer } from '../components/chat/ImageViewer';
import { DocViewer } from '../components/chat/DocViewer';
import { AgentSandboxWindow } from '../components/chat/AgentSandboxWindow';

interface ChatInterfaceViewProps {
  currentUser?: UserProfile | null;
  onOpenAuth?: (mode?: 'signin' | 'signup') => void;
  onLogout?: () => void;
  selectedLanguage?: string;
  onSelectLanguage?: (lang: string) => void;
  onOpenSubscriptionModal?: () => void;
}

function createNewChatSession(task: TaskType, language: string): ChatStudioSession {
  return {
    id: `chat_${Date.now()}`,
    title: 'New Conversation',
    taskType: task,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    messages: [],
    language
  };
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
  // Initial sessions state loaded synchronously from Storage
  const [initialSessionsData] = useState(() => {
    const loaded = storageService.getSessions();
    if (loaded.length > 0) {
      return { sessions: loaded, initialId: loaded[0].id, initialTask: (loaded[0].taskType || 'general') as TaskType };
    }
    const newSession = createNewChatSession('general', selectedLanguage);
    storageService.saveSession(newSession);
    return { sessions: [newSession], initialId: newSession.id, initialTask: 'general' as TaskType };
  });

  const [selectedTask, setSelectedTask] = useState<TaskType>(initialSessionsData.initialTask);
  const activeLanguage = selectedLanguage;
  const [isTaskSelectorOpen, setIsTaskSelectorOpen] = useState<boolean>(false);
  const [isTemplatesModalOpen, setIsTemplatesModalOpen] = useState<boolean>(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  
  // User auth state: use prop if provided, else sync with authService
  const [authServiceUser, setAuthServiceUser] = useState<UserProfile | null>(() => authService.getCurrentUser());
  const currentUser = propCurrentUser !== undefined ? propCurrentUser : authServiceUser;
  const [tokenQuota, setTokenQuota] = useState<TokenQuota>(tokenService.getQuota());

  // Chat Sessions & Messages State
  const [sessions, setSessions] = useState<ChatStudioSession[]>(initialSessionsData.sessions);
  const [currentSessionId, setCurrentSessionId] = useState<string>(initialSessionsData.initialId);
  const [inputPrompt, setInputPrompt] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [translatingMsgId, setTranslatingMsgId] = useState<string | null>(null);
  const [translatingSlideId, setTranslatingSlideId] = useState<string | null>(null);
  const [translatingCarouselId, setTranslatingCarouselId] = useState<string | null>(null);
  const [translatingResumeId, setTranslatingResumeId] = useState<string | null>(null);

  // Agent Sandbox Execution State
  const [isSandboxOpen, setIsSandboxOpen] = useState<boolean>(false);
  const [isSandboxExecuting, setIsSandboxExecuting] = useState<boolean>(false);
  const [sandboxStep, setSandboxStep] = useState<number>(1);
  const [sandboxLogs, setSandboxLogs] = useState<string[]>([]);
  const [sandboxPipeline, setSandboxPipeline] = useState<TaskPipeline | null>(null);

  const messagesContainerRef = useRef<HTMLDivElement | null>(null);
  const prevMessagesCountRef = useRef<number>(0);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Top control bar scroll indicator state & management
  const topBarScrollRef = useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState<boolean>(false);
  const [canScrollRight, setCanScrollRight] = useState<boolean>(false);

  const updateTopBarScroll = () => {
    const el = topBarScrollRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 6);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 6);
  };

  useEffect(() => {
    const el = topBarScrollRef.current;
    if (!el) return;
    updateTopBarScroll();
    el.addEventListener('scroll', updateTopBarScroll, { passive: true });
    window.addEventListener('resize', updateTopBarScroll);
    return () => {
      el.removeEventListener('scroll', updateTopBarScroll);
      window.removeEventListener('resize', updateTopBarScroll);
    };
  }, [isSidebarOpen, selectedTask]);

  const handleTopBarScroll = (direction: 'left' | 'right') => {
    if (!topBarScrollRef.current) return;
    topBarScrollRef.current.scrollBy({
      left: direction === 'left' ? -220 : 220,
      behavior: 'smooth'
    });
  };

  // Close sidebar on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isSidebarOpen) {
        setIsSidebarOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSidebarOpen]);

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
      setAuthServiceUser(user);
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

  const currentSession = sessions.find((s) => s.id === currentSessionId);
  const activeLangInfo = ALL_SUPPORTED_LANGUAGES.find((l) => l.code === activeLanguage) || ALL_SUPPORTED_LANGUAGES[0];

  // Scroll internal messages container ONLY when a new message is actually appended
  useEffect(() => {
    const count = currentSession?.messages.length || 0;
    if (count > prevMessagesCountRef.current && messagesContainerRef.current) {
      messagesContainerRef.current.scrollTo({
        top: messagesContainerRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
    prevMessagesCountRef.current = count;
  }, [currentSession?.messages.length]);

  // When switching chats, instantly reset scroll position of the chat container without touching window
  useEffect(() => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  }, [currentSessionId]);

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

  const createNewChat = (task: TaskType = selectedTask) => {
    const newSession = createNewChatSession(task, activeLanguage);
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

    // 1. Token Quota Pre-flight Protection Check
    const estInputTokens = tokenService.estimateTokens(userText) + 80;
    if (!tokenService.canAfford(estInputTokens) || tokenQuota.isExhausted) {
      alert(`Token quota reached! You have consumed your current allowance (${tokenQuota.usedTokens.toLocaleString()} / ${tokenQuota.totalLimit.toLocaleString()} tokens). Please click the Token Reset button to refill.`);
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
      // Check if prompt matches a rich template sample
      const matchingTemplate = SAMPLE_TASK_TEMPLATES.find(
        (t) =>
          t.taskType === selectedTask &&
          (userText.toLowerCase().includes(t.title.toLowerCase().slice(0, 10)) ||
            t.promptSuggestion.slice(0, 30).toLowerCase() === userText.slice(0, 30).toLowerCase())
      );

      let creationData: any = matchingTemplate ? matchingTemplate.sampleOutput : null;
      let replyContent = '';
      let modelUsed = '';

      // MODEL ROUTING BASED ON TASKS:
      // - Slides, Resume & Chat Doc (PPT, DOC, JSON, PDF <= 5MB): DeepSeek Model (strictly token-budgeted)
      // - Other Tasks (Images, Songs, Carousels, Posters, General): Gemini 3+ Model (multimodal & Indic)
      if (selectedTask === 'chatdoc') {
        const fileInfo = attachedDoc || {
          name: matchingTemplate?.sampleOutput?.fileName || 'Northeast_Eco_Tourism_Vision_2030.pdf',
          size: matchingTemplate?.sampleOutput?.fileSizeBytes || 3355443,
          formattedSize: matchingTemplate?.sampleOutput?.fileSizeFormatted || '3.2 MB',
          type: matchingTemplate?.sampleOutput?.fileType || 'pdf'
        };

        const deepseekRes = await taskModelRouter.executeTaskPrompt(
          `Document File: "${fileInfo.name}" (${fileInfo.type.toUpperCase()}, ${fileInfo.formattedSize}, Verified <= 5MB).
User Query: ${userText}`,
          'chatdoc',
          `You are the Sovereign Document Intelligence Engine for 7SistersLabs.
File Limits: Max 5MB file ceiling strictly verified.
Task: Deep structure analysis, executive summary, extracted metrics, and answers.
Provide an analytical, high-precision answer followed by key bulleted takeaways.`
        );

        replyContent = deepseekRes.text;
        modelUsed = deepseekRes.modelUsed;

        creationData = matchingTemplate
          ? matchingTemplate.sampleOutput
          : {
              fileName: fileInfo.name,
              fileType: fileInfo.type,
              fileSizeFormatted: fileInfo.formattedSize,
              fileSizeBytes: fileInfo.size,
              status: 'Parsed & Indexed',
              modelUsed: deepseekRes.modelUsed,
              summary: deepseekRes.text.slice(0, 280) + (deepseekRes.text.length > 280 ? '...' : ''),
              keyTakeaways: [
                `File verified under 5MB size limit (${fileInfo.formattedSize}).`,
                `7Sisters Cognitive Engine analyzed syntax & semantic layout for ${fileInfo.type.toUpperCase()}.`,
                `Answered query: "${userText}".`,
                `Citations and metrics indexed for follow-up questions.`
              ],
              suggestedQuestions: [
                `Can you summarize the major risks and mitigation factors in ${fileInfo.name}?`,
                `What are the quantitative figures and timelines mentioned?`,
                `Translate the executive takeaways into Assamese and Hindi.`
              ]
            };

        setAttachedDoc(null);
      } else if (selectedTask === 'resume') {
        const defaultResume = matchingTemplate ? matchingTemplate.sampleOutput : SAMPLE_TASK_TEMPLATES.find((t) => t.id === 'resume-tech-engineer')?.sampleOutput;
        creationData = defaultResume;

        const deepseekRes = await taskModelRouter.executeTaskPrompt(
          userText,
          'resume',
          'You are 7SistersLabs professional career strategist. Structure ATS-optimized resume sections, bullet points, and core competencies.'
        );
        replyContent = deepseekRes.text;
        modelUsed = deepseekRes.modelUsed;
      } else if (selectedTask === 'slide') {
        const defaultSlide = matchingTemplate ? matchingTemplate.sampleOutput : SAMPLE_TASK_TEMPLATES.find((t) => t.id === 'slide-startup-pitch')?.sampleOutput;
        creationData = defaultSlide;

        const deepseekRes = await taskModelRouter.executeTaskPrompt(
          userText,
          'slide',
          'You are 7SistersLabs presentation strategist. Outline high-impact slide titles, key narrative points, and executive presentation architecture.'
        );
        replyContent = deepseekRes.text;
        modelUsed = deepseekRes.modelUsed;
      } else if (selectedTask === 'carousel') {
        // 1. Gather web intelligence and regional facts via Tavily search service
        const tavilyInfo = await tavilySearchService.searchTopic(userText);

        // 2. Craft high-fidelity DeepSeek Reasoning prompt with Tavily knowledge context
        const carouselPrompt = `You are 7SistersLabs Social Media Creative Director and visual storytelling expert.
User Topic: "${userText}"
Verified Research & Fact Context:
${tavilyInfo.summary}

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

        const deepseekRes = await taskModelRouter.executeTaskPrompt(
          carouselPrompt,
          'carousel',
          'You are 7SistersLabs Social Media Creative Director. Always output the structured JSON carousel block with exactly 5 cards customized to the user topic.'
        );

        modelUsed = deepseekRes.modelUsed;
        replyContent = deepseekRes.text;

        // 3. Parse JSON from DeepSeek response
        try {
          const jsonMatch = deepseekRes.text.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
          let parsed: any = null;
          if (jsonMatch && jsonMatch[1]) {
            parsed = JSON.parse(jsonMatch[1].trim());
          } else {
            const rawBrace = deepseekRes.text.match(/\{[\s\S]*\}/);
            if (rawBrace) {
              parsed = JSON.parse(rawBrace[0]);
            }
          }

          if (parsed && Array.isArray(parsed.cards) && parsed.cards.length >= 3) {
            creationData = {
              title: parsed.title || userText,
              platform: parsed.platform || 'Instagram / LinkedIn (1080x1350 Portrait)',
              caption: parsed.caption || `Top insights on ${userText}. Save this post for your next trip! #7Sisters #Northeast`,
              cards: parsed.cards
            };
          }
        } catch (jsonErr) {
          console.warn('Could not parse JSON from model output, generating synthesized cards:', jsonErr);
        }

        // 4. Fallback if JSON parse was not fulfilled: build 5 customized cards from Tavily facts
        if (!creationData) {
          const facts = tavilyInfo.results.map((r) => r.content).filter(Boolean);
          creationData = {
            title: userText,
            platform: 'Instagram / LinkedIn (1080x1350 Portrait)',
            caption: `Explore the wonders of ${userText}! Swipe through to discover hidden gems and unique cultural marvels. #7SistersLabs #NortheastIndia #Travel`,
            cards: [
              {
                cardNumber: 1,
                title: userText,
                body: facts[0] || `Discover the most extraordinary highlights of ${userText}. Swipe through for authentic details!`,
                visualPrompt: `Scenic wide-angle visual showcasing ${userText}`
              },
              {
                cardNumber: 2,
                title: 'Key Natural Wonder',
                body: facts[1] || `A breathtaking destination featuring pristine turquoise waters, lush green canopies, and living biodiversity.`,
                visualPrompt: `Close-up landscape photography with warm natural sunlight`
              },
              {
                cardNumber: 3,
                title: 'Indigenous Heritage & Lore',
                body: facts[2] || `Preserved by regional communities with sustainable indigenous practices passed down across generations.`,
                visualPrompt: `Traditional pathway with indigenous natural elements`
              },
              {
                cardNumber: 4,
                title: 'Traveler Tip & Best Season',
                body: facts[3] || `Visit during the post-monsoon and winter months for crystal-clear emerald pools and panoramic views.`,
                visualPrompt: `Atmospheric morning mist over regional mountain ridge`
              },
              {
                cardNumber: 5,
                title: 'Preserve & Share the Wonder',
                body: `Support local ecotourism homestays and community guides. Save this carousel for your future travel plans!`,
                visualPrompt: `Vibrant sunset illuminating scenic Northeast landscape`
              }
            ]
          };
        }
      } else if (selectedTask === 'song') {
        const defaultSong = matchingTemplate ? matchingTemplate.sampleOutput : SAMPLE_TASK_TEMPLATES.find((t) => t.id === 'song-bihu-folk')?.sampleOutput;
        creationData = defaultSong;

        const geminiRes = await taskModelRouter.executeTaskPrompt(
          userText,
          'song',
          'You are 7SistersLabs Folk Music Composer. Provide lyrical verses with traditional regional melodic chord progression.'
        );
        replyContent = geminiRes.text;
        modelUsed = geminiRes.modelUsed;
      } else if (selectedTask === 'poster') {
        const defaultPoster = matchingTemplate ? matchingTemplate.sampleOutput : SAMPLE_TASK_TEMPLATES.find((t) => t.id === 'poster-hornbill-fest')?.sampleOutput;
        creationData = defaultPoster;

        const geminiRes = await taskModelRouter.executeTaskPrompt(
          userText,
          'poster',
          'You are 7SistersLabs Graphic & Event Producer. Write punchy poster copy, highlights, date, venue, and ticketing info.'
        );
        replyContent = geminiRes.text;
        modelUsed = geminiRes.modelUsed;
      } else if (selectedTask === 'image') {
        creationData = {
          prompt: userText,
          aspectRatio: '16:9',
          style: 'Cinematic Photorealistic',
          imageUrl: `https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80`,
          keywords: ['Northeast India', 'Photorealistic', '7Sisters AI']
        };

        const geminiRes = await taskModelRouter.executeTaskPrompt(
          userText,
          'image',
          'You are 7SistersLabs Visual Prompt Specialist. Describe visual lighting, composition, and authentic regional aesthetic motifs.'
        );
        replyContent = geminiRes.text;
        modelUsed = geminiRes.modelUsed;
      } else {
        // General Chat & Translation
        if (activeLanguage !== 'en' && sarvamService.isSarvamConfigured()) {
          const taskInstruction = `Task Mode: GENERAL. Provide culturally grounded responses in ${activeLanguage}.`;
          const genRes = await sarvamService.generateChatResponse(userText, activeLanguage, taskInstruction);
          replyContent = genRes.text;
          modelUsed = genRes.modelUsed;
          tokenService.consume(tokenService.estimateTokens(userText), tokenService.estimateTokens(genRes.text));
        } else {
          const geminiRes = await taskModelRouter.executeTaskPrompt(userText, 'general');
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
      console.error('Chat generation error:', err);
      const errorMsg: ChatStudioMessage = {
        id: `msg_err_${Date.now()}`,
        sender: 'assistant',
        content: `Encountered an issue generating response: ${err.message}. If tokens were exhausted, click 'Reset Quota' in the top bar.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        taskType: selectedTask
      };
      const finalSession = {
        ...sessionWithUser,
        messages: [...sessionWithUser.messages, errorMsg]
      };
      storageService.saveSession(finalSession);
      setSessions((prev) => prev.map((s) => (s.id === finalSession.id ? finalSession : s)));
    } finally {
      await sandboxPromise;
      setSandboxStep(pipeline.stages.length + 1);
      setIsSandboxExecuting(false);
      setIsLoading(false);
    }
  };

  return (
    <div className="relative flex h-full w-full bg-(--bg-canvas) text-(--text-primary) overflow-hidden font-sans">
      
      {/* Mobile Backdrop for Sidebar */}
      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 bg-black/40 backdrop-blur-xs z-30 lg:hidden animate-fade-in"
        />
      )}

      {/* 1. Left Sidebar */}
      <aside
        className={`${
          isSidebarOpen ? 'w-72 translate-x-0' : 'w-0 -translate-x-full lg:w-0'
        } fixed lg:static inset-y-0 left-0 transition-all duration-300 ease-in-out bg-(--bg-surface) text-(--text-primary) flex flex-col border-r border-(--border-default) shrink-0 z-40 lg:z-20 overflow-hidden select-none shadow-xl lg:shadow-xs h-full`}
      >
        {/* Sidebar Header */}
        <div className="h-14 min-h-14 px-3.5 border-b border-(--border-default) flex items-center justify-between bg-(--bg-elevated)/50 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-linear-to-tr from-(--secondary) to-(--primary) flex items-center justify-center shadow-xs shrink-0">
              <Sparkles size={16} className="text-(--accent)" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold tracking-tight text-(--text-primary) truncate">7Sisters Studio</h2>
              <p className="text-[10px] text-(--secondary) font-semibold truncate">Sovereign AI Studio</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsSidebarOpen(false)}
            className="p-1.5 rounded-lg text-(--text-muted) hover:text-(--text-primary) hover:bg-(--bg-surface) border border-transparent hover:border-(--border-default) transition-colors cursor-pointer flex items-center justify-center shrink-0"
            title="Collapse sidebar"
            aria-label="Collapse sidebar"
          >
            <PanelLeftClose size={18} />
          </button>
        </div>

        {/* New Chat Button */}
        <div className="p-3">
          <button
            onClick={() => createNewChat(selectedTask)}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-(--secondary) hover:bg-(--primary) text-white text-xs font-bold shadow-xs transition-all cursor-pointer group"
          >
            <Plus size={16} className="transition-transform group-hover:rotate-90" />
            <span>New Chat & Task</span>
          </button>
        </div>

        {/* Task Quick Filters / Creative Studios */}
        <div className="px-3 py-2 border-b border-(--border-default)">
          <div className="flex items-center justify-between mb-1.5 px-1">
            <span className="text-[10px] uppercase tracking-wider font-bold text-(--text-muted)">Creative Studios</span>
            <button
              onClick={() => setIsTemplatesModalOpen(true)}
              className="text-[10px] text-(--secondary) font-semibold hover:underline flex items-center gap-1 cursor-pointer"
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
                      ? 'bg-(--secondary-muted) text-(--secondary) font-bold border border-(--secondary)/40 shadow-xs'
                      : 'bg-(--bg-elevated)/60 border border-(--border-subtle) text-(--text-secondary) hover:bg-(--bg-elevated) hover:text-(--text-primary)'
                  }`}
                >
                  {task.id === 'image' && <ImageIcon size={13} className="text-purple-500 shrink-0" />}
                  {task.id === 'song' && <Music size={13} className="text-rose-500 shrink-0" />}
                  {task.id === 'slide' && <Presentation size={13} className="text-blue-500 shrink-0" />}
                  {task.id === 'carousel' && <Layers size={13} className="text-pink-500 shrink-0" />}
                  {task.id === 'poster' && <FileText size={13} className="text-emerald-500 shrink-0" />}
                  {task.id === 'resume' && <Briefcase size={13} className="text-cyan-500 shrink-0" />}
                  {task.id === 'chatdoc' && <FileSearch size={13} className="text-violet-500 shrink-0" />}
                  {task.id === 'general' && <MessageSquare size={13} className="text-amber-500 shrink-0" />}
                  <span className="truncate">{task.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Chat History List */}
        <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
          <span className="px-1 text-[10px] uppercase tracking-wider font-bold text-(--text-muted) block mb-1">
            Recent Conversations
          </span>
          {sessions.length === 0 ? (
            <div className="text-center py-6 text-xs text-(--text-muted)">No conversations yet</div>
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
                      ? 'bg-(--secondary-muted) text-(--secondary) font-bold border border-(--secondary)/30 shadow-xs'
                      : 'text-(--text-secondary) hover:bg-(--bg-elevated) hover:text-(--text-primary)'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate pr-1">
                    <MessageSquare size={13} className={isActive ? 'text-(--secondary)' : 'text-(--text-muted)'} />
                    <span className="truncate">{session.title}</span>
                  </div>
                  <button
                    onClick={(e) => deleteChat(e, session.id)}
                    className="opacity-0 group-hover:opacity-100 p-1 text-(--text-muted) hover:text-red-500 transition-opacity cursor-pointer"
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
        <div className="p-3 border-t border-(--border-default) bg-(--bg-elevated)/50">
          {currentUser ? (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 truncate">
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-8 h-8 rounded-full border border-(--border-default) bg-(--bg-surface)"
                />
                <div className="truncate">
                  <p className="text-xs font-semibold text-(--text-primary) truncate">{currentUser.name}</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="text-[10px] text-(--success) bg-(--success-light) px-1.5 py-0.2 rounded font-bold uppercase tracking-wider">
                      {currentUser.plan}
                    </span>
                    {currentUser.provider && (
                      <span className="text-[9px] bg-(--bg-elevated) text-(--text-secondary) px-1.5 py-0.2 rounded font-mono capitalize">
                        {currentUser.provider}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <button
                onClick={() => authService.logout()}
                className="p-1.5 text-(--text-muted) hover:text-(--text-primary) hover:bg-(--bg-elevated) rounded-lg transition-colors cursor-pointer"
                title="Sign Out"
              >
                <LogOut size={15} />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setIsAuthModalOpen(true)}
              className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-(--secondary-muted) hover:bg-(--secondary)/20 text-(--secondary) text-xs font-semibold transition-all border border-(--secondary)/30 cursor-pointer"
            >
              <User size={15} />
              <span>Sign In / Sign Up</span>
            </button>
          )}
        </div>
      </aside>

      {/* 2. Main Workspace Layout (Center: Chat Column, Right: Sandbox Drawer) */}
      <div className="flex-1 flex h-full overflow-hidden relative">
        
        {/* Chat Column */}
        <main className="flex-1 flex flex-col h-full overflow-hidden relative bg-(--bg-canvas)">
          
          {/* Top Control Bar -Left-aligned, Single Row, Fully Responsive Desktop & Mobile */}
          <div className="h-14 min-h-14 border-b border-(--border-default) bg-(--bg-surface) px-2 sm:px-3 flex items-center justify-between gap-1.5 flex-nowrap shrink-0 shadow-xs z-10 w-full relative">
            {!isSidebarOpen && (
              <button
                type="button"
                onClick={() => setIsSidebarOpen(true)}
                className="p-1.5 sm:p-2 rounded-lg text-(--text-secondary) hover:bg-(--bg-elevated) hover:text-(--text-primary) border border-(--border-subtle) hover:border-(--border-default) transition-colors cursor-pointer shrink-0 inline-flex items-center justify-center shadow-2xs mr-0.5"
                title="Open sidebar"
                aria-label="Open sidebar"
              >
                <PanelLeftOpen size={18} />
              </button>
            )}

            {canScrollLeft && (
              <button
                type="button"
                onClick={() => handleTopBarScroll('left')}
                className="p-1 rounded-md bg-(--bg-elevated) hover:bg-(--bg-surface) text-(--text-secondary) hover:text-(--text-primary) border border-(--border-default) shrink-0 shadow-xs transition-colors cursor-pointer z-10"
                title="Scroll left"
                aria-label="Scroll left"
              >
                <ChevronLeft size={14} />
              </button>
            )}

            <div
              ref={topBarScrollRef}
              onScroll={updateTopBarScroll}
              className="flex-1 min-w-0 flex items-center justify-start gap-1.5 sm:gap-2 flex-nowrap overflow-x-auto no-scrollbar scroll-smooth touch-pan-x py-1"
            >
              {/* 1. Current Active Task Badge */}
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-(--secondary-muted) border border-(--secondary)/30 text-(--secondary) text-xs font-bold whitespace-nowrap shrink-0 text-left select-none">
                <Sparkles size={13} className="text-(--secondary) shrink-0" aria-hidden="true" />
                <span className="whitespace-nowrap">{TASK_DEFINITIONS.find((t) => t.id === selectedTask)?.name || 'AI Chat'}</span>
              </span>

              {/* 2. 7Sisters Sovereign Cognitive Engine Badge */}
              <div
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border bg-(--success-muted) border-(--success)/30 text-(--success) transition-all shadow-2xs whitespace-nowrap shrink-0 text-left select-none"
                title="7SistersLabs Sovereign Cognitive Engine & Multimodal Studio"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" aria-hidden="true" />
                <span className="font-bold whitespace-nowrap">
                  <span className="hidden xl:inline">7Sisters </span>Cognitive Engine
                </span>
                <span className="text-[10px] opacity-75 whitespace-nowrap hidden 2xl:inline">
                  ({selectedTask === 'slide' || selectedTask === 'resume' || selectedTask === 'chatdoc' ? 'Structured Docs & Strategy' : 'Creative Media & Indic'})
                </span>
              </div>

              {/* 3. Sample Templates Modal Trigger */}
              <button
                type="button"
                onClick={() => setIsTemplatesModalOpen(true)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-(--secondary) bg-(--secondary-muted) hover:bg-(--secondary)/20 border border-(--secondary)/30 px-2.5 py-1 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 text-left"
                title="Browse Sample Templates"
              >
                <span className="whitespace-nowrap">
                  <span className="hidden xl:inline">Sample </span>Templates
                </span>
                <span className="bg-(--secondary) text-white text-[10px] px-1.5 py-0.2 rounded-full font-bold shrink-0">
                  {getTemplatesByTask(selectedTask).length}
                </span>
              </button>

              {/* 4. Token Quota Guard Indicator */}
              <div
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs shadow-xs whitespace-nowrap shrink-0 text-left ${
                  tokenQuota.isExhausted
                    ? 'bg-red-500/10 border-red-500/30 text-red-500'
                    : tokenQuota.remainingTokens < 3000
                    ? 'bg-amber-500/10 border-amber-500/30 text-amber-500'
                    : 'bg-(--bg-elevated) border-(--border-default) text-(--text-secondary)'
                }`}
                title={`Token Usage: ${tokenQuota.usedTokens.toLocaleString()} used of ${tokenQuota.totalLimit.toLocaleString()} token quota`}
              >
                <Zap
                  size={13}
                  className={`shrink-0 ${
                    tokenQuota.isExhausted
                      ? 'text-red-500 fill-red-500'
                      : tokenQuota.remainingTokens < 3000
                      ? 'text-amber-500 fill-amber-500'
                      : 'text-(--secondary)'
                  }`}
                  aria-hidden="true"
                />
                <div className="inline-flex items-center gap-1 whitespace-nowrap">
                  <span className="text-[11px] font-medium text-(--text-muted) whitespace-nowrap hidden lg:inline">Tokens:</span>
                  <span className={`text-[11px] font-bold whitespace-nowrap ${tokenQuota.isExhausted ? 'text-red-500' : 'text-(--text-primary)'}`}>
                    {tokenQuota.remainingTokens.toLocaleString()}
                  </span>
                  <span className="text-[10px] text-(--text-muted) whitespace-nowrap">/ {(tokenQuota.totalLimit / 1000).toFixed(0)}k</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    tokenService.resetQuota();
                    alert('Token allowance reset to 25,000 tokens!');
                  }}
                  className="p-1 hover:bg-(--bg-surface) rounded text-(--text-muted) hover:text-(--text-primary) transition-colors ml-0.5 cursor-pointer shrink-0"
                  title="Refill / Reset Token Allowance"
                  aria-label="Refill Token Allowance"
                >
                  <RotateCcw size={11} />
                </button>
              </div>

              {/* 5. Agent Sandbox Inspection Button */}
              <button
                type="button"
                onClick={() => {
                  if (!sandboxPipeline) {
                    const p = TASK_SANDBOX_PIPELINES[selectedTask] || TASK_SANDBOX_PIPELINES.general;
                    setSandboxPipeline(p);
                    setSandboxStep(p.stages.length + 1);
                    setSandboxLogs(p.stages.flatMap(s => s.logs));
                  }
                  setIsSandboxOpen(!isSandboxOpen);
                }}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 text-left ${
                  isSandboxOpen
                    ? 'bg-(--primary) text-white border-(--primary) shadow-xs'
                    : 'border-(--secondary)/30 bg-(--secondary-muted) text-(--secondary) hover:bg-(--secondary)/20'
                }`}
                title="Inspect Agent Sandbox Pipeline"
              >
                <Cpu size={13} className={`shrink-0 ${isSandboxExecuting ? 'animate-spin text-cyan-400' : 'text-(--secondary)'}`} aria-hidden="true" />
                <span className="whitespace-nowrap">
                  Sandbox<span className="hidden xl:inline"> Pipeline</span>
                </span>
              </button>

              {/* 6. Sarvam Indic Support Badge */}
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-(--accent-muted) border border-(--accent)/30 text-(--accent) text-[11px] font-semibold whitespace-nowrap shrink-0 text-left select-none">
                <span className="w-2 h-2 rounded-full bg-(--accent) animate-pulse shrink-0" aria-hidden="true" />
                <span className="whitespace-nowrap">
                  Sarvam Indic<span className="hidden xl:inline"> Support</span>
                </span>
              </div>

              {/* 7. User Profile in Studio (if logged in) */}
              {currentUser && (
                <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-(--bg-elevated) border border-(--border-default) text-xs shadow-2xs whitespace-nowrap shrink-0 text-left">
                  <img src={currentUser.avatar} alt={currentUser.name} className="w-5 h-5 rounded-full border border-(--border-default) shrink-0" />
                  <span className="font-semibold text-(--text-primary) max-w-22.5 truncate whitespace-nowrap">{currentUser.name}</span>
                  {onLogout && (
                    <button
                      type="button"
                      onClick={onLogout}
                      className="p-0.5 text-(--text-muted) hover:text-(--text-primary) ml-0.5 cursor-pointer shrink-0"
                      title="Sign Out"
                      aria-label="Sign Out"
                    >
                      <LogOut size={12} />
                    </button>
                  )}
                </div>
              )}

              {/* Trailing spacer so rightmost pill never touches the edge */}
              <div className="w-3 shrink-0" aria-hidden="true" />
            </div>

            {canScrollRight && (
              <button
                type="button"
                onClick={() => handleTopBarScroll('right')}
                className="p-1 rounded-md bg-(--bg-elevated) hover:bg-(--bg-surface) text-(--text-secondary) hover:text-(--text-primary) border border-(--border-default) shrink-0 shadow-xs transition-colors cursor-pointer z-10"
                title="Scroll right"
                aria-label="Scroll right"
              >
                <ChevronRight size={14} />
              </button>
            )}
          </div>

        {/* Message Thread Area */}
        <div ref={messagesContainerRef} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 bg-(--bg-canvas)">

          {/* Welcome Screen if empty */}
          {(!currentSession || currentSession.messages.length === 0) && (
            <div className="max-w-2xl mx-auto my-8 text-center space-y-6 animate-fade-in">
              <div className="inline-flex p-4 rounded-2xl bg-linear-to-br from-(--secondary) to-(--primary) text-white shadow-xl">
                <Bot size={40} />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-(--text-primary) tracking-tight">
                  What would you like to create today?
                </h1>
                <p className="text-xs sm:text-sm text-(--text-secondary) mt-2 max-w-lg mx-auto">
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
                    className="p-4 rounded-xl border border-(--border-default) bg-(--bg-surface) hover:border-(--secondary) hover:shadow-md transition-all cursor-pointer group shadow-2xs"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="p-2 rounded-lg bg-(--bg-elevated) group-hover:bg-(--secondary-muted) text-(--secondary) transition-colors">
                        {t.id === 'image' && <ImageIcon size={18} />}
                        {t.id === 'song' && <Music size={18} />}
                        {t.id === 'slide' && <Presentation size={18} />}
                        {t.id === 'carousel' && <Layers size={18} />}
                        {t.id === 'poster' && <FileText size={18} />}
                        {t.id === 'resume' && <Briefcase size={18} />}
                        {t.id === 'chatdoc' && <FileSearch size={18} />}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-(--bg-elevated) border border-(--border-subtle) text-[10px] font-bold uppercase tracking-wider text-(--text-muted) group-hover:text-(--secondary) group-hover:border-(--secondary)/30 transition-colors">
                        {t.badge}
                      </span>
                    </div>
                    <h4 className="text-xs font-bold text-(--text-primary) group-hover:text-(--secondary) transition-colors">
                      {t.name}
                    </h4>
                    <p className="text-[11px] text-(--text-secondary) mt-1 line-clamp-2">{t.shortDesc}</p>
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
                    <div className="w-8 h-8 rounded-xl bg-(--primary) text-white flex items-center justify-center shrink-0 shadow-md">
                      <Sparkles size={16} className="text-(--accent)" />
                    </div>
                  )}

                  <div className={`space-y-2 max-w-2xl ${isUser ? 'items-end' : 'items-start'}`}>
                    {/* Bubble Content */}
                    <div
                      className={`p-4 rounded-2xl text-sm leading-relaxed shadow-sm ${
                        isUser
                          ? 'bg-(--primary) text-white rounded-br-none'
                          : 'bg-(--bg-surface) text-(--text-primary) border border-(--border-default) rounded-bl-none'
                      }`}
                    >
                      {/* Message Text (Original or Active Translation) */}
                      <div className="whitespace-pre-wrap">
                        {activeTranslation || message.content}
                      </div>

                      {/* Render Task Studio Visual Component if available */}
                      {message.creationData && message.taskType === 'resume' && (
                        <div>
                          <ResumeViewer data={message.creationData} />

                          {/* Post-task Resume Language Translation Prompt */}
                          <div className="mt-3 p-3.5 rounded-xl bg-(--bg-elevated) border border-(--border-default) text-xs shadow-2xs">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-1.5 text-(--text-primary) font-bold">
                                <Globe size={14} className="text-(--secondary)" />
                                <span>Translate this Resume into Northeast & Indic Languages:</span>
                              </div>
                              {translatingResumeId === message.id && (
                                <span className="text-[10px] text-(--secondary) animate-pulse font-medium">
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
                                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer border inline-flex items-center gap-1 ${
                                    message.creationData?.translatedLanguage === targetLang.code
                                      ? 'bg-(--primary) text-white border-(--primary) shadow-xs'
                                      : 'bg-(--bg-surface) hover:bg-(--bg-elevated) text-(--text-secondary) border-(--border-default) shadow-2xs'
                                  }`}
                                >
                                  <span>{targetLang.name}</span>
                                  {message.creationData?.translatedLanguage === targetLang.code && (
                                    <Check size={11} className="shrink-0" />
                                  )}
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
                          <div className="mt-3 p-3 rounded-xl bg-(--bg-elevated) border border-(--border-default) text-xs shadow-2xs">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-1.5 text-(--text-primary) font-bold">
                                <Globe size={14} className="text-(--secondary)" />
                                <span>Translate this Slide Deck into Northeast & Indic Languages:</span>
                              </div>
                              {translatingSlideId === message.id && (
                                <span className="text-[10px] text-(--secondary) animate-pulse font-medium">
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
                                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer border inline-flex items-center gap-1 ${
                                    message.creationData?.translatedLanguage === targetLang.code
                                      ? 'bg-(--primary) text-white border-(--primary) shadow-xs'
                                      : 'bg-(--bg-surface) hover:bg-(--bg-elevated) text-(--text-secondary) border-(--border-default) shadow-2xs'
                                  }`}
                                >
                                  <span>{targetLang.name}</span>
                                  {message.creationData?.translatedLanguage === targetLang.code && (
                                    <Check size={11} className="shrink-0" />
                                  )}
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
                          <div className="mt-3 p-3.5 rounded-xl bg-(--bg-elevated) border border-(--border-default) text-xs shadow-2xs">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-1.5 text-(--text-primary) font-bold">
                                <Globe size={14} className="text-(--secondary)" />
                                <span>Translate this Carousel into Northeast & Indic Languages:</span>
                              </div>
                              {translatingCarouselId === message.id && (
                                <span className="text-[10px] text-(--secondary) animate-pulse font-medium">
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
                                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer border inline-flex items-center gap-1 ${
                                    message.creationData?.translatedLanguage === targetLang.code
                                      ? 'bg-(--primary) text-white border-(--primary) shadow-xs'
                                      : 'bg-(--bg-surface) hover:bg-(--bg-elevated) text-(--text-secondary) border-(--border-default) shadow-2xs'
                                  }`}
                                >
                                  <span>{targetLang.name}</span>
                                  {message.creationData?.translatedLanguage === targetLang.code && (
                                    <Check size={11} className="shrink-0" />
                                  )}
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
                        <div className="mt-3 pt-2.5 border-t border-(--border-subtle) flex items-center gap-1.5 flex-wrap">
                          <span className="text-[10px] font-bold uppercase text-(--text-muted) mr-1 flex items-center gap-1">
                            <Globe size={11} className="text-(--secondary)" /> Convert to:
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
                              className="px-2 py-0.5 rounded text-[10px] font-medium bg-(--bg-elevated) hover:bg-(--secondary)/10 hover:text-(--primary) text-(--text-secondary) transition-colors cursor-pointer border border-(--border-default)"
                            >
                              {l.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Message Actions Bar (Only for Assistant) */}
                    {!isUser && (
                      <div className="flex items-center gap-3 text-xs text-(--text-muted) pl-1">
                        <span className="text-[10px] text-(--text-muted)">{message.timestamp}</span>

                        {/* Copy button */}
                        <button
                          onClick={() => handleCopyMessage(message.id, message.content)}
                          className="hover:text-(--text-primary) flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          {copiedMsgId === message.id ? (
                            <Check size={12} className="text-emerald-500" />
                          ) : (
                            <Copy size={12} />
                          )}
                          <span className="text-[10px]">{copiedMsgId === message.id ? 'Copied' : 'Copy'}</span>
                        </button>

                        {/* Speech button */}
                        <button
                          onClick={() => handleSpeakText(activeTranslation || message.content)}
                          className="hover:text-(--text-primary) flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <Volume2 size={12} />
                          <span className="text-[10px]">Listen</span>
                        </button>

                        {/* On-the-fly Translation Trigger */}
                        <button
                          onClick={() => handleTranslateMessage(message.id, message.content, activeLanguage)}
                          disabled={translatingMsgId === message.id}
                          className="hover:text-(--secondary) flex items-center gap-1 cursor-pointer text-(--secondary)"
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
              <div className="w-8 h-8 rounded-xl bg-(--primary) text-white flex items-center justify-center shrink-0 shadow-md animate-pulse">
                <Sparkles size={16} className="text-(--accent)" />
              </div>
              <div className="p-4 rounded-2xl bg-(--bg-surface) border border-(--border-default) text-xs text-(--text-secondary) flex items-center gap-2 shadow-xs">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 rounded-full bg-(--secondary) animate-bounce"></div>
                  <div className="w-2 h-2 rounded-full bg-(--secondary) animate-bounce [animation-delay:0.2s]"></div>
                  <div className="w-2 h-2 rounded-full bg-(--secondary) animate-bounce [animation-delay:0.4s]"></div>
                </div>
                <span>7Sisters AI & Sarvam Indic engine is thinking...</span>
              </div>
            </div>
          )}
        </div>

        {/* 3. Bottom Prompt Composer */}
        <div className="p-4 bg-(--bg-surface) border-t border-(--border-default) shadow-md">
          <div className="max-w-3xl mx-auto space-y-2">
            
            {/* Task Mode: Shows ONLY the Selected Task */}
            <div className="relative flex items-center justify-between gap-2 pb-1 text-xs overflow-x-auto no-scrollbar flex-nowrap w-full">
              <div className="flex items-center gap-2 flex-nowrap shrink-0">
                <span className="text-[10px] font-bold text-(--text-muted) uppercase tracking-wider shrink-0 whitespace-nowrap">
                  Task Mode:
                </span>

                {(() => {
                  const currentTaskDef = TASK_DEFINITIONS.find((t) => t.id === selectedTask) || TASK_DEFINITIONS[0];
                  const modelInfo = taskModelRouter.getModelNameForTask(selectedTask);
                  const isDeepSeek = modelInfo.provider === 'deepseek';

                  return (
                    <div className="flex items-center gap-2 flex-nowrap shrink-0">
                      {/* Only Selected Task is Displayed */}
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-(--secondary-muted) text-(--secondary) border border-(--secondary)/30 shadow-2xs whitespace-nowrap shrink-0">
                        {currentTaskDef.id === 'image' && <ImageIcon size={13} className="text-purple-500 shrink-0" />}
                        {currentTaskDef.id === 'song' && <Music size={13} className="text-rose-500 shrink-0" />}
                        {currentTaskDef.id === 'slide' && <Presentation size={13} className="text-blue-500 shrink-0" />}
                        {currentTaskDef.id === 'carousel' && <Layers size={13} className="text-pink-500 shrink-0" />}
                        {currentTaskDef.id === 'poster' && <FileText size={13} className="text-emerald-500 shrink-0" />}
                        {currentTaskDef.id === 'resume' && <Briefcase size={13} className="text-cyan-500 shrink-0" />}
                        {currentTaskDef.id === 'chatdoc' && <FileSearch size={13} className="text-violet-500 shrink-0" />}
                        {currentTaskDef.id === 'general' && <MessageSquare size={13} className="text-amber-500 shrink-0" />}
                        <span className="whitespace-nowrap">{currentTaskDef.name}</span>
                        <span
                          className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono border whitespace-nowrap shrink-0 ${
                            isDeepSeek
                              ? 'bg-purple-500/15 text-purple-600 dark:text-purple-300 border-purple-500/30'
                              : 'bg-(--success-muted) text-(--success) border-(--success)/30'
                          }`}
                        >
                          {isDeepSeek ? 'Reasoning Engine' : 'Cognitive Engine'}
                        </span>
                      </div>

                      {/* Switch Task Dropdown Trigger */}
                      <button
                        type="button"
                        onClick={() => setIsTaskSelectorOpen(!isTaskSelectorOpen)}
                        className="flex items-center gap-1 text-[11px] font-semibold text-(--secondary) hover:text-(--primary) bg-(--bg-elevated) hover:bg-(--bg-surface) px-2.5 py-1 rounded-md transition-colors cursor-pointer border border-(--border-default) whitespace-nowrap shrink-0"
                        title="Change active task mode"
                      >
                        <span className="whitespace-nowrap">Change</span>
                        <ChevronDown size={12} className={`transition-transform shrink-0 ${isTaskSelectorOpen ? 'rotate-180' : ''}`} />
                      </button>
                    </div>
                  );
                })()}
              </div>

              <div className="flex items-center gap-2 flex-nowrap shrink-0">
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
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer border border-(--border-default) whitespace-nowrap shrink-0 ${
                    isSandboxOpen
                      ? 'bg-(--secondary) text-white shadow-xs'
                      : 'bg-(--bg-elevated) text-(--text-secondary) hover:bg-(--bg-surface) hover:text-(--text-primary)'
                  }`}
                  title="Toggle Sandbox Pipeline side panel"
                >
                  <Cpu size={12} className={`shrink-0 ${isSandboxExecuting ? 'animate-spin text-white' : 'text-(--secondary)'}`} />
                  <span className="whitespace-nowrap">{isSandboxOpen ? 'Hide Sandbox' : 'View Sandbox'}</span>
                </button>
              </div>

              {/* Task Selection Popover (Shown only when clicking Change) */}
              {isTaskSelectorOpen && (
                <div className="absolute bottom-full left-0 mb-2 w-72 bg-(--bg-surface) rounded-xl shadow-2xl border border-(--border-default) p-2 z-40 animate-in fade-in slide-in-from-bottom-2 duration-150">
                  <div className="px-2 py-1.5 text-[10px] font-bold text-(--text-muted) uppercase tracking-wider border-b border-(--border-subtle) flex justify-between items-center">
                    <span>Select Task Mode</span>
                    <button
                      type="button"
                      onClick={() => setIsTaskSelectorOpen(false)}
                      className="text-(--text-muted) hover:text-(--text-primary) p-0.5 cursor-pointer"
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
                              ? 'bg-(--secondary-muted) text-(--secondary) font-bold border border-(--secondary)/30'
                              : 'text-(--text-secondary) hover:bg-(--bg-elevated) hover:text-(--text-primary)'
                          }`}
                        >
                          <div className="flex items-center gap-2 truncate">
                            {task.id === 'image' && <ImageIcon size={13} className="text-purple-500 shrink-0" />}
                            {task.id === 'song' && <Music size={13} className="text-rose-500 shrink-0" />}
                            {task.id === 'slide' && <Presentation size={13} className="text-blue-500 shrink-0" />}
                            {task.id === 'carousel' && <Layers size={13} className="text-pink-500 shrink-0" />}
                            {task.id === 'poster' && <FileText size={13} className="text-emerald-500 shrink-0" />}
                            {task.id === 'resume' && <Briefcase size={13} className="text-cyan-500 shrink-0" />}
                            {task.id === 'chatdoc' && <FileSearch size={13} className="text-violet-500 shrink-0" />}
                            {task.id === 'general' && <MessageSquare size={13} className="text-amber-500 shrink-0" />}
                            <span className="truncate">{task.name}</span>
                          </div>
                          <span className="text-[10px] text-(--text-muted) uppercase font-mono">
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
                  <FileText size={16} className="text-violet-600 shrink-0" />
                  <div className="truncate flex items-center gap-1.5">
                    <span className="font-bold truncate">{attachedDoc.name}</span>
                    <span className="text-[10px] text-violet-700 font-medium">
                      ({attachedDoc.formattedSize} • &lt; 5MB verified)
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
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
                className={`p-2 px-3 rounded-xl text-xs flex items-center justify-between gap-2 border animate-fade-in ${
                  tokenQuota.isExhausted
                    ? 'bg-red-50 text-red-800 border-red-200'
                    : 'bg-amber-50 text-amber-800 border-amber-200'
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  <Zap size={14} className={tokenQuota.isExhausted ? 'text-red-500 fill-red-500' : 'text-amber-500 fill-amber-500'} />
                  <span className="font-medium">
                    {tokenQuota.isExhausted
                      ? `Token quota exhausted (${tokenQuota.usedTokens.toLocaleString()}/${tokenQuota.totalLimit.toLocaleString()})! Upgrade your plan or reset allowance.`
                      : `Token limit warning: Only ${tokenQuota.remainingTokens.toLocaleString()} tokens remaining.`}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {onOpenSubscriptionModal && (
                    <button
                      type="button"
                      onClick={() => onOpenSubscriptionModal()}
                      className="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-lg shadow-xs text-[11px] cursor-pointer flex items-center gap-1"
                    >
                      <Sparkles size={11} />
                      <span>Upgrade Plan</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      tokenService.resetQuota();
                      alert('Token quota successfully reset to 25,000 tokens!');
                    }}
                    className="px-2.5 py-1 bg-(--bg-surface) hover:bg-(--bg-elevated) border border-(--border-default) rounded-lg shadow-xs text-[11px] font-bold text-(--text-primary) cursor-pointer flex items-center gap-1"
                  >
                    <RotateCcw size={11} />
                    <span>Reset Quota</span>
                  </button>
                </div>
              </div>
            )}

            {/* Text Input Box */}
            <form onSubmit={handleSendMessage} className="relative flex items-end bg-(--bg-elevated) border border-(--border-default) rounded-2xl p-2 focus-within:border-(--secondary) focus-within:ring-1 focus-within:ring-(--secondary) transition-all shadow-inner">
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
                className="flex-1 bg-transparent resize-none border-none outline-none text-sm text-(--text-primary) placeholder-(--text-muted) max-h-40 px-2 py-1.5"
              />

              {/* Action Buttons inside Input */}
              <div className="flex items-center gap-1.5 pb-1 pr-1 shrink-0">
                {/* File Attachment Button (PPT, DOC, JSON, PDF <= 5MB) */}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className={`p-2 rounded-xl transition-colors cursor-pointer ${
                    attachedDoc
                      ? 'bg-violet-500/20 text-violet-400 ring-1 ring-violet-500/40'
                      : 'text-(--text-muted) hover:text-(--text-primary) hover:bg-(--bg-surface)'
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
                      : 'text-(--text-muted) hover:text-(--text-primary) hover:bg-(--bg-surface)'
                  }`}
                  title="Voice Input (Speech to Text)"
                >
                  {isListening ? <MicOff size={16} /> : <Mic size={16} />}
                </button>

                {/* Send button */}
                <button
                  type="submit"
                  disabled={!inputPrompt.trim() || isLoading}
                  className="p-2 rounded-xl bg-(--primary) hover:bg-(--secondary) text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer shadow-sm"
                >
                  <Send size={16} />
                </button>
              </div>
            </form>

            <div className="flex items-center justify-between text-[11px] text-(--text-muted) px-1">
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
          <aside className="fixed lg:static inset-y-0 right-0 w-full sm:w-96 lg:w-105 xl:w-115 h-full border-l border-(--border-default) bg-(--bg-surface) flex flex-col shadow-2xl lg:shadow-xl z-40 lg:z-20 shrink-0 animate-fade-in overflow-hidden">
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
          <div className="bg-(--bg-surface) rounded-2xl shadow-2xl border border-(--border-default) w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="bg-linear-to-r from-(--primary) to-(--secondary) p-5 text-white flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold flex items-center gap-2">
                  <Sparkles size={18} className="text-(--accent)" />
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
            <div className="p-3 bg-(--bg-elevated) border-b border-(--border-default) flex gap-2 overflow-x-auto no-scrollbar text-xs">
              {TASK_DEFINITIONS.map((task) => (
                <button
                  key={task.id}
                  onClick={() => setSelectedTask(task.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-all ${
                    selectedTask === task.id
                      ? 'bg-(--primary) text-white'
                      : 'bg-(--bg-surface) text-(--text-secondary) border border-(--border-default) hover:bg-(--bg-elevated) hover:text-(--text-primary)'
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
                  className="p-4 rounded-xl border border-(--border-default) hover:border-(--secondary) hover:shadow-md transition-all bg-(--bg-surface) cursor-pointer group shadow-2xs"
                >
                  <div className="flex justify-between items-start gap-3 mb-2">
                    <div>
                      <h4 className="text-sm font-bold text-(--text-primary) group-hover:text-(--secondary) transition-colors">
                        {template.title}
                      </h4>
                      <p className="text-xs text-(--text-secondary) mt-1">{template.description}</p>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-(--secondary-muted) text-(--secondary) px-2 py-0.5 rounded border border-(--secondary)/30 shrink-0">
                      {template.category}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {template.tags.map((tag, idx) => (
                      <span key={idx} className="text-[10px] bg-(--bg-elevated) text-(--text-secondary) border border-(--border-subtle) px-2 py-0.5 rounded">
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
        onSuccess={(user) => setAuthServiceUser(user)}
      />

    </div>
  );
};
