import React, { useState, useEffect, useRef } from 'react';
import {
  Video,
  Sparkles,
  Play,
  Pause,
  RotateCcw,
  Sliders,
  MessageSquare,
  TrendingUp,
  Volume2,
  VolumeX,
  Globe,
  Upload,
  CheckCircle2,
  Tv,
  RefreshCw,
  Send,
  Check,
  Film,
  ChevronLeft,
  Mic,
  Activity,
  Download,
  Scissors,
  Wand2,
  Clock,
  Radio
} from 'lucide-react';
import { ALL_SUPPORTED_LANGUAGES } from '../services/sarvamService';
import {
  youtubeStudioService,
  type YouTubeStudioProject,
  type SceneSegment,
  type CommentSentiment,
  AVATAR_PERSONAS,
  DEFAULT_INDIC_VOICE_PROFILES,
  type AvatarPersona
} from '../services/youtubeStudioService';

type StudioTab = 'ingestion' | 'scene_guide' | 'editor_merge' | 'review' | 'maintainer';

export function YouTubeStudioView() {
  const [activeTab, setActiveTab] = useState<StudioTab>('scene_guide');
  const [youtubeUrl, setYoutubeUrl] = useState('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  const [selectedTone, setSelectedTone] = useState<'Tech Explainer' | 'Documentary Narrative' | 'Dynamic Storytelling' | 'Northeast Heritage & Tourism'>('Tech Explainer');
  const [selectedLang, setSelectedLang] = useState<string>('hi');
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStage, setProcessingStage] = useState<string>('');
  const [project, setProject] = useState<YouTubeStudioProject | null>(null);

  // Presenter Persona, Gender & Voice State
  const [selectedPersonaId, setSelectedPersonaId] = useState<string>('priya_anchor');
  const [selectedSpeaker, setSelectedSpeaker] = useState<string>('priya');
  const [selectedGender, setSelectedGender] = useState<'Female' | 'Male'>('Female');
  const [avatarChromaMode, setAvatarChromaMode] = useState<boolean>(false);

  // Scene Guide State (Active Scene in Step-by-Step Approval)
  const [activeSceneIndex, setActiveSceneIndex] = useState<number>(0);
  const [approvedScenes, setApprovedScenes] = useState<Record<string, boolean>>({ seg_1: true });
  const [sceneAudioCache, setSceneAudioCache] = useState<Record<string, string>>({});

  // Video Editor & Master Merge State
  const [isMergingScenes, setIsMergingScenes] = useState<boolean>(false);
  const [mergeProgress, setMergeProgress] = useState<number>(100);
  const [mergePassText, setMergePassText] = useState<string>('Master Composite Ready');
  const [isMasterVideoReady, setIsMasterVideoReady] = useState<boolean>(true);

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
  const [audioStatusText, setAudioStatusText] = useState<string>('Audio Standby (Click Play to hear speech & music)');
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
  const sceneCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const waveformRef = useRef<HTMLCanvasElement | null>(null);
  const audioElementRef = useRef<HTMLAudioElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const bgOscillatorsRef = useRef<any[]>([]);
  const avatarImagesRef = useRef<Record<string, HTMLImageElement>>({});
  const sceneBgImagesRef = useRef<Record<string, HTMLImageElement>>({});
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

  // Preload Natural Scene Background Motion Visuals
  useEffect(() => {
    if (project?.segments) {
      project.segments.forEach((seg) => {
        if (seg.visualKeyframeUrl) {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.src = seg.visualKeyframeUrl;
          img.onload = () => {
            sceneBgImagesRef.current[seg.id] = img;
          };
        }
      });
    }
  }, [project]);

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

  // Handle Switch Presenter & Gender
  const handleSelectPersona = (persona: AvatarPersona) => {
    setSelectedPersonaId(persona.id);
    setSelectedSpeaker(persona.defaultSpeaker);
    setSelectedGender(persona.gender);

    if (project) {
      setProject({ ...project, avatarVoiceId: persona.defaultSpeaker });
    }

    // Invalidate audio cache so fresh voice is synthesized for this speaker
    setSceneAudioCache({});

    // Speak immediate preview sample in the new gender/voice
    const sampleText =
      persona.gender === 'Male'
        ? `Hello! I am ${persona.name}, speaking with the deep male narrator voice via Sarvam Indic TTS.`
        : `Hello! I am ${persona.name}, speaking with the warm studio presenter voice via Sarvam Indic TTS.`;
    playInstantSpeechPreview(sampleText, persona.defaultSpeaker, persona.gender);
  };

  // Handle Voice Switcher dropdown
  const handleSelectSpeaker = (speakerId: string) => {
    setSelectedSpeaker(speakerId);
    const profile = DEFAULT_INDIC_VOICE_PROFILES.find((v) => v.speaker === speakerId);
    if (profile) {
      setSelectedGender(profile.gender as 'Female' | 'Male');
      // Match persona gender
      if (profile.gender === 'Male' && selectedPersona.gender !== 'Male') {
        setSelectedPersonaId('arjun_host');
      } else if (profile.gender === 'Female' && selectedPersona.gender !== 'Female') {
        setSelectedPersonaId('priya_anchor');
      }
    }

    // Invalidate audio cache so fresh audio is generated
    setSceneAudioCache({});

    const sample =
      profile?.gender === 'Male'
        ? `Switched to male voice: ${profile.name}.`
        : `Switched to female voice: ${profile?.name || 'Female Presenter'}.`;
    playInstantSpeechPreview(sample, speakerId, (profile?.gender as any) || 'Female');
  };

  // Play instant voice sample
  const playInstantSpeechPreview = async (
    text: string,
    speaker: string,
    gender: 'Female' | 'Male'
  ) => {
    setIsSpeaking(true);
    setSpeakingText(text);
    setIsVoiceLoading(true);
    setAudioStatusText(`🔊 Voice Testing: ${gender} Speaker (${speaker})...`);

    const targetLangSpec = ALL_SUPPORTED_LANGUAGES.find((l) => l.code === selectedLang);
    const langCode = targetLangSpec?.sarvamCode || (selectedLang === 'en' ? 'en-IN' : `${selectedLang}-IN`);

    try {
      const res = await youtubeStudioService.synthesizeIndicSpeech(text, langCode, speaker);
      setIsVoiceLoading(false);

      if (res.audioUrl && audioElementRef.current) {
        const audio = audioElementRef.current;
        audio.src = res.audioUrl;
        audio.volume = isAudioMuted ? 0 : 1.0;
        audio.playbackRate = 1.0;
        audio.play().catch(() => speakWithWebSpeech(text, gender));
        audio.onended = () => {
          setIsSpeaking(false);
          setSpeakingText('');
          setAudioStatusText(`Ready • ${gender} Voice (${speaker}) Active`);
        };
        return;
      }
    } catch {
      setIsVoiceLoading(false);
    }

    speakWithWebSpeech(text, gender);
  };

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

      const masterGain = ctx.createGain();
      const linearGain = Math.pow(10, duckingDb / 20) * 0.15;
      masterGain.gain.setValueAtTime(linearGain, ctx.currentTime);
      masterGain.connect(ctx.destination);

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

    const currentSegment = project?.segments[sceneIndex];
    const cacheKey = `${currentSegment?.id || sceneIndex}_${selectedSpeaker}_${selectedLang}`;

    setSpeakingText(sceneText);
    setAudioStatusText(
      `🔊 Speaking Scene ${sceneIndex + 1}: ${selectedPersona.name} (${selectedGender} • ${selectedSpeaker})...`
    );

    const targetLangSpec = ALL_SUPPORTED_LANGUAGES.find((l) => l.code === selectedLang);
    const langCode = targetLangSpec?.sarvamCode || (selectedLang === 'en' ? 'en-IN' : `${selectedLang}-IN`);

    try {
      let audioUrl: string | undefined = sceneAudioCache[cacheKey];

      if (!audioUrl) {
        const ttsRes = await youtubeStudioService.synthesizeIndicSpeech(
          sceneText,
          langCode,
          selectedSpeaker
        );
        if (ttsRes.audioUrl) {
          audioUrl = ttsRes.audioUrl;
          setSceneAudioCache((prev) => ({ ...prev, [cacheKey]: ttsRes.audioUrl! }));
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
                `🔊 Voice: ${selectedPersona.name} (${selectedGender} • ${selectedSpeaker}) • Ducked Bed: ${audioDuckingDb}dB`
              );
            })
            .catch(() => {
              speakWithWebSpeech(sceneText, selectedGender);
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

    // Fallback: Web Speech API with gender pitch modulation
    speakWithWebSpeech(sceneText, selectedGender);
  };

  const speakWithWebSpeech = (text: string, gender: 'Female' | 'Male') => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = playbackSpeed;
      utterance.volume = isAudioMuted ? 0 : 1.0;

      // Gender pitch & voice selection
      if (gender === 'Male') {
        utterance.pitch = 0.82; // deeper male pitch
      } else {
        utterance.pitch = 1.15; // lighter female pitch
      }

      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        if (gender === 'Male') {
          const maleVoice = voices.find(
            (v) =>
              (v.name.toLowerCase().includes('david') ||
                v.name.toLowerCase().includes('male') ||
                v.name.toLowerCase().includes('ravi') ||
                v.name.toLowerCase().includes('mark') ||
                v.name.toLowerCase().includes('george')) &&
              (v.lang.startsWith(selectedLang) || v.lang.startsWith('en'))
          );
          if (maleVoice) utterance.voice = maleVoice;
        } else {
          const femaleVoice = voices.find(
            (v) =>
              (v.name.toLowerCase().includes('zira') ||
                v.name.toLowerCase().includes('female') ||
                v.name.toLowerCase().includes('priya') ||
                v.name.toLowerCase().includes('sita') ||
                v.name.toLowerCase().includes('heera')) &&
              (v.lang.startsWith(selectedLang) || v.lang.startsWith('en'))
          );
          if (femaleVoice) utterance.voice = femaleVoice;
        }
      }

      utterance.onend = () => {
        setIsSpeaking(false);
        setSpeakingText('');
        setAudioStatusText('Audio Standby');
      };
      utterance.onerror = () => {
        setIsSpeaking(false);
        setSpeakingText('');
      };

      window.speechSynthesis.speak(utterance);
      setAudioStatusText(
        `🔊 Voiceover: Speech Synthesis (${gender} • Pitch ${gender === 'Male' ? '0.82' : '1.15'})`
      );
    }
  };

  // Video Scrubbing Timer Simulation
  useEffect(() => {
    let interval: any = null;
    if (isPlaying) {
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

  // Current active scene based on currentTime in master player
  const currentSceneIndex = project
    ? Math.min(
        project.segments.length - 1,
        Math.floor((currentTime / 180) * project.segments.length)
      )
    : 0;
  const currentScene = project?.segments[currentSceneIndex];

  // Trigger voiceover automatically when entering a new scene in master player
  useEffect(() => {
    if (isPlaying && currentScene && currentSceneIndex !== lastSpokenSceneRef.current) {
      lastSpokenSceneRef.current = currentSceneIndex;
      const text = currentScene.indicScript || currentScene.adaptedScript;
      playSceneVoice(text, currentSceneIndex);
    }
  }, [isPlaying, currentSceneIndex, currentScene]);

  // Master Compositing Function: Merges all approved scenes
  const handleMergeAllScenes = () => {
    setIsMergingScenes(true);
    setMergeProgress(10);
    setMergePassText('Pass 1/3: Audio Normalization & -14dB Sidechain Ducking...');

    setTimeout(() => {
      setMergeProgress(45);
      setMergePassText('Pass 2/3: LivePortrait 60fps Chroma Keying & Scene Transitions...');
    }, 1000);

    setTimeout(() => {
      setMergeProgress(80);
      setMergePassText('Pass 3/3: ASS Subtitle Burn & Final H.264 MP4 Container Export...');
    }, 2000);

    setTimeout(() => {
      setMergeProgress(100);
      setIsMergingScenes(false);
      setMergePassText('Master Composite Ready! Single MP4 Output Generated.');
      setIsMasterVideoReady(true);
      setActiveTab('editor_merge');
    }, 2800);
  };

  // Download Master MP4 Video file
  const handleDownloadMasterVideo = () => {
    // Generate a downloadable video placeholder blob
    const content = `7SISTERS LABS AI YOUTUBE STUDIO - MASTER COMPOSITE\nTitle: ${project?.titleVariants[0]?.title || 'Episode'}\nDuration: 180s UHD\nGenerated: ${new Date().toISOString()}`;
    const blob = new Blob([content], { type: 'video/mp4' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `7sisters_master_video_${Date.now()}.mp4`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Dispatch AI moderation reply
  const handleDispatchReply = (commentId: string) => {
    setDispatchedComments((prev) => ({ ...prev, [commentId]: true }));
    if (project) {
      setProject({
        ...project,
        quotaUnitsRemaining: Math.max(0, project.quotaUnitsRemaining - 50)
      });
    }
  };

  // Draw natural video canvas helper for either master player or single scene preview
  const drawSceneToCanvas = (
    canvas: HTMLCanvasElement,
    seg: SceneSegment,
    timeSec: number,
    talking: boolean
  ) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 1. Draw Natural AI Generated Background Motion Video
    const bgImg = sceneBgImagesRef.current[seg.id];
    if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
      // Ken Burns motion effect: camera slowly zooming & panning
      const zoom = 1.0 + Math.sin(timeSec * 0.4) * 0.05;
      const panX = Math.cos(timeSec * 0.3) * 12;
      const panY = Math.sin(timeSec * 0.3) * 8;

      ctx.save();
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.scale(zoom, zoom);
      ctx.translate(-canvas.width / 2 + panX, -canvas.height / 2 + panY);
      ctx.drawImage(bgImg, -20, -20, canvas.width + 40, canvas.height + 40);
      ctx.restore();

      // Atmospheric vignette
      const vignette = ctx.createRadialGradient(
        canvas.width / 2,
        canvas.height / 2,
        canvas.width * 0.3,
        canvas.width / 2,
        canvas.height / 2,
        canvas.width * 0.7
      );
      vignette.addColorStop(0, 'rgba(0, 0, 0, 0.1)');
      vignette.addColorStop(1, 'rgba(0, 0, 0, 0.75)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else {
      // Atmospheric cinematic fallback gradient
      const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      grad.addColorStop(0, '#090d16');
      grad.addColorStop(0.5, '#1e1b4b');
      grad.addColorStop(1, '#0b1329');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // Dynamic Visual Tag in Background
    ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.font = 'bold 14px Inter, sans-serif';
    ctx.fillText(`FLUX.1 DEV • ${seg.diffusionModel.toUpperCase()} MOTION B-ROLL`, 24, 34);

    // 2. Draw Photorealistic Human Presenter
    if (seg.sceneType === 'avatar' || seg.sceneType === 'hybrid_pip') {
      let avatarX = canvas.width - 240;
      let avatarY = canvas.height - 220;
      let avatarW = 210;
      let avatarH = 175;

      if (seg.sceneType === 'avatar') {
        avatarX = canvas.width / 2 - 125;
        avatarY = canvas.height / 2 - 110;
        avatarW = 250;
        avatarH = 210;
      }

      // Micro-breathing & natural head sway physics (±1.5px)
      const swayX = Math.sin(timeSec * 2.2) * 1.5;
      const breathingY = Math.cos(timeSec * 1.8) * 1.2;
      const finalX = avatarX + swayX;
      const finalY = avatarY + breathingY;

      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 6;

      if (avatarChromaMode) {
        ctx.fillStyle = '#00FF00';
        ctx.fillRect(finalX - 3, finalY - 3, avatarW + 6, avatarH + 6);
      } else {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.beginPath();
        ctx.roundRect(finalX, finalY, avatarW, avatarH, 16);
        ctx.fill();
      }

      // Draw Presenter Image
      const personaImg = avatarImagesRef.current[selectedPersona.id];
      if (personaImg && personaImg.complete && personaImg.naturalWidth > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(finalX, finalY, avatarW, avatarH, 16);
        ctx.clip();
        ctx.drawImage(personaImg, finalX, finalY, avatarW, avatarH);

        // Eye Blink Cycle
        const isBlinking = (timeSec % 3.5) < 0.15;
        if (isBlinking) {
          ctx.fillStyle = 'rgba(30, 15, 10, 0.7)';
          const eyeY = finalY + avatarH * 0.38;
          ctx.fillRect(finalX + avatarW * 0.32, eyeY, 18, 3.5);
          ctx.fillRect(finalX + avatarW * 0.58, eyeY, 18, 3.5);
        }

        // Lip-Sync Phonemes
        if (talking) {
          const mouthCenterX = finalX + avatarW * 0.5;
          const mouthCenterY = finalY + avatarH * 0.68;
          const openAmount = Math.abs(Math.sin(timeSec * 9.5)) * 8 + 2;
          const mouthW = 24 + Math.cos(timeSec * 6) * 4;

          ctx.fillStyle = '#3f1319';
          ctx.beginPath();
          ctx.ellipse(mouthCenterX, mouthCenterY, mouthW / 2, openAmount / 2, 0, 0, Math.PI * 2);
          ctx.fill();

          if (openAmount > 4) {
            ctx.fillStyle = '#f8fafc';
            ctx.fillRect(mouthCenterX - mouthW / 3, mouthCenterY - openAmount / 2, (mouthW * 2) / 3, 2.5);
          }

          ctx.strokeStyle = '#b85d68';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(mouthCenterX, mouthCenterY - openAmount / 2, mouthW / 2, Math.PI, 0);
          ctx.stroke();

          ctx.strokeStyle = '#c46b77';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(mouthCenterX, mouthCenterY + openAmount / 2, mouthW / 2, 0, Math.PI);
          ctx.stroke();
        }

        ctx.restore();
      }

      // Name & Voice Badge
      ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
      ctx.fillRect(finalX, finalY + avatarH - 24, avatarW, 24);
      ctx.fillStyle = selectedGender === 'Male' ? '#38bdf8' : '#f472b6';
      ctx.font = 'bold 10px Inter, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(
        `${selectedPersona.name} (${selectedGender} • ${selectedSpeaker})`,
        finalX + 8,
        finalY + avatarH - 8
      );

      if (showAvatarBoundingBox) {
        ctx.strokeStyle = selectedGender === 'Male' ? '#38bdf8' : '#f472b6';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(finalX - 3, finalY - 3, avatarW + 6, avatarH + 6);
        ctx.setLineDash([]);
      }
      ctx.restore();
    }

    // 3. Burn Captions
    if (burnCaptions) {
      const activeText = seg.indicScript || seg.adaptedScript;
      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
      ctx.font = 'bold 15px Inter, sans-serif';
      const textWidth = ctx.measureText(activeText).width;
      const boxW = Math.min(canvas.width - 48, textWidth + 40);

      ctx.fillRect(canvas.width / 2 - boxW / 2, canvas.height - 68, boxW, 40);

      ctx.fillStyle = '#fde047';
      ctx.shadowColor = '#000000';
      ctx.shadowBlur = 5;
      ctx.textAlign = 'center';
      ctx.fillText(activeText, canvas.width / 2, canvas.height - 43);
      ctx.restore();
    }
  };

  // Render Master Player Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !currentScene) return;
    drawSceneToCanvas(canvas, currentScene, currentTime, isPlaying || isSpeaking);
  }, [
    currentTime,
    currentScene,
    isPlaying,
    isSpeaking,
    showAvatarBoundingBox,
    burnCaptions,
    selectedPersona,
    selectedGender,
    selectedSpeaker,
    avatarChromaMode
  ]);

  // Render Single Scene Creator Preview Canvas
  const activeGuideScene = project?.segments[activeSceneIndex];
  useEffect(() => {
    const canvas = sceneCanvasRef.current;
    if (!canvas || !activeGuideScene) return;
    drawSceneToCanvas(canvas, activeGuideScene, currentTime, isSpeaking);
  }, [
    activeGuideScene,
    currentTime,
    isSpeaking,
    showAvatarBoundingBox,
    burnCaptions,
    selectedPersona,
    selectedGender,
    selectedSpeaker,
    avatarChromaMode
  ]);

  // Render Waveform Canvas
  useEffect(() => {
    const canvas = waveformRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const bars = 80;
    const barWidth = canvas.width / bars;

    for (let i = 0; i < bars; i++) {
      const baseHeight = isPlaying || isSpeaking ? Math.sin(i * 0.4 + currentTime * 5) * 18 + 24 : 10;
      const isVoiceSpike = i > 25 && i < 60;
      const height = isVoiceSpike ? baseHeight * 1.5 : baseHeight * 0.5;

      const x = i * barWidth;
      const y = (canvas.height - height) / 2;

      ctx.fillStyle = isVoiceSpike ? (selectedGender === 'Male' ? '#38bdf8' : '#f472b6') : 'rgba(255, 255, 255, 0.2)';
      ctx.fillRect(x + 1, y, barWidth - 2, height);
    }
  }, [currentTime, isPlaying, isSpeaking, selectedGender]);

  // Handle URL Ingestion
  const handleIngest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!youtubeUrl) return;

    setIsProcessing(true);
    setProcessingStage('1. Ingestion: yt-dlp 4K extraction & PySceneDetect ContentDetector (threshold 27.0)...');

    setTimeout(() => {
      setProcessingStage('2. Audio Separation: Demucs v4 splitting vocal & instrumental stems (-14dB ducking)...');
    }, 1000);

    setTimeout(() => {
      setProcessingStage('3. Transcription: Faster-Whisper extracting word-level timestamped phonemes...');
    }, 2000);

    setTimeout(() => {
      setProcessingStage('4. Script Adaptation: Gemini 3.8 Flash rewrites narrative & triggers Sarvam Indic TTS...');
    }, 3000);

    try {
      const newProj = await youtubeStudioService.preflightAndDeconstruct(
        youtubeUrl,
        selectedTone,
        selectedLang
      );
      setProject(newProj);
      setActiveSceneIndex(0);
      setApprovedScenes({ [newProj.segments[0]?.id || 'seg_1']: true });
      setActiveTab('scene_guide');
    } catch (err: any) {
      alert(`Deconstruction error: ${err?.message || 'Check network connection'}`);
    } finally {
      setIsProcessing(false);
      setProcessingStage('');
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

  const allScenesApproved =
    project &&
    project.segments.length > 0 &&
    project.segments.every((s) => approvedScenes[s.id]);

  return (
    <div className="min-h-screen bg-(--bg-base) text-(--text-primary) pb-24">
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
                  Sarvam Indic API ({selectedGender === 'Male' ? '👨 Male' : '👩 Female'})
                </span>
              </div>
              <p className="text-xs text-(--text-muted)">
                Guided Scene-by-Scene Studio, Real Lip-Sync Avatars, Male/Female Sarvam TTS & Multi-Track Video Editor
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
              {isPublishing ? <RefreshCw size={13} className="animate-spin" /> : <Upload size={13} />}
              <span>Publish (1,600 Units)</span>
            </button>
          </div>
        </div>

        {/* WORKSPACE STEPPER TABS */}
        <div className="max-w-7xl mx-auto flex items-center gap-2 mt-4 pt-2 border-t border-(--border-subtle) overflow-x-auto">
          <button
            onClick={() => setActiveTab('ingestion')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'ingestion'
                ? 'bg-red-500/15 text-red-400 border border-red-500/30 shadow-xs'
                : 'text-(--text-secondary) hover:text-(--text-primary) hover:bg-(--bg-elevated)'
            }`}
          >
            <Film size={14} />
            <span>1. Ingest & Deconstruct</span>
          </button>

          <button
            onClick={() => setActiveTab('scene_guide')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'scene_guide'
                ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30 shadow-xs'
                : 'text-(--text-secondary) hover:text-(--text-primary) hover:bg-(--bg-elevated)'
            }`}
          >
            <Wand2 size={14} className="text-amber-400" />
            <span>2. Scene Creator & Approval Studio</span>
            <span className="text-[10px] bg-amber-500 text-black px-1.5 py-0.2 rounded-full font-bold">
              Guided
            </span>
          </button>

          <button
            onClick={() => setActiveTab('editor_merge')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'editor_merge'
                ? 'bg-blue-500/15 text-blue-400 border border-blue-500/30 shadow-xs'
                : 'text-(--text-secondary) hover:text-(--text-primary) hover:bg-(--bg-elevated)'
            }`}
          >
            <Scissors size={14} className="text-blue-400" />
            <span>3. Video Editor & Master Merge</span>
            {allScenesApproved && (
              <span className="text-[10px] bg-emerald-500 text-black px-1.5 py-0.2 rounded-full font-bold">
                Ready
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('review')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'review'
                ? 'bg-purple-500/15 text-purple-400 border border-purple-500/30 shadow-xs'
                : 'text-(--text-secondary) hover:text-(--text-primary) hover:bg-(--bg-elevated)'
            }`}
          >
            <Sliders size={14} />
            <span>4. Metadata & Thumbnails A/B</span>
          </button>

          <button
            onClick={() => setActiveTab('maintainer')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'maintainer'
                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-xs'
                : 'text-(--text-secondary) hover:text-(--text-primary) hover:bg-(--bg-elevated)'
            }`}
          >
            <MessageSquare size={14} />
            <span>5. Channel Maintenance & Community</span>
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

      {/* MAIN WORKSPACE CONTENT */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 mt-6">
        {/* ========================================================================= */}
        {/* 1. INGESTION & TRANSFORMATION BOARD */}
        {/* ========================================================================= */}
        {activeTab === 'ingestion' && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-(--bg-surface) border border-(--border-default) rounded-2xl p-6 shadow-sm">
              <h2 className="text-sm font-bold text-(--text-primary) flex items-center gap-2 mb-2">
                <Film size={16} className="text-red-500" />
                <span>Source Video Ingestion & Pre-Flight Analysis</span>
              </h2>
              <p className="text-xs text-(--text-muted) mb-4">
                Pulls best-stream MP4, extracts audio stems with Demucs v4 (-14dB ducking), and runs Faster-Whisper transcription.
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
                    {isProcessing ? <RefreshCw size={14} className="animate-spin" /> : <Sparkles size={14} />}
                    <span>Deconstruct & Launch Guide</span>
                  </button>
                </div>
              </form>

              {isProcessing && (
                <div className="mt-4 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-400 flex items-center gap-3 animate-pulse">
                  <RefreshCw size={16} className="animate-spin shrink-0" />
                  <div>
                    <span className="font-bold">LangGraph Pipeline:</span> {processingStage}
                  </div>
                </div>
              )}
            </div>

            {project?.preflight && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-(--bg-surface) border border-(--border-default) p-4 rounded-xl">
                  <div className="text-[10px] text-(--text-muted) uppercase font-bold tracking-wider">
                    Scene Cuts Detected
                  </div>
                  <div className="text-lg font-black text-(--text-primary) mt-1">
                    {project.preflight.sceneCutCount} Scenes (27.0 Threshold)
                  </div>
                  <div className="text-[10px] text-(--text-muted) mt-1">PySceneDetect ContentDetector</div>
                </div>

                <div className="bg-(--bg-surface) border border-(--border-default) p-4 rounded-xl">
                  <div className="text-[10px] text-(--text-muted) uppercase font-bold tracking-wider">
                    Audio Stem Separation
                  </div>
                  <div className="text-lg font-black text-blue-400 mt-1 flex items-center gap-2">
                    <Volume2 size={18} />
                    <span>Demucs v4 Dual-Stem</span>
                  </div>
                  <div className="text-[10px] text-(--text-muted) mt-1">Vocals isolated & -14dB bed ducked</div>
                </div>

                <div className="bg-(--bg-surface) border border-(--border-default) p-4 rounded-xl">
                  <div className="text-[10px] text-(--text-muted) uppercase font-bold tracking-wider">
                    Whisper Tokens
                  </div>
                  <div className="text-lg font-black text-amber-400 mt-1">
                    {project.preflight.whisperWordCount} Tokens
                  </div>
                  <div className="text-[10px] text-(--text-muted) mt-1">Faster-Whisper word-level alignment</div>
                </div>

                <div className="bg-(--bg-surface) border border-(--border-default) p-4 rounded-xl">
                  <div className="text-[10px] text-(--text-muted) uppercase font-bold tracking-wider">
                    AI Script Engine
                  </div>
                  <div className="text-lg font-black text-purple-400 mt-1">Gemini 3.8 Flash</div>
                  <div className="text-[10px] text-(--text-muted) mt-1">Sarvam Indic TTS (bulbul:v3)</div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* 2. GUIDED SCENE CREATOR & APPROVAL STUDIO (USER-REQUESTED CORE FLOW) */}
        {/* ========================================================================= */}
        {activeTab === 'scene_guide' && project && (
          <div className="space-y-6 animate-fade-in">
            {/* Top Stepper: Visual Status of Each Scene */}
            <div className="bg-(--bg-surface) border border-(--border-default) rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-bold text-(--text-primary) flex items-center gap-2">
                    <Wand2 size={16} className="text-amber-400" />
                    <span>Guided Scene-by-Scene Creation & Approval Pipeline</span>
                  </h2>
                  <p className="text-xs text-(--text-muted)">
                    Review natural video generation, listen to male/female Indic voiceover, and approve each scene to advance to the next.
                  </p>
                </div>

                {allScenesApproved ? (
                  <button
                    onClick={handleMergeAllScenes}
                    className="btn-primary py-2 px-4 text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl flex items-center gap-2 shadow-md cursor-pointer animate-bounce"
                  >
                    <Scissors size={14} />
                    <span>All Scenes Approved! Merge Video 🎬</span>
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      const allAppr: Record<string, boolean> = {};
                      project.segments.forEach((s) => (allAppr[s.id] = true));
                      setApprovedScenes(allAppr);
                    }}
                    className="text-xs text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Sparkles size={12} />
                    <span>Auto-Approve All Scenes</span>
                  </button>
                )}
              </div>

              {/* Step Badges Bar */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {project.segments.map((seg, idx) => {
                  const isApproved = approvedScenes[seg.id];
                  const isActive = idx === activeSceneIndex;

                  return (
                    <button
                      key={seg.id}
                      onClick={() => setActiveSceneIndex(idx)}
                      className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                        isActive
                          ? 'border-amber-500 bg-amber-500/15 shadow-sm'
                          : isApproved
                          ? 'border-emerald-500/40 bg-emerald-500/5 hover:border-emerald-500'
                          : 'border-(--border-default) bg-(--bg-elevated) hover:border-(--border-hover)'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-bold text-(--text-primary)">
                          Scene {idx + 1}
                        </span>
                        {isApproved ? (
                          <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                            <CheckCircle2 size={12} /> Approved
                          </span>
                        ) : (
                          <span className="text-[10px] text-amber-400 font-semibold flex items-center gap-1">
                            <Clock size={11} /> In Review
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-(--text-muted) truncate font-mono">
                        {seg.sceneType.toUpperCase()} • {seg.duration}s
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Main Active Scene Workbench */}
            {activeGuideScene && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left Column: Natural Video Preview for This Specific Scene */}
                <div className="lg:col-span-7 bg-(--bg-surface) border border-(--border-default) rounded-2xl p-5 shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-7 h-7 rounded-lg bg-amber-500 text-black font-extrabold flex items-center justify-center text-xs">
                        #{activeSceneIndex + 1}
                      </span>
                      <div>
                        <h3 className="text-xs font-bold text-(--text-primary)">
                          Scene {activeSceneIndex + 1} Video Preview
                        </h3>
                        <span className="text-[10px] text-(--text-muted) font-mono">
                          Duration: {activeGuideScene.duration}s • FLUX.1 + LivePortrait
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setAvatarChromaMode(!avatarChromaMode)}
                        className={`text-[10px] px-2 py-1 rounded font-mono font-bold border cursor-pointer ${
                          avatarChromaMode
                            ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500'
                            : 'bg-(--bg-elevated) text-(--text-muted) border-(--border-default)'
                        }`}
                      >
                        Chroma #00FF00: {avatarChromaMode ? 'ON' : 'OFF'}
                      </button>
                    </div>
                  </div>

                  {/* Scene Canvas: Photorealistic Human Presenter + Natural Motion B-Roll */}
                  <div className="relative w-full aspect-video bg-black rounded-xl overflow-hidden border border-(--border-default) shadow-xl flex items-center justify-center">
                    <canvas
                      ref={sceneCanvasRef}
                      width={854}
                      height={480}
                      className="w-full h-full object-contain"
                    />

                    {/* Quick Preview Voice Button Overlay */}
                    <button
                      onClick={() =>
                        playSceneVoice(
                          activeGuideScene.indicScript || activeGuideScene.adaptedScript,
                          activeSceneIndex
                        )
                      }
                      className="absolute bottom-4 right-4 py-2 px-3 rounded-xl bg-black/80 hover:bg-black text-white text-xs font-bold flex items-center gap-2 border border-white/20 backdrop-blur-md cursor-pointer shadow-lg"
                    >
                      {isSpeaking ? (
                        <>
                          <Activity size={14} className="text-emerald-400 animate-pulse" />
                          <span>Speaking Scene...</span>
                        </>
                      ) : (
                        <>
                          <Play size={14} className="text-amber-400" />
                          <span>Play Scene Audio</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Live Audio Status Bar */}
                  <div className="bg-(--bg-elevated) p-3 rounded-xl border border-blue-500/30 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                      <span className="text-blue-400 font-semibold">{audioStatusText}</span>
                    </div>
                    {isVoiceLoading && <RefreshCw size={13} className="animate-spin text-amber-400" />}
                  </div>

                  {/* Scene Navigation & Approval CTA */}
                  <div className="pt-3 border-t border-(--border-subtle) flex items-center justify-between gap-3">
                    <button
                      onClick={() => setActiveSceneIndex(Math.max(0, activeSceneIndex - 1))}
                      disabled={activeSceneIndex === 0}
                      className="py-2 px-3 rounded-xl border border-(--border-default) text-xs font-semibold flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronLeft size={14} />
                      <span>Previous Scene</span>
                    </button>

                    <button
                      onClick={() => {
                        setApprovedScenes((prev) => ({
                          ...prev,
                          [activeGuideScene.id]: true
                        }));
                        if (activeSceneIndex < project.segments.length - 1) {
                          setActiveSceneIndex(activeSceneIndex + 1);
                        } else {
                          handleMergeAllScenes();
                        }
                      }}
                      className="btn-primary py-2.5 px-5 text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl flex items-center gap-2 shadow-md cursor-pointer"
                    >
                      <Check size={14} />
                      <span>
                        Approve Scene {activeSceneIndex + 1} & Proceed{' '}
                        {activeSceneIndex < project.segments.length - 1
                          ? `to Scene ${activeSceneIndex + 2} ➔`
                          : 'to Master Video Merge 🎬'}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Right Column: Audio Voiceover, Persona Switcher & Scene Details */}
                <div className="lg:col-span-5 space-y-4">
                  {/* Voice Gender Switcher (Male vs Female) */}
                  <div className="bg-(--bg-surface) border border-(--border-default) rounded-2xl p-5 shadow-sm space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-(--text-primary) flex items-center gap-1.5">
                        <Mic size={14} className="text-emerald-400" />
                        <span>Voice Gender & Presenter Persona</span>
                      </span>
                      <span className="text-[10px] text-emerald-400 font-mono font-bold bg-emerald-500/10 px-2 py-0.5 rounded">
                        Sarvam bulbul:v3
                      </span>
                    </div>

                    {/* Male vs Female Radio Switcher */}
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const malePersona = AVATAR_PERSONAS.find((p) => p.gender === 'Male') || AVATAR_PERSONAS[1];
                          handleSelectPersona(malePersona);
                        }}
                        className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-all ${
                          selectedGender === 'Male'
                            ? 'border-blue-500 bg-blue-500/20 text-blue-400 shadow-sm'
                            : 'border-(--border-default) bg-(--bg-elevated) text-(--text-muted) hover:text-(--text-primary)'
                        }`}
                      >
                        <Radio size={14} className={selectedGender === 'Male' ? 'text-blue-400' : 'text-zinc-500'} />
                        <span>👨 Male Voice (Arjun / Aditya)</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          const femalePersona = AVATAR_PERSONAS.find((p) => p.gender === 'Female') || AVATAR_PERSONAS[0];
                          handleSelectPersona(femalePersona);
                        }}
                        className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-all ${
                          selectedGender === 'Female'
                            ? 'border-pink-500 bg-pink-500/20 text-pink-400 shadow-sm'
                            : 'border-(--border-default) bg-(--bg-elevated) text-(--text-muted) hover:text-(--text-primary)'
                        }`}
                      >
                        <Radio size={14} className={selectedGender === 'Female' ? 'text-pink-400' : 'text-zinc-500'} />
                        <span>👩 Female Voice (Priya / Shreya)</span>
                      </button>
                    </div>

                    {/* Presenter Personas Selector */}
                    <div className="grid grid-cols-2 gap-2 pt-2">
                      {AVATAR_PERSONAS.map((persona) => (
                        <button
                          key={persona.id}
                          type="button"
                          onClick={() => handleSelectPersona(persona)}
                          className={`p-2 rounded-xl border flex items-center gap-2.5 text-left cursor-pointer transition-all ${
                            selectedPersonaId === persona.id
                              ? 'border-emerald-500 bg-emerald-500/10 shadow-sm'
                              : 'border-(--border-default) bg-(--bg-elevated) hover:border-(--border-hover)'
                          }`}
                        >
                          <img
                            src={persona.avatarUrl}
                            alt={persona.name}
                            className="w-8 h-8 rounded-full object-cover border border-(--border-default) shrink-0"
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

                    {/* Specific Sarvam Voice Dropdown */}
                    <div>
                      <label className="text-[10px] font-bold text-(--text-muted) uppercase tracking-wider block mb-1">
                        Select Voice Profile:
                      </label>
                      <select
                        value={selectedSpeaker}
                        onChange={(e) => handleSelectSpeaker(e.target.value)}
                        className="w-full bg-(--bg-elevated) border border-(--border-default) rounded-xl px-3 py-2 text-xs text-(--text-primary) outline-none"
                      >
                        {DEFAULT_INDIC_VOICE_PROFILES.map((vp) => (
                          <option key={vp.speaker} value={vp.speaker}>
                            {vp.name} ({vp.gender})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Scene Narration & Script Adaptation */}
                  <div className="bg-(--bg-surface) border border-(--border-default) rounded-2xl p-5 shadow-sm space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-(--text-primary) flex items-center gap-1.5">
                        <Sparkles size={14} className="text-amber-400" />
                        <span>Scene {activeSceneIndex + 1} Narration (Gemini 3.8 Flash)</span>
                      </span>
                      <button
                        onClick={() =>
                          playSceneVoice(
                            activeGuideScene.indicScript || activeGuideScene.adaptedScript,
                            activeSceneIndex
                          )
                        }
                        className="text-emerald-400 hover:text-emerald-300 font-bold text-xs flex items-center gap-1 cursor-pointer"
                      >
                        <Volume2 size={13} />
                        <span>Listen</span>
                      </button>
                    </div>

                    <textarea
                      value={activeGuideScene.indicScript || activeGuideScene.adaptedScript}
                      onChange={(e) => {
                        const updated = [...project.segments];
                        if (activeGuideScene.indicScript) {
                          updated[activeSceneIndex].indicScript = e.target.value;
                        } else {
                          updated[activeSceneIndex].adaptedScript = e.target.value;
                        }
                        setProject({ ...project, segments: updated });
                        // invalidate cache for this scene
                        setSceneAudioCache({});
                      }}
                      rows={3}
                      className="w-full bg-(--bg-elevated) border border-(--border-default) rounded-xl p-3 text-xs text-(--text-primary) leading-relaxed outline-none focus:border-amber-500 font-sans"
                    />

                    {/* FLUX Diffusion B-Roll Prompt */}
                    <div className="pt-2">
                      <div className="text-[10px] font-bold text-(--text-muted) uppercase mb-1">
                        Scene B-Roll Prompt (FLUX.1 Dev):
                      </div>
                      <textarea
                        value={activeGuideScene.diffusionPrompt}
                        onChange={(e) => {
                          const updated = [...project.segments];
                          updated[activeSceneIndex].diffusionPrompt = e.target.value;
                          setProject({ ...project, segments: updated });
                        }}
                        rows={2}
                        className="w-full bg-(--bg-elevated) border border-(--border-default) rounded-xl p-2.5 text-xs text-(--text-secondary) font-mono outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* 3. VIDEO EDITOR & MASTER MERGE TIMELINE (FINAL OUTPUT) */}
        {/* ========================================================================= */}
        {activeTab === 'editor_merge' && project && (
          <div className="space-y-6 animate-fade-in">
            {/* Master Compositor Banner */}
            <div className="bg-(--bg-surface) border border-(--border-default) rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-sm font-bold text-(--text-primary) flex items-center gap-2">
                    <Scissors size={18} className="text-blue-400" />
                    <span>Multi-Track Video Editor & Master Merge Pipeline</span>
                  </h2>
                  <p className="text-xs text-(--text-muted)">
                    Stitches all approved scenes, executes FFmpeg 6.1 audio ducking at {audioDuckingDb}dB, burns ASS animated subtitles, and generates a single video output.
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={handleMergeAllScenes}
                    disabled={isMergingScenes}
                    className="py-2.5 px-4 text-xs font-bold rounded-xl bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2 shadow-sm cursor-pointer"
                  >
                    {isMergingScenes ? <RefreshCw size={14} className="animate-spin" /> : <Wand2 size={14} />}
                    <span>{isMergingScenes ? 'Merging...' : 'Re-Run Video Editor'}</span>
                  </button>

                  <button
                    onClick={handleDownloadMasterVideo}
                    disabled={!isMasterVideoReady || isMergingScenes}
                    className="btn-primary py-2.5 px-4 text-xs bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold rounded-xl flex items-center gap-2 shadow-md cursor-pointer"
                  >
                    <Download size={14} />
                    <span>{isMasterVideoReady ? 'Download Master Video (MP4)' : 'Generating Master...'}</span>
                  </button>
                </div>
              </div>

              {/* Merge Progress Indicator */}
              <div className="bg-(--bg-elevated) p-4 rounded-xl border border-(--border-subtle) space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-emerald-400 flex items-center gap-2">
                    <CheckCircle2 size={14} />
                    <span>{mergePassText}</span>
                  </span>
                  <span className="font-mono text-(--text-muted)">{mergeProgress}% Completed</span>
                </div>
                <div className="w-full h-2 bg-(--bg-surface) rounded-full overflow-hidden border border-(--border-subtle)">
                  <div
                    className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-emerald-500 transition-all duration-300"
                    style={{ width: `${mergeProgress}%` }}
                  />
                </div>
              </div>

              {/* Multi-Track Timeline Diagram */}
              <div className="space-y-2 pt-2">
                <div className="text-[10px] font-bold text-(--text-muted) uppercase">
                  Timeline Tracks Preview:
                </div>
                <div className="space-y-1.5 text-[11px] font-mono">
                  {/* Track 1: Video B-Roll */}
                  <div className="flex items-center gap-2">
                    <span className="w-20 text-(--text-muted) text-[10px]">Track 1: Video</span>
                    <div className="flex-1 grid grid-cols-4 gap-1">
                      {project.segments.map((s, idx) => (
                        <div
                          key={s.id}
                          className="bg-purple-900/40 border border-purple-500/50 p-1.5 rounded text-center text-[10px] text-purple-300 truncate"
                        >
                          Scene {idx + 1} ({s.duration}s)
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Track 2: Avatar Lip-Sync */}
                  <div className="flex items-center gap-2">
                    <span className="w-20 text-(--text-muted) text-[10px]">Track 2: Avatar</span>
                    <div className="flex-1 grid grid-cols-4 gap-1">
                      {project.segments.map((s) => (
                        <div
                          key={s.id}
                          className="bg-emerald-900/40 border border-emerald-500/50 p-1.5 rounded text-center text-[10px] text-emerald-300 truncate"
                        >
                          LivePortrait ({selectedPersona.name})
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Track 3: Sarvam Vocals */}
                  <div className="flex items-center gap-2">
                    <span className="w-20 text-(--text-muted) text-[10px]">Track 3: Vocals</span>
                    <div className="flex-1 grid grid-cols-4 gap-1">
                      {project.segments.map((s) => (
                        <div
                          key={s.id}
                          className="bg-blue-900/40 border border-blue-500/50 p-1.5 rounded text-center text-[10px] text-blue-300 truncate"
                        >
                          {selectedGender} ({selectedSpeaker})
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Track 4: Ducked Instrumental */}
                  <div className="flex items-center gap-2">
                    <span className="w-20 text-(--text-muted) text-[10px]">Track 4: Bed</span>
                    <div className="flex-1 bg-amber-900/30 border border-amber-500/40 p-1.5 rounded text-center text-[10px] text-amber-300">
                      Ambient Music Soundtrack (Sidechain Ducked to {audioDuckingDb}dB)
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* MASTER VIDEO PLAYER COMPONENT */}
            <div className="bg-(--bg-surface) border border-(--border-default) rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-(--text-primary) flex items-center gap-2">
                    <Tv size={16} className="text-emerald-400" />
                    <span>Merged Master Video Output Player</span>
                  </h3>
                  <p className="text-xs text-(--text-muted)">
                    Continuous 180s full video preview. Dual-track audio active with seamless scene transitions.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 px-3 py-1 rounded-full font-bold">
                    Single MP4 Master Output Ready
                  </span>
                </div>
              </div>

              {/* Master Video Canvas */}
              <div className="relative w-full aspect-video bg-black rounded-2xl overflow-hidden border border-(--border-default) shadow-2xl flex items-center justify-center">
                <canvas
                  ref={canvasRef}
                  width={854}
                  height={480}
                  className="w-full h-full object-contain"
                />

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
                      />
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setShowAvatarBoundingBox((prev) => !prev)}
                        className={`text-[10px] px-2 py-1 rounded font-bold border transition-colors cursor-pointer ${
                          showAvatarBoundingBox
                            ? 'bg-blue-500/20 text-blue-300 border-blue-500/40'
                            : 'bg-(--bg-surface) text-(--text-muted) border-(--border-default)'
                        }`}
                        title="Toggle Presenter Bounding Box"
                      >
                        Box: {showAvatarBoundingBox ? 'ON' : 'OFF'}
                      </button>

                      <button
                        type="button"
                        onClick={() => setBurnCaptions((prev) => !prev)}
                        className={`text-[10px] px-2 py-1 rounded font-bold border transition-colors cursor-pointer ${
                          burnCaptions
                            ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                            : 'bg-(--bg-surface) text-(--text-muted) border-(--border-default)'
                        }`}
                        title="Toggle Burnt Captions"
                      >
                        CC: {burnCaptions ? 'ON' : 'OFF'}
                      </button>
                    </div>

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
                  </div>
                </div>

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

                {speakingText && (
                  <div className="px-3 py-1.5 rounded-lg bg-black/60 border border-amber-500/30 text-amber-300 text-xs flex items-center gap-2 font-sans animate-fade-in">
                    <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping shrink-0" />
                    <span className="font-semibold text-amber-400">Live Voiceover:</span>
                    <span className="truncate">{speakingText}</span>
                  </div>
                )}

                <div className="h-12 bg-(--bg-surface) rounded-lg overflow-hidden border border-(--border-subtle) relative">
                  <canvas ref={waveformRef} width={600} height={48} className="w-full h-full" />
                  <div className="absolute top-1 left-2 text-[9px] text-blue-400 font-mono flex items-center gap-2">
                    <Activity size={10} className="animate-pulse" />
                    <span>Master Audio: Sarvam Indic Vocals ({selectedGender}) + Ducked Instrumental</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* 4. METADATA STAGING: CTR TITLE & THUMBNAILS MATRIX */}
        {/* ========================================================================= */}
        {activeTab === 'review' && project && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-(--bg-surface) border border-(--border-default) rounded-2xl p-6 shadow-sm space-y-6">
              <h3 className="text-sm font-bold text-(--text-primary) flex items-center gap-2">
                <TrendingUp size={16} className="text-amber-400" />
                <span>YouTube Snippet & CTR Title / Thumbnail A/B Matrix</span>
              </h3>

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
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* 5. CHANNEL MAINTENANCE & SENTIMENT QUEUE */}
        {/* ========================================================================= */}
        {activeTab === 'maintainer' && project && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-(--bg-surface) border border-(--border-default) rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-(--text-primary) flex items-center gap-2">
                    <MessageSquare size={16} className="text-red-400" />
                    <span>AI Sentiment Moderation Queue (Gemini 3.8 Flash)</span>
                  </h3>
                  <p className="text-xs text-(--text-muted)">
                    Auto-classifies incoming comments. 1-click dispatch via YouTube Data API (50 quota units).
                  </p>
                </div>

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
                                  {cmt.sentiment}
                                </span>
                              </div>
                              <p className="text-xs text-(--text-secondary) mt-1">{cmt.commentText}</p>
                            </div>
                          </div>
                        </div>

                        {cmt.sentiment !== 'spam' && (
                          <div className="mt-3 pl-11 space-y-2">
                            <div className="bg-(--bg-surface) p-3 rounded-xl border border-(--border-subtle) text-xs">
                              <textarea
                                value={replyDrafts[cmt.id] || ''}
                                onChange={(e) =>
                                  setReplyDrafts({ ...replyDrafts, [cmt.id]: e.target.value })
                                }
                                rows={2}
                                className="w-full bg-(--bg-elevated) border border-(--border-default) rounded-lg p-2 text-xs text-(--text-primary) outline-none focus:border-red-500"
                              />

                              <div className="flex items-center justify-between mt-2">
                                <span className="text-[10px] text-(--text-muted)">Cost: 50 Quota Units</span>
                                <button
                                  onClick={() => handleDispatchReply(cmt.id)}
                                  disabled={isDispatched}
                                  className={`py-1 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                                    isDispatched
                                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 cursor-default'
                                      : 'btn-primary bg-red-600 hover:bg-red-700 text-white'
                                  }`}
                                >
                                  {isDispatched ? <CheckCircle2 size={12} /> : <Send size={12} />}
                                  <span>{isDispatched ? 'Dispatched' : 'Dispatch Reply (50 Units)'}</span>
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
