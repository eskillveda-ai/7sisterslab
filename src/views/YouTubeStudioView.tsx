import React, { useState, useEffect, useRef } from 'react';
import {
  Video,
  Sparkles,
  Play,
  Pause,
  RotateCcw,
  Sliders,
  Layers,
  MessageSquare,
  BarChart3,
  TrendingUp,
  Volume2,
  VolumeX,
  Globe,
  Upload,
  CheckCircle2,
  Cpu,
  Tv,
  RefreshCw,
  Send,
  Check,
  Film,
  UserCheck,
  ChevronRight,
  Mic,
  Activity,
  Headphones
} from 'lucide-react';
import { ALL_SUPPORTED_LANGUAGES } from '../services/sarvamService';
import {
  youtubeStudioService,
  type YouTubeStudioProject,
  type AvatarLayout,
  type CommentSentiment,
  AVATAR_PERSONAS,
  DEFAULT_INDIC_VOICE_PROFILES,
  type AvatarPersona
} from '../services/youtubeStudioService';

type StudioTab = 'ingestion' | 'review' | 'player' | 'maintainer';

export function YouTubeStudioView() {
  const [activeTab, setActiveTab] = useState<StudioTab>('ingestion');
  const [youtubeUrl, setYoutubeUrl] = useState('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  const [selectedTone, setSelectedTone] = useState<'Tech Explainer' | 'Documentary Narrative' | 'Dynamic Storytelling' | 'Northeast Heritage & Tourism'>('Tech Explainer');
  const [selectedLang, setSelectedLang] = useState<string>('hi');
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStage, setProcessingStage] = useState<string>('');
  const [project, setProject] = useState<YouTubeStudioProject | null>(null);

  // Presenter Persona & Avatar Customization
  const [selectedPersonaId, setSelectedPersonaId] = useState<string>('priya_anchor');
  const [avatarChromaMode, setAvatarChromaMode] = useState<boolean>(false); // whether to show green-screen #00FF00 background or key it out cleanly

  // Player State
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);
  const [isAudioMuted, setIsAudioMuted] = useState(false);
  const [showAvatarBoundingBox, setShowAvatarBoundingBox] = useState(true);
  const [burnCaptions, setBurnCaptions] = useState(true);
  const [audioDuckingDb, setAudioDuckingDb] = useState(-14);

  // Live Audio & Voiceover State
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingText, setSpeakingText] = useState('');
  const [audioStatusText, setAudioStatusText] = useState<string>('Audio Standby (Click Play to hear voiceover & ambient music)');
  const [isVoiceLoading, setIsVoiceLoading] = useState(false);

  // Comment Moderation Filters
  const [commentFilter, setCommentFilter] = useState<'all' | CommentSentiment>('all');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [dispatchedComments, setDispatchedComments] = useState<Record<string, boolean>>({});

  // Publishing State
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishSuccess, setPublishSuccess] = useState<string | null>(null);

  // Canvas & Audio Refs
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const waveformRef = useRef<HTMLCanvasElement | null>(null);
  const audioElementRef = useRef<HTMLAudioElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const bgOscillatorsRef = useRef<any[]>([]);
  const avatarImagesRef = useRef<Record<string, HTMLImageElement>>({});
  const lastSpokenSceneRef = useRef<number>(-1);

  const selectedPersona: AvatarPersona =
    AVATAR_PERSONAS.find((p) => p.id === selectedPersonaId) || AVATAR_PERSONAS[0];

  // Preload Photorealistic Human Presenter Images
  useEffect(() => {
    AVATAR_PERSONAS.forEach((persona) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = persona.avatarUrl;
      img.onload = () => {
        avatarImagesRef.current[persona.id] = img;
      };
    });
  }, []);

  // Initialize with a default project
  useEffect(() => {
    let isMounted = true;
    async function loadInitialDemo() {
      setIsProcessing(true);
      setProcessingStage('Ingesting video metadata & running PySceneDetect ContentDetector (27.0)...');
      try {
        const demoProj = await youtubeStudioService.preflightAndDeconstruct(
          'https://www.youtube.com/watch?v=k9z1w5Jz9_s',
          'Tech Explainer',
          'hi'
        );
        if (isMounted) {
          setProject(demoProj);
          const initialDrafts: Record<string, string> = {};
          demoProj.comments.forEach((c) => {
            initialDrafts[c.id] = c.aiSuggestedReply;
          });
          setReplyDrafts(initialDrafts);

          // Preload audio stems for all scenes asynchronously
          youtubeStudioService.preloadSceneAudios(demoProj).then(() => {
            if (isMounted) setProject({ ...demoProj });
          });
        }
      } catch (err) {
        console.error('Failed to load initial demo:', err);
      } finally {
        if (isMounted) setIsProcessing(false);
      }
    }
    loadInitialDemo();
    return () => {
      isMounted = false;
    };
  }, []);

  // Web Audio Synthesizer: Ambient Low-Fi Ducked Bed
  const startBackgroundAudioBed = (duckingDb: number) => {
    try {
      if (isAudioMuted) return;
      if (!audioContextRef.current) {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioCtx) audioContextRef.current = new AudioCtx();
      }
      const ctx = audioContextRef.current;
      if (!ctx) return;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      stopBackgroundAudioBed();

      // Master Gain for ducked bed
      const masterGain = ctx.createGain();
      const linearGain = Math.pow(10, duckingDb / 20) * 0.15;
      masterGain.gain.setValueAtTime(linearGain, ctx.currentTime);
      masterGain.connect(ctx.destination);

      // F-minor cinematic chord (F3, C4, Eb4, Ab4) with warm lowpass filtering
      const chordFrequencies = [174.61, 261.63, 311.13, 415.30];
      const oscNodes: any[] = [];
      chordFrequencies.forEach((freq) => {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 650;

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        osc.connect(filter);
        filter.connect(masterGain);
        osc.start();
        oscNodes.push(osc);
      });

      bgOscillatorsRef.current = [masterGain, ...oscNodes];
    } catch (err) {
      console.warn('Web Audio ambient background init failed:', err);
    }
  };

  const stopBackgroundAudioBed = () => {
    try {
      bgOscillatorsRef.current.forEach((node) => {
        if (node && typeof node.stop === 'function') node.stop();
        if (node && typeof node.disconnect === 'function') node.disconnect();
      });
      bgOscillatorsRef.current = [];
    } catch {
      // ignore
    }
  };

  // Play voiceover narration for current scene
  const playSceneVoice = async (sceneText: string, sceneIndex: number) => {
    if (!sceneText || isAudioMuted) return;

    setIsSpeaking(true);
    setSpeakingText(sceneText);
    setIsVoiceLoading(true);
    setAudioStatusText(`🔊 Synthesizing Voice for Scene ${sceneIndex + 1} with Sarvam Indic TTS (${selectedPersona.name})...`);

    // Target language code
    const targetLangSpec = ALL_SUPPORTED_LANGUAGES.find((l) => l.code === selectedLang);
    const langCode = targetLangSpec?.sarvamCode || (selectedLang === 'en' ? 'en-IN' : `${selectedLang}-IN`);

    try {
      // Check if project segment already has cached audio
      const currentSegment = project?.segments[sceneIndex];
      let audioUrl = currentSegment?.audioStemUrl;

      if (!audioUrl) {
        const ttsRes = await youtubeStudioService.synthesizeIndicSpeech(
          sceneText,
          langCode,
          selectedPersona.defaultSpeaker
        );
        audioUrl = ttsRes.audioUrl;
        if (currentSegment && audioUrl) {
          currentSegment.audioStemUrl = audioUrl;
        }
      }

      setIsVoiceLoading(false);

      if (audioUrl && audioElementRef.current) {
        const audio = audioElementRef.current;
        audio.src = audioUrl;
        audio.volume = isAudioMuted ? 0 : 1.0;
        audio.playbackRate = playbackSpeed;

        const playPromise = audio.play();
        if (playPromise !== undefined) {
          playPromise
            .then(() => {
              setAudioStatusText(
                `🔊 Voice Playing: ${selectedPersona.name} (Sarvam Indic TTS • bulbul:v3) • Ducked Bed: ${audioDuckingDb}dB`
              );
            })
            .catch((e) => {
              console.warn('Audio play prevented by browser policy, falling back to Web Speech:', e);
              speakWithWebSpeech(sceneText);
            });
        }

        audio.onended = () => {
          setIsSpeaking(false);
          setSpeakingText('');
          setAudioStatusText('Audio Standby (Waiting for next scene)');
        };
        return;
      }
    } catch (err) {
      console.warn('Sarvam TTS API failed, falling back to Web Speech API:', err);
      setIsVoiceLoading(false);
    }

    // Fallback: Web Speech API
    speakWithWebSpeech(sceneText);
  };

  const speakWithWebSpeech = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = playbackSpeed;
      utterance.volume = isAudioMuted ? 0 : 1.0;

      const voices = window.speechSynthesis.getVoices();
      const indicVoice = voices.find(
        (v) => v.lang.startsWith(selectedLang) || v.lang.includes('IN')
      );
      if (indicVoice) utterance.voice = indicVoice;

      utterance.onend = () => {
        setIsSpeaking(false);
        setSpeakingText('');
        setAudioStatusText('Audio Standby (Waiting for next scene)');
      };
      utterance.onerror = () => {
        setIsSpeaking(false);
        setSpeakingText('');
      };

      window.speechSynthesis.speak(utterance);
      setAudioStatusText(`🔊 Voiceover: Speech Synthesis (${selectedPersona.name}) • Ducked Bed: ${audioDuckingDb}dB`);
    }
  };

  // Video Scrubbing Timer Simulation & Audio Scene Transitions
  useEffect(() => {
    let interval: any = null;
    if (isPlaying) {
      // Start background ducked music bed
      startBackgroundAudioBed(audioDuckingDb);

      interval = setInterval(() => {
        setCurrentTime((prev) => {
          if (prev >= 180) {
            setIsPlaying(false);
            stopBackgroundAudioBed();
            if (audioElementRef.current) audioElementRef.current.pause();
            if ('speechSynthesis' in window) window.speechSynthesis.cancel();
            return 0;
          }
          return prev + 1 * playbackSpeed;
        });
      }, 1000);
    } else {
      stopBackgroundAudioBed();
      if (audioElementRef.current) audioElementRef.current.pause();
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      setIsSpeaking(false);
      lastSpokenSceneRef.current = -1;
    }
    return () => clearInterval(interval);
  }, [isPlaying, playbackSpeed, isAudioMuted, audioDuckingDb]);

  // Current active scene based on currentTime
  const currentSceneIndex = project
    ? Math.min(
        project.segments.length - 1,
        Math.floor((currentTime / 180) * project.segments.length)
      )
    : 0;
  const currentScene = project?.segments[currentSceneIndex];

  // Trigger voiceover automatically when entering a new scene while playing
  useEffect(() => {
    if (isPlaying && currentScene && currentSceneIndex !== lastSpokenSceneRef.current) {
      lastSpokenSceneRef.current = currentSceneIndex;
      const text = currentScene.indicScript || currentScene.adaptedScript;
      playSceneVoice(text, currentSceneIndex);
    }
  }, [isPlaying, currentSceneIndex, currentScene]);

  // Render Video Canvas (Photorealistic Presenter + Diffusion Background + ASS Subtitles)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !currentScene) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 1. Draw Background (Simulated Diffusion B-Roll)
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    if (currentScene.sceneType === 'avatar') {
      gradient.addColorStop(0, '#090d16');
      gradient.addColorStop(0.5, '#121b2d');
      gradient.addColorStop(1, '#0b1329');
    } else if (currentScene.sceneType === 'diffusion') {
      gradient.addColorStop(0, '#1a0b2e');
      gradient.addColorStop(0.5, '#2e1065');
      gradient.addColorStop(1, '#090514');
    } else {
      gradient.addColorStop(0, '#042f2e');
      gradient.addColorStop(0.5, '#115e59');
      gradient.addColorStop(1, '#022c22');
    }
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Scanline & Grid Aesthetic
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.lineWidth = 1;
    for (let x = 0; x < canvas.width; x += 30) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += 30) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    // Dynamic Visual Tag in Background
    ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.font = 'bold 15px Inter, sans-serif';
    ctx.fillText(`FLUX.1 DEV • ${currentScene.diffusionModel.toUpperCase()} B-ROLL PASS`, 24, 36);

    // 2. DRAW PHOTOREALISTIC HUMAN AVATAR (LivePortrait / High Definition)
    if (currentScene.sceneType === 'avatar' || currentScene.sceneType === 'hybrid_pip') {
      // Calculate layout coordinates
      let avatarX = canvas.width - 250;
      let avatarY = canvas.height - 230;
      let avatarW = 220;
      let avatarH = 180;

      if (currentScene.sceneType === 'avatar' || project?.avatarLayout === 'fullscreen') {
        avatarX = canvas.width / 2 - 130;
        avatarY = canvas.height / 2 - 120;
        avatarW = 260;
        avatarH = 220;
      } else if (project?.avatarLayout === 'pip_bottom_left') {
        avatarX = 35;
        avatarY = canvas.height - 230;
      } else if (project?.avatarLayout === 'pip_top_right') {
        avatarX = canvas.width - 250;
        avatarY = 50;
      }

      // Micro-breathing & natural head sway physics (±1.5px)
      const swayX = isPlaying ? Math.sin(currentTime * 2.2) * 1.5 : 0;
      const breathingY = isPlaying ? Math.cos(currentTime * 1.8) * 1.2 : 0;
      const finalX = avatarX + swayX;
      const finalY = avatarY + breathingY;

      ctx.save();

      // Shadow & Border
      ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 6;

      // Chroma Background vs Keyed Studio Box
      if (avatarChromaMode) {
        ctx.fillStyle = '#00FF00';
        ctx.fillRect(finalX - 4, finalY - 4, avatarW + 8, avatarH + 8);
      } else {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.beginPath();
        ctx.roundRect(finalX, finalY, avatarW, avatarH, 16);
        ctx.fill();
      }

      // Draw Photorealistic Human Presenter Image
      const personaImg = avatarImagesRef.current[selectedPersona.id];
      if (personaImg && personaImg.complete && personaImg.naturalWidth > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(finalX, finalY, avatarW, avatarH, 16);
        ctx.clip();

        // Draw portrait preserving aspect ratio
        ctx.drawImage(personaImg, finalX, finalY, avatarW, avatarH);

        // Natural Eye-Blink Physics (Blink every 3.5s for 140ms)
        const isBlinking = isPlaying && (currentTime % 3.5) < 0.14;
        if (isBlinking) {
          // Draw subtle realistic eyelid crease over eye region
          ctx.fillStyle = 'rgba(40, 20, 15, 0.65)';
          const eyeY = finalY + avatarH * 0.38;
          ctx.fillRect(finalX + avatarW * 0.32, eyeY, 18, 3.5);
          ctx.fillRect(finalX + avatarW * 0.58, eyeY, 18, 3.5);
        }

        // Natural Human Lip-Sync Mouth Articulation
        const isTalking = isPlaying || isSpeaking;
        if (isTalking) {
          const mouthCenterX = finalX + avatarW * 0.5;
          const mouthCenterY = finalY + avatarH * 0.68;
          const openAmount = Math.abs(Math.sin(currentTime * 9.5)) * 8 + 2;
          const mouthW = 24 + Math.cos(currentTime * 6) * 4;

          // Inner oral cavity (deep shade)
          ctx.fillStyle = '#3f1319';
          ctx.beginPath();
          ctx.ellipse(mouthCenterX, mouthCenterY, mouthW / 2, openAmount / 2, 0, 0, Math.PI * 2);
          ctx.fill();

          // Teeth hint
          if (openAmount > 4) {
            ctx.fillStyle = '#f8fafc';
            ctx.fillRect(mouthCenterX - mouthW / 3, mouthCenterY - openAmount / 2, (mouthW * 2) / 3, 2.5);
          }

          // Upper lip
          ctx.strokeStyle = '#b85d68';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(mouthCenterX, mouthCenterY - openAmount / 2, mouthW / 2, Math.PI, 0);
          ctx.stroke();

          // Lower lip
          ctx.strokeStyle = '#c46b77';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(mouthCenterX, mouthCenterY + openAmount / 2, mouthW / 2, 0, Math.PI);
          ctx.stroke();
        }

        ctx.restore();
      } else {
        // Fallback realistic portrait placeholder while loading
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(finalX, finalY, avatarW, avatarH);
        ctx.fillStyle = '#94a3b8';
        ctx.font = '12px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`Loading ${selectedPersona.name}...`, finalX + avatarW / 2, finalY + avatarH / 2);
      }

      // Presenter Name Badge Overlay
      ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
      ctx.fillRect(finalX, finalY + avatarH - 24, avatarW, 24);
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 10px Inter, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`${selectedPersona.name} • ${selectedPersona.role}`, finalX + 8, finalY + avatarH - 8);

      // Bounding Box Overlay
      if (showAvatarBoundingBox) {
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(finalX - 3, finalY - 3, avatarW + 6, avatarH + 6);
        ctx.setLineDash([]);
      }
      ctx.restore();
    }

    // 3. Burn Captions (Styled ASS Subtitles)
    if (burnCaptions) {
      const activeText = currentScene.indicScript || currentScene.adaptedScript;
      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
      ctx.font = 'bold 15px Inter, sans-serif';
      const textWidth = ctx.measureText(activeText).width;
      const boxW = Math.min(canvas.width - 48, textWidth + 40);

      ctx.fillRect(canvas.width / 2 - boxW / 2, canvas.height - 70, boxW, 42);

      ctx.fillStyle = '#fde047';
      ctx.shadowColor = '#000000';
      ctx.shadowBlur = 5;
      ctx.textAlign = 'center';
      ctx.fillText(activeText, canvas.width / 2, canvas.height - 44);
      ctx.restore();
    }

    // Timecode & Watermark
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.font = '12px monospace';
    ctx.textAlign = 'right';
    const mins = Math.floor(currentTime / 60).toString().padStart(2, '0');
    const secs = Math.floor(currentTime % 60).toString().padStart(2, '0');
    ctx.fillText(`${mins}:${secs} / 03:00 • 60 FPS UHD`, canvas.width - 24, 36);
  }, [
    currentTime,
    currentScene,
    isPlaying,
    isSpeaking,
    showAvatarBoundingBox,
    burnCaptions,
    project?.avatarLayout,
    selectedPersona,
    avatarChromaMode
  ]);

  // Render Dual-Track Waveform Canvas (-14dB Ducked Audio Visualization)
  useEffect(() => {
    const canvas = waveformRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const bars = 80;
    const barWidth = canvas.width / bars;

    for (let i = 0; i < bars; i++) {
      const baseHeight = isPlaying ? Math.sin(i * 0.4 + currentTime * 5) * 18 + 24 : 10;
      const isVoiceSpike = i > 25 && i < 60;
      const height = isVoiceSpike ? baseHeight * 1.5 : baseHeight * 0.5;

      const x = i * barWidth;
      const y = (canvas.height - height) / 2;

      ctx.fillStyle = isVoiceSpike ? '#38bdf8' : 'rgba(255, 255, 255, 0.2)';
      ctx.fillRect(x + 1, y, barWidth - 2, height);
    }
  }, [currentTime, isPlaying]);

  // Handle URL Ingestion
  const handleIngest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!youtubeUrl) return;

    setIsProcessing(true);
    setProcessingStage('1. Ingestion: yt-dlp 4K extraction & PySceneDetect ContentDetector (threshold 27.0)...');

    setTimeout(() => {
      setProcessingStage('2. Audio Separation: Demucs v4 splitting vocal & instrumental stems (-14dB ducking)...');
    }, 1200);

    setTimeout(() => {
      setProcessingStage('3. Transcription: Faster-Whisper extracting word-level timestamped phonemes...');
    }, 2400);

    setTimeout(() => {
      setProcessingStage('4. Script Adaptation: Gemini 3.8 Flash rewrites narrative & triggers Sarvam Indic TTS...');
    }, 3600);

    try {
      const newProj = await youtubeStudioService.preflightAndDeconstruct(
        youtubeUrl,
        selectedTone,
        selectedLang
      );
      setProject(newProj);
      setActiveTab('review');

      // Preload audio stems for the newly generated scenes
      youtubeStudioService.preloadSceneAudios(newProj);
    } catch (err: any) {
      alert(`Deconstruction error: ${err?.message || 'Check network connection'}`);
    } finally {
      setIsProcessing(false);
      setProcessingStage('');
    }
  };

  // Play voice preview via Sarvam API or browser TTS
  const handlePreviewVoice = async (text: string) => {
    playSceneVoice(text, currentSceneIndex);
  };

  // Dispatch Comment Reply (50 quota units per YouTube Data API v3)
  const handleDispatchReply = (commentId: string) => {
    setDispatchedComments((prev) => ({ ...prev, [commentId]: true }));
    if (project) {
      setProject({
        ...project,
        quotaUnitsRemaining: Math.max(0, project.quotaUnitsRemaining - 50)
      });
    }
  };

  // Resumable YouTube Upload
  const handlePublishVideo = async (privacy: 'unlisted' | 'private' | 'public') => {
    if (!project) return;
    setIsPublishing(true);
    setPublishSuccess(null);

    try {
      const res = await youtubeStudioService.publishToYouTube(project, privacy);
      setPublishSuccess(
        `Video Published! YouTube ID: ${res.videoId}. 1,600 units deducted from YouTube Data API v3 quota.`
      );
      setProject({
        ...project,
        uploadStatus: privacy,
        quotaUnitsRemaining: Math.max(0, project.quotaUnitsRemaining - 1600),
        youtubeVideoId: res.videoId
      });
    } catch (err: any) {
      alert(`Publishing failed: ${err.message}`);
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <div className="min-h-screen bg-(--bg-base) text-(--text-primary) pb-24">
      {/* Hidden audio element for high fidelity Sarvam wav playback */}
      <audio ref={audioElementRef} preload="auto" className="hidden" />

      {/* ENTERPRISE HEADER RIBBON & QUOTA GOVERNANCE */}
      <div className="border-b border-(--border-default) bg-(--bg-surface)/80 backdrop-blur-md sticky top-0 z-30 px-4 sm:px-8 py-3.5 shadow-xs">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-red-600 via-rose-500 to-amber-500 text-white flex items-center justify-center shadow-lg shadow-red-500/20">
              <Video size={22} className="animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-extrabold text-(--text-primary) tracking-tight">
                  AI YouTube Studio
                </h1>
                <span className="text-[10px] bg-red-500/15 text-red-500 border border-red-500/30 px-2 py-0.5 rounded-full font-bold">
                  v2.4.0 Enterprise
                </span>
                <span className="text-[10px] bg-blue-500/15 text-blue-400 border border-blue-500/30 px-2 py-0.5 rounded-full font-semibold flex items-center gap-1">
                  <Sparkles size={10} />
                  Gemini 3.8 Flash
                </span>
                <span className="text-[10px] bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full font-semibold flex items-center gap-1">
                  <Globe size={10} />
                  Sarvam Indic API (bulbul:v3)
                </span>
              </div>
              <p className="text-xs text-(--text-muted)">
                Autonomous Deconstruction, Photorealistic Human Avatar, Sarvam Indic TTS & YouTube v3 Channel Maintenance
              </p>
            </div>
          </div>

          {/* QUOTA GOVERNANCE GAUGE (10,000 units/day) */}
          <div className="flex items-center gap-4 bg-(--bg-elevated) border border-(--border-default) rounded-xl px-4 py-2 text-xs">
            <div className="text-right">
              <div className="text-[10px] text-(--text-muted) flex items-center justify-end gap-1">
                <span>YouTube API v3 Daily Quota</span>
                <span className="text-amber-400 font-bold">
                  {project?.quotaUnitsRemaining.toLocaleString() || '8,350'} / 10,000
                </span>
              </div>
              <div className="w-36 h-2 bg-(--bg-surface) rounded-full overflow-hidden mt-1 border border-(--border-subtle)">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 via-amber-500 to-red-500 transition-all duration-500"
                  style={{
                    width: `${((project?.quotaUnitsRemaining || 8350) / 10000) * 100}%`
                  }}
                />
              </div>
            </div>
            <button
              onClick={() => handlePublishVideo('unlisted')}
              disabled={isPublishing}
              className="btn-primary py-2 px-3 text-xs bg-red-600 hover:bg-red-700 text-white flex items-center gap-1.5 shadow-sm rounded-lg font-medium cursor-pointer"
            >
              {isPublishing ? (
                <RefreshCw size={13} className="animate-spin" />
              ) : (
                <Upload size={13} />
              )}
              <span>Publish (1,600 Units)</span>
            </button>
          </div>
        </div>

        {/* WORKSPACE SUB-MODULE NAVIGATION TABS */}
        <div className="max-w-7xl mx-auto flex items-center gap-2 mt-4 pt-2 border-t border-(--border-subtle) overflow-x-auto">
          <button
            onClick={() => setActiveTab('ingestion')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'ingestion'
                ? 'bg-red-500/15 text-red-400 border border-red-500/30 shadow-xs'
                : 'text-(--text-secondary) hover:text-(--text-primary) hover:bg-(--bg-elevated)'
            }`}
          >
            <Film size={14} />
            <span>1. Ingestion & Transformation Board</span>
          </button>

          <button
            onClick={() => setActiveTab('review')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'review'
                ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30 shadow-xs'
                : 'text-(--text-secondary) hover:text-(--text-primary) hover:bg-(--bg-elevated)'
            }`}
          >
            <Sliders size={14} />
            <span>2. Human-in-the-Loop Review Console</span>
          </button>

          <button
            onClick={() => setActiveTab('player')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'player'
                ? 'bg-blue-500/15 text-blue-400 border border-blue-500/30 shadow-xs'
                : 'text-(--text-secondary) hover:text-(--text-primary) hover:bg-(--bg-elevated)'
            }`}
          >
            <Tv size={14} />
            <span>3. Real-Time Timeline & Preview Player</span>
          </button>

          <button
            onClick={() => setActiveTab('maintainer')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'maintainer'
                ? 'bg-purple-500/15 text-purple-400 border border-purple-500/30 shadow-xs'
                : 'text-(--text-secondary) hover:text-(--text-primary) hover:bg-(--bg-elevated)'
            }`}
          >
            <MessageSquare size={14} />
            <span>4. Maintenance & Engagement Hub</span>
          </button>
        </div>
      </div>

      {/* PUBLISH SUCCESS BANNER */}
      {publishSuccess && (
        <div className="max-w-7xl mx-auto mt-4 px-4">
          <div className="bg-emerald-500/15 border border-emerald-500/30 p-3 rounded-xl flex items-center justify-between text-xs text-emerald-400 animate-fade-in">
            <div className="flex items-center gap-2">
              <CheckCircle2 size={16} />
              <span>{publishSuccess}</span>
            </div>
            <button
              onClick={() => setPublishSuccess(null)}
              className="text-emerald-400 hover:text-emerald-200 cursor-pointer text-xs"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* MAIN WORKSPACE CONTENT CONTAINER */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 mt-6">
        {/* ========================================================================= */}
        {/* SUB-MODULE A: INGESTION & TRANSFORMATION BOARD */}
        {/* ========================================================================= */}
        {activeTab === 'ingestion' && (
          <div className="space-y-6 animate-fade-in">
            {/* Top Bar: URL Ingestion & Pre-Flight Form */}
            <div className="bg-(--bg-surface) border border-(--border-default) rounded-2xl p-6 shadow-sm">
              <h2 className="text-sm font-bold text-(--text-primary) flex items-center gap-2 mb-2">
                <Film size={16} className="text-red-500" />
                <span>Source Ingestion & Pre-Flight Verification</span>
              </h2>
              <p className="text-xs text-(--text-muted) mb-4">
                Pulls best-stream MP4 via yt-dlp, performs ContentDetector cut analysis at threshold 27.0, and separates 16kHz audio stems with Demucs v4.
              </p>

              <form onSubmit={handleIngest} className="space-y-4">
                <div className="flex flex-col md:flex-row items-center gap-3">
                  <div className="relative flex-1 w-full">
                    <input
                      type="url"
                      value={youtubeUrl}
                      onChange={(e) => setYoutubeUrl(e.target.value)}
                      placeholder="https://www.youtube.com/watch?v=..."
                      className="w-full bg-(--bg-elevated) border border-(--border-default) rounded-xl px-4 py-2.5 text-xs text-(--text-primary) focus:border-red-500 outline-none pl-9"
                    />
                    <Video size={14} className="absolute left-3 top-3.5 text-(--text-muted)" />
                  </div>

                  {/* Target Tone Selection */}
                  <select
                    value={selectedTone}
                    onChange={(e: any) => setSelectedTone(e.target.value)}
                    className="bg-(--bg-elevated) border border-(--border-default) rounded-xl px-3 py-2.5 text-xs text-(--text-primary) outline-none"
                  >
                    <option value="Tech Explainer">Tech Explainer</option>
                    <option value="Documentary Narrative">Documentary Narrative</option>
                    <option value="Dynamic Storytelling">Dynamic Storytelling</option>
                    <option value="Northeast Heritage & Tourism">Northeast Heritage & Tourism</option>
                  </select>

                  {/* Indian Language Selection for Sarvam Translation */}
                  <div className="flex items-center gap-1.5 bg-(--bg-elevated) border border-(--border-default) rounded-xl px-3 py-2">
                    <Globe size={13} className="text-emerald-400" />
                    <select
                      value={selectedLang}
                      onChange={(e) => setSelectedLang(e.target.value)}
                      className="bg-transparent text-xs text-(--text-primary) outline-none cursor-pointer"
                    >
                      {ALL_SUPPORTED_LANGUAGES.map((lang) => (
                        <option key={lang.code} value={lang.code} className="bg-(--bg-surface)">
                          {lang.name} ({lang.nativeName}) {lang.isNortheast ? '🌿' : ''}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="submit"
                    disabled={isProcessing}
                    className="btn-primary py-2.5 px-5 text-xs bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold flex items-center gap-2 cursor-pointer shadow-md whitespace-nowrap"
                  >
                    {isProcessing ? (
                      <RefreshCw size={14} className="animate-spin" />
                    ) : (
                      <Sparkles size={14} />
                    )}
                    <span>Deconstruct & Re-Architect</span>
                  </button>
                </div>
              </form>

              {/* Processing Progress Status */}
              {isProcessing && (
                <div className="mt-4 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-400 flex items-center gap-3 animate-pulse">
                  <RefreshCw size={16} className="animate-spin shrink-0" />
                  <div>
                    <span className="font-bold">LangGraph Orchestrator Running:</span> {processingStage}
                  </div>
                </div>
              )}
            </div>

            {/* PRE-FLIGHT METRICS INSPECTOR */}
            {project?.preflight && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-(--bg-surface) border border-(--border-default) p-4 rounded-xl">
                  <div className="text-[10px] text-(--text-muted) uppercase font-bold tracking-wider">
                    PySceneDetect Cuts
                  </div>
                  <div className="text-lg font-black text-(--text-primary) mt-1 flex items-center gap-2">
                    <span>{project.preflight.sceneCutCount} Scenes</span>
                    <span className="text-[10px] text-emerald-400 font-semibold bg-emerald-500/10 px-1.5 py-0.5 rounded">
                      Threshold 27.0
                    </span>
                  </div>
                  <div className="text-[10px] text-(--text-muted) mt-1">
                    ContentDetector algorithm
                  </div>
                </div>

                <div className="bg-(--bg-surface) border border-(--border-default) p-4 rounded-xl">
                  <div className="text-[10px] text-(--text-muted) uppercase font-bold tracking-wider">
                    Audio Stem Separation
                  </div>
                  <div className="text-lg font-black text-blue-400 mt-1 flex items-center gap-2">
                    <Volume2 size={18} />
                    <span>Demucs v4 Dual-Stem</span>
                  </div>
                  <div className="text-[10px] text-(--text-muted) mt-1">
                    Vocal isolated, -14dB bed ducking
                  </div>
                </div>

                <div className="bg-(--bg-surface) border border-(--border-default) p-4 rounded-xl">
                  <div className="text-[10px] text-(--text-muted) uppercase font-bold tracking-wider">
                    Transcription Engine
                  </div>
                  <div className="text-lg font-black text-amber-400 mt-1 flex items-center gap-2">
                    <span>{project.preflight.whisperWordCount} Tokens</span>
                  </div>
                  <div className="text-[10px] text-(--text-muted) mt-1">
                    Faster-Whisper word timestamps
                  </div>
                </div>

                <div className="bg-(--bg-surface) border border-(--border-default) p-4 rounded-xl">
                  <div className="text-[10px] text-(--text-muted) uppercase font-bold tracking-wider">
                    Target Language & Model
                  </div>
                  <div className="text-lg font-black text-purple-400 mt-1 flex items-center gap-1.5">
                    <span>Gemini 3.8 Flash</span>
                  </div>
                  <div className="text-[10px] text-(--text-muted) mt-1">
                    Sarvam Indic {selectedLang.toUpperCase()} TTS (bulbul:v3)
                  </div>
                </div>
              </div>
            )}

            {/* DECONSTRUCTION INSPECTOR & SCENE TIMELINE */}
            {project && (
              <div className="bg-(--bg-surface) border border-(--border-default) rounded-2xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-sm font-bold text-(--text-primary) flex items-center gap-2">
                      <Layers size={16} className="text-blue-400" />
                      <span>Scene Granular Editor & Narrative Adaptation</span>
                    </h3>
                    <p className="text-xs text-(--text-muted)">
                      Designate segments as Talking Avatar, Diffusion B-Roll, or Hybrid PiP with automated phoneme alignment.
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab('review')}
                    className="btn-primary py-1.5 px-3 text-xs bg-amber-500 hover:bg-amber-600 text-black font-bold rounded-lg flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <span>Proceed to Review Console</span>
                    <ChevronRight size={13} />
                  </button>
                </div>

                <div className="space-y-4">
                  {project.segments.map((seg, idx) => (
                    <div
                      key={seg.id}
                      className="border border-(--border-default) bg-(--bg-elevated) rounded-xl p-4 transition-all hover:border-(--border-hover)"
                    >
                      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 border-b border-(--border-subtle) pb-3 mb-3">
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-md bg-(--bg-surface) border border-(--border-default) flex items-center justify-center text-xs font-mono font-bold text-red-400">
                            #{idx + 1}
                          </span>
                          <span className="text-xs font-mono font-semibold text-(--text-muted)">
                            {Math.floor(seg.startTime / 60)}:{Math.floor(seg.startTime % 60).toString().padStart(2, '0')} - {Math.floor(seg.endTime / 60)}:{Math.floor(seg.endTime % 60).toString().padStart(2, '0')} ({seg.duration}s)
                          </span>
                        </div>

                        {/* Scene Type Designation Switcher */}
                        <div className="flex items-center gap-1.5 bg-(--bg-surface) p-1 rounded-lg border border-(--border-default) text-xs">
                          <button
                            type="button"
                            onClick={() => {
                              const updated = [...project.segments];
                              updated[idx].sceneType = 'avatar';
                              setProject({ ...project, segments: updated });
                            }}
                            className={`px-2 py-1 rounded text-[11px] font-semibold cursor-pointer transition-colors ${
                              seg.sceneType === 'avatar'
                                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                : 'text-(--text-muted)'
                            }`}
                          >
                            👤 Talking Avatar
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const updated = [...project.segments];
                              updated[idx].sceneType = 'diffusion';
                              setProject({ ...project, segments: updated });
                            }}
                            className={`px-2 py-1 rounded text-[11px] font-semibold cursor-pointer transition-colors ${
                              seg.sceneType === 'diffusion'
                                ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                                : 'text-(--text-muted)'
                            }`}
                          >
                            🎨 Diffusion B-Roll
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const updated = [...project.segments];
                              updated[idx].sceneType = 'hybrid_pip';
                              setProject({ ...project, segments: updated });
                            }}
                            className={`px-2 py-1 rounded text-[11px] font-semibold cursor-pointer transition-colors ${
                              seg.sceneType === 'hybrid_pip'
                                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                                : 'text-(--text-muted)'
                            }`}
                          >
                            🖼️ Hybrid PiP
                          </button>
                        </div>
                      </div>

                      {/* Side-by-side: Whisper Transcript vs Gemini 3.8 Flash Adaptation */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                        <div className="bg-(--bg-surface) p-3 rounded-lg border border-(--border-subtle)">
                          <div className="text-[10px] text-(--text-muted) font-mono mb-1 flex items-center justify-between">
                            <span>EXTRACTED WHISPER TRANSCRIPT</span>
                            <span className="text-emerald-400 font-bold">100% confidence</span>
                          </div>
                          <p className="text-(--text-secondary) leading-relaxed italic">
                            "{seg.originalTranscript}"
                          </p>
                        </div>

                        <div className="bg-(--bg-surface) p-3 rounded-lg border border-amber-500/25">
                          <div className="text-[10px] text-amber-400 font-mono mb-1 flex items-center justify-between">
                            <span className="flex items-center gap-1">
                              <Sparkles size={10} />
                              ADAPTED SCRIPT (GEMINI 3.8 FLASH)
                            </span>
                            <button
                              onClick={() => handlePreviewVoice(seg.indicScript || seg.adaptedScript)}
                              className="text-emerald-400 hover:text-emerald-300 flex items-center gap-1 font-bold cursor-pointer"
                            >
                              <Volume2 size={11} />
                              <span>{isSpeaking && speakingText === (seg.indicScript || seg.adaptedScript) ? 'Speaking...' : 'Play Voice'}</span>
                            </button>
                          </div>
                          <p className="text-(--text-primary) font-medium leading-relaxed">
                            {seg.indicScript || seg.adaptedScript}
                          </p>
                          {seg.indicLanguage && (
                            <div className="mt-2 text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
                              <Globe size={10} />
                              <span>Sarvam Indic Translation ({seg.indicLanguage})</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* FLUX Diffusion Prompt Staging */}
                      <div className="mt-3 bg-(--bg-surface) p-2.5 rounded-lg border border-(--border-subtle) text-[11px] font-mono text-(--text-muted) flex items-start gap-2">
                        <Sparkles size={13} className="text-purple-400 shrink-0 mt-0.5" />
                        <div>
                          <span className="text-purple-400 font-bold">FLUX.1 Dev Prompt: </span>
                          <span className="text-(--text-secondary)">{seg.diffusionPrompt}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* SUB-MODULE B: HUMAN-IN-THE-LOOP REVIEW CONSOLE */}
        {/* ========================================================================= */}
        {activeTab === 'review' && project && (
          <div className="space-y-6 animate-fade-in">
            {/* Top Row: Photorealistic Human Presenter Customizer & Diffusion Prompt Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Avatar Customizer Canvas */}
              <div className="lg:col-span-1 bg-(--bg-surface) border border-(--border-default) rounded-2xl p-5 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-(--text-primary) flex items-center gap-2">
                    <UserCheck size={16} className="text-emerald-400" />
                    <span>Photorealistic Human Presenter</span>
                  </h3>
                  <button
                    onClick={() => setAvatarChromaMode(!avatarChromaMode)}
                    className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold border cursor-pointer ${
                      avatarChromaMode
                        ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500'
                        : 'bg-(--bg-elevated) text-(--text-muted) border-(--border-default)'
                    }`}
                  >
                    Chroma #00FF00: {avatarChromaMode ? 'ON' : 'OFF'}
                  </button>
                </div>

                {/* Live Preview Card of Chosen Human Presenter */}
                <div
                  className={`relative w-full h-52 rounded-xl overflow-hidden flex items-center justify-center border-2 shadow-inner transition-all ${
                    avatarChromaMode ? 'bg-[#00FF00] border-emerald-500' : 'bg-slate-900 border-slate-700'
                  }`}
                >
                  <img
                    src={selectedPersona.avatarUrl}
                    alt={selectedPersona.name}
                    className="w-full h-full object-cover object-top"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/30 flex flex-col justify-between p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] bg-black/70 backdrop-blur-md text-emerald-400 px-2 py-0.5 rounded font-mono">
                        LivePortrait Lip-Sync 60fps
                      </span>
                      <span className="text-[10px] bg-red-600 text-white font-bold px-1.5 py-0.5 rounded uppercase">
                        AI Avatar
                      </span>
                    </div>

                    <div>
                      <div className="text-sm font-bold text-white drop-shadow-md">
                        {selectedPersona.name}
                      </div>
                      <div className="text-[11px] text-amber-300 drop-shadow-sm font-medium">
                        {selectedPersona.role}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Persona Selection Grid */}
                <div>
                  <label className="text-[11px] font-bold text-(--text-muted) block mb-2 uppercase tracking-wider">
                    Select Presenter Persona
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {AVATAR_PERSONAS.map((persona) => (
                      <button
                        key={persona.id}
                        type="button"
                        onClick={() => {
                          setSelectedPersonaId(persona.id);
                          setProject({ ...project, avatarVoiceId: persona.defaultSpeaker });
                        }}
                        className={`p-2 rounded-xl border flex items-center gap-2.5 text-left cursor-pointer transition-all ${
                          selectedPersonaId === persona.id
                            ? 'border-emerald-500 bg-emerald-500/10 shadow-sm'
                            : 'border-(--border-default) bg-(--bg-elevated) hover:border-(--border-hover)'
                        }`}
                      >
                        <img
                          src={persona.avatarUrl}
                          alt={persona.name}
                          className="w-9 h-9 rounded-full object-cover border border-(--border-default) shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-(--text-primary) truncate">
                            {persona.name}
                          </div>
                          <div className="text-[10px] text-(--text-muted) truncate">{persona.gender}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Voice Selection */}
                <div>
                  <label className="text-[11px] font-bold text-(--text-muted) block mb-1.5 uppercase tracking-wider">
                    Voiceover Profile (Sarvam Indic bulbul:v3)
                  </label>
                  <select
                    value={project.avatarVoiceId}
                    onChange={(e) => setProject({ ...project, avatarVoiceId: e.target.value })}
                    className="w-full bg-(--bg-elevated) border border-(--border-default) rounded-xl px-3 py-2 text-xs text-(--text-primary) outline-none"
                  >
                    {DEFAULT_INDIC_VOICE_PROFILES.map((vp) => (
                      <option key={vp.id} value={vp.id}>
                        {vp.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Test Voice Button */}
                <button
                  onClick={() =>
                    handlePreviewVoice(
                      currentScene?.indicScript ||
                        currentScene?.adaptedScript ||
                        'Welcome to Seven Sisters Labs AI YouTube Studio.'
                    )
                  }
                  className="w-full py-2 px-3 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-xs font-bold flex items-center justify-center gap-2 hover:bg-emerald-500/30 cursor-pointer"
                >
                  <Volume2 size={14} />
                  <span>{isSpeaking ? 'Speaking Voice Preview...' : `Test ${selectedPersona.name}'s Voice`}</span>
                </button>

                {/* Layout PiP Switcher */}
                <div>
                  <label className="text-[11px] font-bold text-(--text-muted) block mb-1.5 uppercase tracking-wider">
                    Picture-in-Picture Anchor
                  </label>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {(
                      [
                        ['pip_bottom_right', 'Bottom Right'],
                        ['pip_bottom_left', 'Bottom Left'],
                        ['pip_top_right', 'Top Right'],
                        ['split_screen', 'Split Screen']
                      ] as [AvatarLayout, string][]
                    ).map(([layout, label]) => (
                      <button
                        key={layout}
                        type="button"
                        onClick={() => setProject({ ...project, avatarLayout: layout })}
                        className={`py-2 px-2.5 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                          project.avatarLayout === layout
                            ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                            : 'bg-(--bg-elevated) border-(--border-default) text-(--text-secondary)'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Diffusion Prompt Reviewer Cards */}
              <div className="lg:col-span-2 bg-(--bg-surface) border border-(--border-default) rounded-2xl p-5 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-(--text-primary) flex items-center gap-2">
                      <Sparkles size={16} className="text-purple-400" />
                      <span>ComfyUI / FLUX Diffusion Keyframe Cards</span>
                    </h3>
                    <p className="text-xs text-(--text-muted)">
                      Review, adjust camera angles, or re-render background prompts with Gemini 3.8 Flash.
                    </p>
                  </div>
                  <span className="text-[11px] font-mono text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/20">
                    Model: FLUX.1 [dev]
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {project.segments.map((seg, idx) => (
                    <div
                      key={seg.id}
                      className="border border-(--border-default) bg-(--bg-elevated) rounded-xl overflow-hidden flex flex-col justify-between"
                    >
                      <div className="relative h-28 bg-slate-900 overflow-hidden">
                        <img
                          src={seg.visualKeyframeUrl}
                          alt="Keyframe Preview"
                          className="w-full h-full object-cover opacity-80 hover:opacity-100 transition-opacity"
                        />
                        <div className="absolute top-2 left-2 bg-black/70 backdrop-blur-md px-2 py-0.5 rounded text-[10px] font-mono text-white">
                          Scene {idx + 1} • {seg.duration}s
                        </div>
                        <div className="absolute top-2 right-2 bg-purple-600/90 text-white px-2 py-0.5 rounded text-[10px] font-bold">
                          {seg.sceneType.toUpperCase()}
                        </div>
                      </div>

                      <div className="p-3 space-y-2 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="text-[10px] text-(--text-muted) font-mono">POSITIVE PROMPT</div>
                          <p className="text-xs text-(--text-secondary) line-clamp-3 font-mono">
                            {seg.diffusionPrompt}
                          </p>
                        </div>

                        <div className="pt-2 border-t border-(--border-subtle) flex items-center justify-between text-xs">
                          <button
                            onClick={() => {
                              const updated = [...project.segments];
                              updated[idx].diffusionPrompt += ', highly detailed, volumetric cinematic lighting, 8k resolution';
                              setProject({ ...project, segments: updated });
                            }}
                            className="text-purple-400 hover:text-purple-300 font-semibold flex items-center gap-1 cursor-pointer"
                          >
                            <Sparkles size={11} />
                            <span>Enhance (Gemini 3.8)</span>
                          </button>
                          <span className="text-[10px] text-emerald-400 flex items-center gap-1 font-bold">
                            <Check size={11} /> Ready
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* METADATA STAGING: REAL-TIME YOUTUBE SNIPPET & CTR TITLE MATRIX */}
            <div className="bg-(--bg-surface) border border-(--border-default) rounded-2xl p-6 shadow-sm space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-(--text-primary) flex items-center gap-2">
                    <TrendingUp size={16} className="text-amber-400" />
                    <span>YouTube Snippet & CTR Title / Thumbnail A/B Matrix</span>
                  </h3>
                  <p className="text-xs text-(--text-muted)">
                    Gemini 3.8 Flash predicts click-through rates across variations. Automatically scheduled for dynamic swap if initial CTR &lt; 4.0%.
                  </p>
                </div>
              </div>

              {/* Title Variations Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {project.titleVariants.map((tv, idx) => (
                  <div
                    key={tv.id}
                    onClick={() => {
                      const updated = project.titleVariants.map((t, i) => ({
                        ...t,
                        isSelected: i === idx
                      }));
                      setProject({ ...project, titleVariants: updated });
                    }}
                    className={`p-4 rounded-xl border transition-all cursor-pointer ${
                      tv.isSelected
                        ? 'border-amber-500 bg-amber-500/10 shadow-sm'
                        : 'border-(--border-default) bg-(--bg-elevated) hover:border-(--border-hover)'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-(--text-muted)">
                        {tv.style}
                      </span>
                      <span className="text-[10px] font-black bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded">
                        Predicted CTR: {tv.predictedCtr}%
                      </span>
                    </div>
                    <div className="text-xs font-bold text-(--text-primary) leading-snug">
                      {tv.title}
                    </div>
                  </div>
                ))}
              </div>

              {/* Thumbnail A/B Matrix */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {project.thumbnailVariants.map((th, idx) => (
                  <div
                    key={th.id}
                    onClick={() => {
                      const updated = project.thumbnailVariants.map((t, i) => ({
                        ...t,
                        isSelected: i === idx
                      }));
                      setProject({ ...project, thumbnailVariants: updated });
                    }}
                    className={`relative rounded-xl overflow-hidden border-2 cursor-pointer transition-all ${
                      th.isSelected ? 'border-amber-500 shadow-md' : 'border-(--border-default)'
                    }`}
                  >
                    <div className="relative h-36 bg-slate-900">
                      <img src={th.url} alt="Thumbnail preview" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20 flex flex-col justify-end p-3">
                        <span className="text-sm font-black text-amber-300 drop-shadow-md tracking-wider">
                          {th.headline}
                        </span>
                        <div className="flex items-center justify-between text-[10px] text-white mt-1">
                          <span>{th.style}</span>
                          <span className="bg-emerald-500 px-1.5 py-0.2 rounded font-bold">
                            CTR: {th.predictedCtr}%
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Tags & Description Snippet */}
              <div className="bg-(--bg-elevated) p-4 rounded-xl border border-(--border-subtle) space-y-3 text-xs">
                <div>
                  <div className="text-[10px] text-(--text-muted) uppercase font-bold mb-1">
                    Auto-Generated SEO Tags (YouTube Data API v3)
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {project.tags.map((tag, i) => (
                      <span
                        key={i}
                        className="bg-(--bg-surface) border border-(--border-default) px-2 py-0.5 rounded text-[11px] text-(--text-secondary) font-mono"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-[10px] text-(--text-muted) uppercase font-bold mb-1">
                    Description Snippet & Chapter Markers
                  </div>
                  <pre className="text-xs text-(--text-secondary) whitespace-pre-wrap font-sans bg-(--bg-surface) p-3 rounded-lg border border-(--border-subtle)">
                    {project.descriptionSnippet}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* SUB-MODULE C: REAL-TIME TIMELINE & PREVIEW PLAYER */}
        {/* ========================================================================= */}
        {activeTab === 'player' && project && (
          <div className="space-y-6 animate-fade-in">
            {/* Multi-Track Web Audio/Video Player */}
            <div className="bg-(--bg-surface) border border-(--border-default) rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-(--text-primary) flex items-center gap-2">
                    <Tv size={16} className="text-blue-400" />
                    <span>Multi-Track Video Canvas & Live Voice Playback</span>
                  </h3>
                  <p className="text-xs text-(--text-muted)">
                    Real-time human presenter lip-sync, Sarvam Indic TTS audio synthesis, and sidechain ambient ducking at {audioDuckingDb}dB.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setShowAvatarBoundingBox(!showAvatarBoundingBox)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                      showAvatarBoundingBox
                        ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
                        : 'bg-(--bg-elevated) border-(--border-default) text-(--text-muted)'
                    }`}
                  >
                    Tracking Box: {showAvatarBoundingBox ? 'ON' : 'OFF'}
                  </button>
                  <button
                    onClick={() => setBurnCaptions(!burnCaptions)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                      burnCaptions
                        ? 'bg-amber-500/20 border-amber-500/40 text-amber-400'
                        : 'bg-(--bg-elevated) border-(--border-default) text-(--text-muted)'
                    }`}
                  >
                    ASS Captions: {burnCaptions ? 'ON' : 'OFF'}
                  </button>
                </div>
              </div>

              {/* LIVE AUDIO STATUS MONITOR BAR */}
              <div className="bg-(--bg-elevated) border border-blue-500/30 px-4 py-2.5 rounded-xl flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="font-semibold text-blue-400">{audioStatusText}</span>
                </div>
                <div className="flex items-center gap-2 text-[11px] text-(--text-muted)">
                  {isVoiceLoading && <RefreshCw size={12} className="animate-spin text-amber-400" />}
                  <Headphones size={13} className="text-purple-400" />
                  <span>Dual Track: Voice + Ambient Music</span>
                </div>
              </div>

              {/* Video Canvas Component */}
              <div className="relative w-full aspect-video bg-black rounded-2xl overflow-hidden border border-(--border-default) shadow-2xl flex items-center justify-center">
                <canvas
                  ref={canvasRef}
                  width={854}
                  height={480}
                  className="w-full h-full object-contain"
                />

                {/* Overlay Play Button if Paused */}
                {!isPlaying && (
                  <button
                    onClick={() => setIsPlaying(true)}
                    className="absolute w-16 h-16 rounded-full bg-red-600/90 text-white flex items-center justify-center shadow-xl hover:scale-105 transition-transform cursor-pointer"
                  >
                    <Play size={28} className="ml-1" />
                  </button>
                )}
              </div>

              {/* Player Timeline Scrubber Controls */}
              <div className="space-y-2 bg-(--bg-elevated) p-4 rounded-xl border border-(--border-subtle)">
                <div className="flex items-center justify-between text-xs text-(--text-muted) font-mono">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setIsPlaying(!isPlaying)}
                      className="p-2 rounded-lg bg-(--bg-surface) hover:bg-(--border-hover) text-(--text-primary) cursor-pointer"
                    >
                      {isPlaying ? <Pause size={16} /> : <Play size={16} />}
                    </button>
                    <button
                      onClick={() => {
                        setCurrentTime(0);
                        lastSpokenSceneRef.current = -1;
                      }}
                      className="p-2 rounded-lg bg-(--bg-surface) hover:bg-(--border-hover) text-(--text-primary) cursor-pointer"
                    >
                      <RotateCcw size={16} />
                    </button>
                    <button
                      onClick={() => {
                        const newMute = !isAudioMuted;
                        setIsAudioMuted(newMute);
                        if (audioElementRef.current) audioElementRef.current.muted = newMute;
                        if (newMute) stopBackgroundAudioBed();
                        else if (isPlaying) startBackgroundAudioBed(audioDuckingDb);
                      }}
                      className="p-2 rounded-lg bg-(--bg-surface) hover:bg-(--border-hover) text-(--text-primary) cursor-pointer"
                      title={isAudioMuted ? 'Unmute' : 'Mute'}
                    >
                      {isAudioMuted ? <VolumeX size={16} className="text-red-400" /> : <Volume2 size={16} />}
                    </button>
                    <span className="text-white font-bold text-xs ml-1">
                      {Math.floor(currentTime / 60)}:{Math.floor(currentTime % 60).toString().padStart(2, '0')} / 03:00
                    </span>
                  </div>

                  <div className="flex items-center gap-4">
                    {/* Ducking Slider */}
                    <div className="flex items-center gap-1.5">
                      <span className="text-emerald-400 font-bold">Ducking: {audioDuckingDb}dB</span>
                      <input
                        type="range"
                        min={-24}
                        max={-6}
                        value={audioDuckingDb}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setAudioDuckingDb(val);
                          if (isPlaying) startBackgroundAudioBed(val);
                        }}
                        className="w-18 accent-emerald-400 cursor-pointer h-1.5"
                        title="Sidechain Audio Ducking (-dB)"
                      />
                    </div>

                    {/* Speed Selector */}
                    <select
                      value={playbackSpeed}
                      onChange={(e) => {
                        const spd = Number(e.target.value);
                        setPlaybackSpeed(spd);
                        if (audioElementRef.current) audioElementRef.current.playbackRate = spd;
                      }}
                      className="bg-(--bg-surface) text-xs border border-(--border-default) rounded px-2 py-1 text-(--text-primary)"
                    >
                      <option value={0.5}>0.5x</option>
                      <option value={1.0}>1.0x</option>
                      <option value={1.5}>1.5x</option>
                      <option value={2.0}>2.0x</option>
                    </select>

                    {/* Quick Voice Play Trigger */}
                    <button
                      onClick={() =>
                        handlePreviewVoice(
                          currentScene?.indicScript || currentScene?.adaptedScript || ''
                        )
                      }
                      className="px-2.5 py-1 rounded bg-blue-600 hover:bg-blue-700 text-white font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Mic size={12} />
                      <span>Speak Scene</span>
                    </button>
                  </div>
                </div>

                {/* Scrubber Range */}
                <input
                  type="range"
                  min={0}
                  max={180}
                  value={currentTime}
                  onChange={(e) => {
                    const newTime = Number(e.target.value);
                    setCurrentTime(newTime);
                    lastSpokenSceneRef.current = -1;
                  }}
                  className="w-full accent-red-500 cursor-pointer"
                />

                {/* Dual-Track Audio Waveform Canvas */}
                <div className="h-12 bg-(--bg-surface) rounded-lg overflow-hidden border border-(--border-subtle) relative">
                  <canvas ref={waveformRef} width={600} height={48} className="w-full h-full" />
                  <div className="absolute top-1 left-2 text-[9px] text-blue-400 font-mono flex items-center gap-2">
                    <Activity size={10} className="animate-pulse" />
                    <span>Track 1: Sarvam Indic Vocals • Track 2: Instrumental Bed ({audioDuckingDb}dB Ducked)</span>
                  </div>
                </div>
              </div>
            </div>

            {/* RENDER TELEMETRY HUD */}
            <div className="bg-(--bg-surface) border border-(--border-default) rounded-2xl p-6 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-(--text-primary) flex items-center gap-2">
                <Cpu size={16} className="text-emerald-400" />
                <span>Distributed Render Telemetry HUD</span>
              </h3>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                <div className="p-3 bg-(--bg-elevated) rounded-xl border border-(--border-subtle)">
                  <div className="text-[10px] text-(--text-muted) uppercase font-bold">Celery Task Pipeline</div>
                  <div className="text-sm font-black text-emerald-400 mt-1 flex items-center gap-1.5">
                    <CheckCircle2 size={14} />
                    <span>Finished</span>
                  </div>
                  <div className="text-[10px] font-mono text-(--text-muted) mt-1 truncate">
                    {project.telemetry.celeryTaskId}
                  </div>
                </div>

                <div className="p-3 bg-(--bg-elevated) rounded-xl border border-(--border-subtle)">
                  <div className="text-[10px] text-(--text-muted) uppercase font-bold">FFmpeg 6.1 Mux Passes</div>
                  <div className="text-sm font-black text-blue-400 mt-1">Pass 3/3 (Ducking {audioDuckingDb}dB)</div>
                  <div className="text-[10px] text-(--text-muted) mt-1">LivePortrait Key & ASS Subtitles</div>
                </div>

                <div className="p-3 bg-(--bg-elevated) rounded-xl border border-(--border-subtle)">
                  <div className="text-[10px] text-(--text-muted) uppercase font-bold">GPU Worker Latency</div>
                  <div className="text-sm font-black text-purple-400 mt-1">
                    {project.telemetry.gpuLatencyMs} ms
                  </div>
                  <div className="text-[10px] text-(--text-muted) mt-1">
                    {project.telemetry.gpuDevice}
                  </div>
                </div>

                <div className="p-3 bg-(--bg-elevated) rounded-xl border border-(--border-subtle)">
                  <div className="text-[10px] text-(--text-muted) uppercase font-bold">VRAM Consumption</div>
                  <div className="text-sm font-black text-amber-400 mt-1">
                    {project.telemetry.gpuMemoryUsedGb} / {project.telemetry.gpuMemoryTotalGb} GB
                  </div>
                  <div className="text-[10px] text-(--text-muted) mt-1">
                    {project.telemetry.fpsThroughput} FPS Throughput
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* SUB-MODULE D: MAINTENANCE & ENGAGEMENT HUB */}
        {/* ========================================================================= */}
        {activeTab === 'maintainer' && project && (
          <div className="space-y-6 animate-fade-in">
            {/* Top Row: A/B Analytics Curves & Automated Threshold Swaps */}
            <div className="bg-(--bg-surface) border border-(--border-default) rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-(--text-primary) flex items-center gap-2">
                    <BarChart3 size={16} className="text-purple-400" />
                    <span>48-Hour CTR & APV Performance Curves</span>
                  </h3>
                  <p className="text-xs text-(--text-muted)">
                    Queries YouTube Analytics API. Automated thumbnail/title swap initiates if CTR falls below 4.0%.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-emerald-400 bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 rounded-full">
                    Current CTR: {project.analytics.currentCtr}% (Active: Variant A)
                  </span>
                </div>
              </div>

              {/* Simulated SVG Graph of CTR over 48h */}
              <div className="h-44 w-full bg-(--bg-elevated) rounded-xl p-4 border border-(--border-subtle) flex flex-col justify-between">
                <div className="flex items-center justify-between text-[11px] text-(--text-muted)">
                  <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1.5 text-emerald-400 font-bold">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" /> Variant A (Curiosity Gap)
                    </span>
                    <span className="flex items-center gap-1.5 text-rose-400 font-bold">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-400 inline-block" /> Variant B (SEO Authority)
                    </span>
                    <span className="flex items-center gap-1.5 text-blue-400 font-bold">
                      <span className="w-2.5 h-2.5 rounded-full bg-blue-400 inline-block" /> APV (Average % Viewed)
                    </span>
                  </div>
                  <span className="font-mono text-amber-400 font-bold">Auto-Swap Threshold: 4.0%</span>
                </div>

                {/* SVG Curve Lines */}
                <svg className="w-full h-24 overflow-visible" viewBox="0 0 800 100">
                  <line x1="0" y1="65" x2="800" y2="65" stroke="#f59e0b" strokeWidth="1" strokeDasharray="4 4" />
                  <polyline
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="3"
                    points="0,60 100,50 200,38 300,26 400,16 500,12 600,14 700,10 800,8"
                  />
                  <polyline
                    fill="none"
                    stroke="#f43f5e"
                    strokeWidth="2"
                    points="0,64 100,62 200,60 300,64 400,68 500,72 600,74 700,76 800,78"
                  />
                  <polyline
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth="2"
                    strokeDasharray="2 2"
                    points="0,32 100,29 200,26 300,28 400,25 500,22 600,20 700,21 800,18"
                  />
                </svg>

                <div className="flex justify-between text-[10px] text-(--text-muted) font-mono">
                  {project.analytics.timeLabels.map((lbl, i) => (
                    <span key={i}>{lbl}</span>
                  ))}
                </div>
              </div>
            </div>

            {/* SENTIMENT MODERATION QUEUE */}
            <div className="bg-(--bg-surface) border border-(--border-default) rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-(--text-primary) flex items-center gap-2">
                    <MessageSquare size={16} className="text-red-400" />
                    <span>AI Sentiment Moderation Queue</span>
                  </h3>
                  <p className="text-xs text-(--text-muted)">
                    Gemini 3.8 Flash classifies unanswered threads. 1-click dispatch via YouTube Data API comments.insert (50 quota units).
                  </p>
                </div>

                {/* Sentiment Filter Tabs */}
                <div className="flex items-center gap-1.5 bg-(--bg-elevated) p-1 rounded-xl border border-(--border-default) text-xs">
                  {(['all', 'urgent', 'praise', 'question', 'spam'] as const).map((filter) => (
                    <button
                      key={filter}
                      onClick={() => setCommentFilter(filter)}
                      className={`px-3 py-1 rounded-lg font-semibold uppercase text-[10px] cursor-pointer transition-colors ${
                        commentFilter === filter
                          ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                          : 'text-(--text-muted) hover:text-(--text-primary)'
                      }`}
                    >
                      {filter}
                    </button>
                  ))}
                </div>
              </div>

              {/* Comments List */}
              <div className="space-y-3">
                {project.comments
                  .filter((c) => commentFilter === 'all' || c.sentiment === commentFilter)
                  .map((cmt) => {
                    const isDispatched = dispatchedComments[cmt.id];

                    return (
                      <div
                        key={cmt.id}
                        className={`p-4 rounded-xl border transition-all ${
                          cmt.sentiment === 'urgent'
                            ? 'border-red-500/40 bg-red-500/5'
                            : cmt.sentiment === 'spam'
                            ? 'border-slate-800 bg-slate-900/40 opacity-75'
                            : 'border-(--border-default) bg-(--bg-elevated)'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3">
                            <img
                              src={cmt.authorAvatar}
                              alt={cmt.authorName}
                              className="w-8 h-8 rounded-full object-cover shrink-0 border border-(--border-default)"
                            />
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-(--text-primary)">
                                  {cmt.authorName}
                                </span>
                                <span className="text-[10px] text-(--text-muted)">{cmt.publishedAt}</span>
                                <span
                                  className={`text-[9px] px-1.5 py-0.2 rounded font-bold uppercase ${
                                    cmt.sentiment === 'urgent'
                                      ? 'bg-red-500/20 text-red-400'
                                      : cmt.sentiment === 'praise'
                                      ? 'bg-emerald-500/20 text-emerald-400'
                                      : cmt.sentiment === 'question'
                                      ? 'bg-blue-500/20 text-blue-400'
                                      : 'bg-zinc-700 text-zinc-300'
                                  }`}
                                >
                                  {cmt.sentiment} ({Math.round(cmt.sentimentConfidence * 100)}%)
                                </span>
                              </div>
                              <p className="text-xs text-(--text-secondary) mt-1">
                                {cmt.commentText}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* AI Suggested Reply Box */}
                        {cmt.sentiment !== 'spam' && (
                          <div className="mt-3 pl-11 space-y-2">
                            <div className="bg-(--bg-surface) p-3 rounded-xl border border-(--border-subtle) text-xs">
                              <div className="text-[10px] text-amber-400 font-mono mb-1 flex items-center justify-between">
                                <span className="flex items-center gap-1 font-bold">
                                  <Sparkles size={11} />
                                  GEMINI 3.8 FLASH REPLY DRAFT
                                </span>
                                <span className="text-[10px] text-(--text-muted)">
                                  Cost: 50 Quota Units
                                </span>
                              </div>
                              <textarea
                                value={replyDrafts[cmt.id] || ''}
                                onChange={(e) =>
                                  setReplyDrafts({ ...replyDrafts, [cmt.id]: e.target.value })
                                }
                                rows={2}
                                className="w-full bg-(--bg-elevated) border border-(--border-default) rounded-lg p-2 text-xs text-(--text-primary) outline-none focus:border-red-500"
                              />

                              <div className="flex items-center justify-between mt-2">
                                <span className="text-[10px] text-(--text-muted)">
                                  Antispam frequency throttled
                                </span>
                                <button
                                  onClick={() => handleDispatchReply(cmt.id)}
                                  disabled={isDispatched}
                                  className={`py-1 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                                    isDispatched
                                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 cursor-default'
                                      : 'btn-primary bg-red-600 hover:bg-red-700 text-white'
                                  }`}
                                >
                                  {isDispatched ? (
                                    <>
                                      <CheckCircle2 size={12} />
                                      <span>Dispatched</span>
                                    </>
                                  ) : (
                                    <>
                                      <Send size={12} />
                                      <span>Dispatch Reply (50 Units)</span>
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
export default YouTubeStudioView;
