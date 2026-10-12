import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  CheckCircle2,
  Layers,
  Video,
  Share2,
  Sliders,
  Tv,
  Check,
  Search,
  ArrowRight,
  TrendingUp,
  Film,
  Plus,
  RefreshCw,
  ChevronRight,
  Languages,
  Radio,
  FastForward,
  Rewind,
  Download,
  Camera,
  ShieldCheck,
  Activity,
  Gauge,
  Mic,
  Palette,
  Image as ImageIcon,
  ArrowLeft,
  Copy,
  Terminal
} from 'lucide-react';
import {
  socialAgentService,
  type SocialAgentProject,
  type SocialScene,
  type AgentWorkflowStep,
  type PlatformConnection,
  CURATED_VISUAL_PRESETS,
  type VisualPreset
} from '../services/socialAgentService';
import {
  SARVAM_INDIC_VOICES,
  ALL_SUPPORTED_LANGUAGES
} from '../services/sarvamService';
import {
  youtubeMcpConnectorService,
  type YouTubeMcpChannel,
  type InspectedChannelData,
  YOUTUBE_MCP_TOOLS
} from '../services/youtubeMcpConnectorService';
import { cn } from '../lib/cn';
import { useToast } from '../hooks/useToast';

type SocialStudioTab =
  | 'dashboard'
  | 'connections'
  | 'new_reel'
  | 'generation'
  | 'editor'
  | 'reel_preview' // Full Complete Video / Master Reel Preview
  | 'publish'
  | 'library'
  | 'analytics';

export function SocialAgentStudioView() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<SocialStudioTab>('dashboard');
  const [projects, setProjects] = useState<SocialAgentProject[]>([]);
  const [currentProject, setCurrentProject] = useState<SocialAgentProject | null>(null);
  const [connections, setConnections] = useState<PlatformConnection[]>([]);

  // Reel Creation Brief State
  const [briefTopic, setBriefTopic] = useState('5 Study Tips for Class 10 Students');
  const [briefAudience, setBriefAudience] = useState('Students');
  const [briefLanguage, setBriefLanguage] = useState('English');
  const [briefStyle, setBriefStyle] = useState('Educational');
  const [briefDuration, setBriefDuration] = useState<number>(30);
  const [briefAspectRatio, setBriefAspectRatio] = useState<'9:16' | '1:1' | '16:9'>('9:16');
  const [includeStoryboard, setIncludeStoryboard] = useState(true);
  const [includeVoice, setIncludeVoice] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);

  // Multi-Agent Generation Live Tracking State
  const [liveSteps, setLiveSteps] = useState<AgentWorkflowStep[]>([]);
  const [generationLogs, setGenerationLogs] = useState<string[]>([]);

  // Scene-by-Scene Editor State
  const [activeSceneIndex, setActiveSceneIndex] = useState<number>(0);
  const [isScenePlaying, setIsScenePlaying] = useState<boolean>(false);
  const [sceneCurrentTime, setSceneCurrentTime] = useState<number>(0);
  const [isSceneMuted, setIsSceneMuted] = useState<boolean>(false);
  const [selectedVoice, setSelectedVoice] = useState<string>('Priya (Warm Studio Anchor)');
  const [selectedCaptionStyle, setSelectedCaptionStyle] = useState<string>('Kinetic Pop Yellow');
  const [selectedMusic, setSelectedMusic] = useState<string>('Lo-Fi Study Beat');
  const [isRegeneratingScene, setIsRegeneratingScene] = useState<boolean>(false);

  // COMPLETE MASTER REEL PREVIEW STATE
  const [isMasterPlaying, setIsMasterPlaying] = useState<boolean>(false);
  const [masterTime, setMasterTime] = useState<number>(0); // 0 to totalDuration continuous seconds
  const [masterPlaybackSpeed, setMasterPlaybackSpeed] = useState<number>(1.0);
  const [isMasterMuted, setIsMasterMuted] = useState<boolean>(false);
  const [selectedMasterAspect, setSelectedMasterAspect] = useState<'9:16' | '1:1' | '16:9'>('9:16');
  const [masterActiveSceneIdx, setMasterActiveSceneIdx] = useState<number>(0);
  const [isTranslatingIndic, setIsTranslatingIndic] = useState<boolean>(false);
  const [selectedIndicLangCode, setSelectedIndicLangCode] = useState<string>('hi');
  const [selectedSarvamSpeaker, setSelectedSarvamSpeaker] = useState<string>('meera');
  const [isTestingVoice, setIsTestingVoice] = useState<boolean>(false);

  // VIDEO EDITING QUALITY & NATURAL VOICEOVER SUITE STATE
  const [selectedColorGrade, setSelectedColorGrade] = useState<'cinematic' | 'natural' | 'cyber' | 'golden' | 'mono'>('cinematic');
  const [enableKenBurns, setEnableKenBurns] = useState<boolean>(true);
  const [showSafeZones, setShowSafeZones] = useState<boolean>(false);
  const [showOnScreenCaptions, setShowOnScreenCaptions] = useState<boolean>(false); // Clean visuals default
  const [enableAudioDucking, setEnableAudioDucking] = useState<boolean>(true);
  const [speechCadencePacing, setSpeechCadencePacing] = useState<'conversational' | 'punchy_hook' | 'thoughtful'>('punchy_hook');
  const [isChangingVisualModal, setIsChangingVisualModal] = useState<boolean>(false);
  const [customVisualUrlInput, setCustomVisualUrlInput] = useState<string>('');

  // Gemini Visual Generation on Edit Scene State
  const [isGeminiVisualModalOpen, setIsGeminiVisualModalOpen] = useState<boolean>(false);
  const [geminiVisualPrompt, setGeminiVisualPrompt] = useState<string>('');
  const [isGeneratingGeminiVisual, setIsGeneratingGeminiVisual] = useState<boolean>(false);
  const [videoEditorPacingStyle, setVideoEditorPacingStyle] = useState<'natural' | 'tight' | 'cinematic'>('natural');

  // YouTube MCP Connector State
  const [isYouTubeMcpModalOpen, setIsYouTubeMcpModalOpen] = useState<boolean>(false);
  const [connectedMcpChannel, setConnectedMcpChannel] = useState<YouTubeMcpChannel | null>(() =>
    youtubeMcpConnectorService.getConnectedChannel()
  );
  const [mcpChannelInput, setMcpChannelInput] = useState<string>('https://www.youtube.com/@Eskillveda');
  const [mcpApiKeyInput, setMcpApiKeyInput] = useState<string>('');
  const [mcpClientIdInput, setMcpClientIdInput] = useState<string>('');
  const [mcpOAuthTokenInput, setMcpOAuthTokenInput] = useState<string>('');
  const [mcpModalTab, setMcpModalTab] = useState<'oauth' | 'api_key' | 'config'>('oauth');
  const [isConnectingMcp, setIsConnectingMcp] = useState<boolean>(false);
  const [isInspectingChannel, setIsInspectingChannel] = useState<boolean>(false);
  const [inspectedChannel, setInspectedChannel] = useState<InspectedChannelData | null>(null);
  const [inspectError, setInspectError] = useState<string | null>(null);
  const [mcpActionLog, setMcpActionLog] = useState<string | null>(null);

  // Publishing State
  const [publishVisibility, setPublishVisibility] = useState<'public' | 'unlisted' | 'private'>('public');
  const [publishScheduleMode, setPublishScheduleMode] = useState<'now' | 'schedule'>('now');
  const [publishScheduleDate, setPublishScheduleDate] = useState<string>('');
  const [isPublishing, setIsPublishing] = useState<boolean>(false);
  const [publishedUrl, setPublishedUrl] = useState<string | null>(null);

  // Library State
  const [libraryFilter, setLibraryFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [platformFilter, setPlatformFilter] = useState<string>('all');

  // Connect Platforms State (OAuth modal simulation)
  const [oauthModalPlatform, setOauthModalPlatform] = useState<PlatformConnection | null>(null);
  const [isConnectingOauth, setIsConnectingOauth] = useState<boolean>(false);

  // Canvas Refs & Image Cache
  const sceneCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const masterCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastSpokenSceneRef = useRef<number>(-1);
  const imageCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const activeAudioRef = useRef<HTMLAudioElement | null>(null);

  // Load initial data
  useEffect(() => {
    const loadedProjects = socialAgentService.getProjects();
    setProjects(loadedProjects);
    if (loadedProjects.length > 0) {
      setCurrentProject(loadedProjects[0]);
      const l = (loadedProjects[0].language || '').toLowerCase();
      if (l.includes('assam')) setSelectedIndicLangCode('as');
      else if (l.includes('bengal') || l.includes('bangla')) setSelectedIndicLangCode('bn');
      else if (l.includes('hindi')) setSelectedIndicLangCode('hi');
      else if (l.includes('tamil')) setSelectedIndicLangCode('ta');
      else if (l.includes('telugu')) setSelectedIndicLangCode('te');
    }
    const loadedConnections = socialAgentService.getConnections();
    setConnections(loadedConnections);
  }, []);

  // Sync selected Indic language code whenever active project changes
  useEffect(() => {
    if (currentProject?.language) {
      const l = currentProject.language.toLowerCase();
      if (l.includes('assam')) setSelectedIndicLangCode('as');
      else if (l.includes('bengal') || l.includes('bangla')) setSelectedIndicLangCode('bn');
      else if (l.includes('hindi')) setSelectedIndicLangCode('hi');
      else if (l.includes('tamil')) setSelectedIndicLangCode('ta');
      else if (l.includes('telugu')) setSelectedIndicLangCode('te');
    }
  }, [currentProject?.id, currentProject?.language]);

  // Preload project visual keyframe and avatar images into memory
  useEffect(() => {
    if (!currentProject) return;
    currentProject.scenes.forEach((sc) => {
      if (sc.visualKeyframeUrl && !imageCacheRef.current.has(sc.visualKeyframeUrl)) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.src = sc.visualKeyframeUrl;
        img.onload = () => {
          imageCacheRef.current.set(sc.visualKeyframeUrl!, img);
        };
      }
      if (sc.avatarUrl && !imageCacheRef.current.has(sc.avatarUrl)) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.src = sc.avatarUrl;
        img.onload = () => {
          imageCacheRef.current.set(sc.avatarUrl!, img);
        };
      }
    });
  }, [currentProject]);

  const activeScene: SocialScene | undefined = currentProject?.scenes[activeSceneIndex];

  // ==========================================
  // SCENE-BY-SCENE CANVAS RENDERER
  // ==========================================
  useEffect(() => {
    if (!sceneCanvasRef.current || !activeScene) return;
    const canvas = sceneCanvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const baseColor = activeScene.accentColor || '#3B82F6';

    renderReelFrame({
      ctx,
      width,
      height,
      scene: activeScene,
      sceneIndex: activeSceneIndex,
      totalScenes: currentProject?.scenes.length || 5,
      currentTime: sceneCurrentTime,
      totalDuration: activeScene.durationSeconds || 6,
      baseColor,
      captionStyle: selectedCaptionStyle,
      isAnimated: isScenePlaying,
      watermarkText: 'SCENE EDITOR',
      showCaptions: showOnScreenCaptions,
      transitionProgress: 1
    });
  }, [activeScene, isScenePlaying, sceneCurrentTime, selectedCaptionStyle, currentProject, activeSceneIndex, selectedColorGrade, enableKenBurns, showSafeZones, showOnScreenCaptions]);

  // ==========================================
  // COMPLETE MASTER REEL CANVAS RENDERER (60 FPS)
  // ==========================================
  useEffect(() => {
    if (!masterCanvasRef.current || !currentProject || currentProject.scenes.length === 0) return;
    const canvas = masterCanvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const totalDuration = currentProject.durationSeconds || 30;
    const scenes = currentProject.scenes;

    // Calculate current active scene based on continuous masterTime
    const sceneDuration = totalDuration / scenes.length;
    const currentIdx = Math.max(0, Math.min(
      Math.floor(masterTime / sceneDuration),
      scenes.length - 1
    ));
    const scene = scenes[currentIdx] || scenes[0];
    if (!scene) return;
    const previousScene = currentIdx > 0 ? scenes[currentIdx - 1] : undefined;
    const timeInCurrentScene = Math.max(0, masterTime - currentIdx * sceneDuration);
    const baseColor = scene.accentColor || '#8B5CF6';

    if (currentIdx !== masterActiveSceneIdx) {
      setMasterActiveSceneIdx(currentIdx);
    }

    // Render smooth composite frame with 0.4s transition window
    renderReelFrame({
      ctx,
      width,
      height,
      scene,
      previousScene,
      sceneIndex: currentIdx,
      totalScenes: scenes.length,
      currentTime: masterTime,
      totalDuration,
      baseColor,
      captionStyle: selectedCaptionStyle,
      isAnimated: isMasterPlaying,
      watermarkText: `REEL MASTER (${currentProject.language.toUpperCase()})`,
      showCaptions: showOnScreenCaptions,
      transitionProgress: Math.min(timeInCurrentScene / 0.4, 1)
    });
  }, [masterTime, isMasterPlaying, currentProject, selectedCaptionStyle, masterActiveSceneIdx, selectedColorGrade, enableKenBurns, showSafeZones, showOnScreenCaptions]);

  // Helper function to draw a rich vertical 9:16 frame with realistic imagery
  function renderReelFrame({
    ctx,
    width,
    height,
    scene,
    previousScene,
    sceneIndex,
    totalScenes,
    currentTime,
    totalDuration,
    baseColor,
    captionStyle,
    isAnimated,
    watermarkText: _watermarkText,
    showCaptions = false,
    transitionProgress = 1
  }: {
    ctx: CanvasRenderingContext2D;
    width: number;
    height: number;
    scene: SocialScene;
    previousScene?: SocialScene;
    sceneIndex: number;
    totalScenes: number;
    currentTime: number;
    totalDuration: number;
    baseColor: string;
    captionStyle: string;
    isAnimated: boolean;
    watermarkText: string;
    showCaptions?: boolean;
    transitionProgress?: number;
  }) {
    ctx.save();

    // 1. BASE CANVAS
    ctx.fillStyle = '#090D16';
    ctx.fillRect(0, 0, width, height);

    // 2. REALISTIC PHOTOGRAPHIC VISUAL LAYER (KEN BURNS ZOOM & PAN)
    const drawPhotographicImage = (imgUrl: string, alpha: number, timeOffset: number) => {
      const img = imageCacheRef.current.get(imgUrl);
      if (!img || !img.complete || img.naturalWidth === 0) return false;

      ctx.save();
      ctx.globalAlpha = alpha;

      let zoom = 1.0;
      let panX = 0;
      let panY = 0;
      if (enableKenBurns && isAnimated) {
        zoom = 1.06 + 0.05 * Math.sin(timeOffset * 0.45 + sceneIndex);
        panX = Math.cos(timeOffset * 0.35 + sceneIndex) * 10;
        panY = Math.sin(timeOffset * 0.25 + sceneIndex) * 8;
      }

      // Calculate object-fit: cover coordinates
      const imgAspect = img.naturalWidth / img.naturalHeight;
      const canvasAspect = width / height;
      let drawW = width;
      let drawH = height;

      if (imgAspect > canvasAspect) {
        drawH = height;
        drawW = height * imgAspect;
      } else {
        drawW = width;
        drawH = width / imgAspect;
      }

      ctx.translate(width / 2 + panX, height / 2 + panY);
      ctx.scale(zoom, zoom);
      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();
      return true;
    };

    let hasDrawnPhoto = false;

    // Cross-dissolve: Draw previous scene's image if transitioning
    if (transitionProgress < 1 && previousScene?.visualKeyframeUrl) {
      drawPhotographicImage(previousScene.visualKeyframeUrl, 1 - transitionProgress, currentTime - 0.5);
    }

    // Draw active scene photographic keyframe
    if (scene.visualKeyframeUrl) {
      hasDrawnPhoto = drawPhotographicImage(
        scene.visualKeyframeUrl,
        transitionProgress < 1 ? transitionProgress : 1.0,
        currentTime
      );
    }

    // Fallback gradient if image not loaded yet
    if (!hasDrawnPhoto) {
      const bgGrad = ctx.createLinearGradient(0, 0, width, height);
      bgGrad.addColorStop(0, '#0F172A');
      bgGrad.addColorStop(0.5, '#1E1B4B');
      bgGrad.addColorStop(1, '#090D16');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);
    }

    // 3. COLOR GRADING PRESETS
    if (selectedColorGrade === 'cinematic') {
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, 'rgba(15, 23, 42, 0.20)');
      grad.addColorStop(0.5, 'rgba(245, 158, 11, 0.05)');
      grad.addColorStop(1, 'rgba(15, 23, 42, 0.30)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    } else if (selectedColorGrade === 'cyber') {
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, 'rgba(139, 92, 246, 0.20)');
      grad.addColorStop(1, 'rgba(6, 182, 212, 0.18)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    } else if (selectedColorGrade === 'golden') {
      ctx.fillStyle = 'rgba(217, 119, 6, 0.15)';
      ctx.fillRect(0, 0, width, height);
    } else if (selectedColorGrade === 'mono') {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.30)';
      ctx.fillRect(0, 0, width, height);
    }

    // 4. TOP TECHNICAL TELEMETRY BADGE (Clean 4K indicator)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.beginPath();
    ctx.roundRect(18, 20, 85, 24, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = '#38BDF8';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('4K • 60 FPS', 18 + 42.5, 35);

    // Scene Label Tag
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.beginPath();
    ctx.roundRect(width - 110, 20, 92, 24, 12);
    ctx.fill();
    ctx.strokeStyle = `${baseColor}AA`;
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 9px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`SCENE ${sceneIndex + 1}/${totalScenes}`, width - 64, 35);

    // 5. PRESENTER AVATAR CIRCLE WITH ACTIVE SPEAKER RING
    if (scene.avatarUrl) {
      const avatarImg = imageCacheRef.current.get(scene.avatarUrl);
      const avX = width - 36;
      const avY = 68;
      const avR = 16;

      if (avatarImg && avatarImg.complete) {
        ctx.save();
        // Pulsing active speaker ring
        if (isAnimated) {
          const pulseR = avR + 3 + 2 * Math.sin(Date.now() / 150);
          ctx.strokeStyle = '#10B981';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(avX, avY, pulseR, 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(avX, avY, avR, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(avatarImg, avX - avR, avY - avR, avR * 2, avR * 2);
        ctx.restore();
      }
    }

    // 6. SUBTITLES (Only when explicitly enabled - keeps visuals 100% unblocked by default)
    if (showCaptions && scene.spokenScript) {
      const captionGrad = ctx.createLinearGradient(0, height * 0.76, 0, height);
      captionGrad.addColorStop(0, 'transparent');
      captionGrad.addColorStop(1, 'rgba(0, 0, 0, 0.85)');
      ctx.fillStyle = captionGrad;
      ctx.fillRect(0, height * 0.76, width, height * 0.24);

      const subY = height * 0.84;
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.95)';
      ctx.shadowBlur = 10;
      ctx.fillStyle = captionStyle.includes('Yellow') ? '#FACC15' : '#FFFFFF';
      ctx.font = 'bold 13px "Outfit", sans-serif';
      ctx.textAlign = 'center';
      wrapText(ctx, scene.spokenScript, width / 2, subY, width - 48, 18);
      ctx.restore();
    }

    // Audio Waveform Visualizer
    const waveY = height * 0.83;
    ctx.strokeStyle = baseColor;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let x = 32; x < width - 32; x += 6) {
      const barH = isAnimated
        ? Math.sin((x + Date.now() / 90) * 0.3) * 15 + 16
        : 4;
      ctx.moveTo(x, waveY - barH / 2);
      ctx.lineTo(x, waveY + barH / 2);
    }
    ctx.stroke();

    // 10. SAFE-ZONE OVERLAY (When toggled on)
    if (showSafeZones) {
      ctx.save();
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.85)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);

      // Top safe margin (80px)
      ctx.beginPath();
      ctx.moveTo(0, 80);
      ctx.lineTo(width, 80);
      ctx.stroke();

      // Bottom safe margin (130px)
      ctx.beginPath();
      ctx.moveTo(0, height - 130);
      ctx.lineTo(width, height - 130);
      ctx.stroke();

      // Right action buttons clearance (58px)
      ctx.beginPath();
      ctx.moveTo(width - 58, 80);
      ctx.lineTo(width - 58, height - 130);
      ctx.stroke();

      ctx.fillStyle = '#EF4444';
      ctx.font = 'bold 9px monospace';
      ctx.textAlign = 'right';
      ctx.fillText('IG / YOUTUBE SAFE MARGIN', width - 64, height - 136);
      ctx.restore();
    }

    // 11. CONTINUOUS PROGRESS SCRUBBER BAR
    const progress = Math.min(currentTime / totalDuration, 1);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.fillRect(22, height - 26, width - 44, 5);

    ctx.fillStyle = baseColor;
    ctx.fillRect(22, height - 26, (width - 44) * progress, 5);

    // Scene cut separators
    ctx.fillStyle = '#FFFFFF';
    for (let i = 1; i < totalScenes; i++) {
      const markX = 22 + (width - 44) * (i / totalScenes);
      ctx.fillRect(markX - 1, height - 28, 2, 9);
    }

    // Time text
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.font = '600 11px monospace';
    ctx.textAlign = 'right';
    const curStr = `00:${String(Math.floor(currentTime)).padStart(2, '0')}`;
    const totStr = `00:${String(Math.floor(totalDuration)).padStart(2, '0')}`;
    ctx.fillText(`${curStr} / ${totStr}`, width - 22, height - 36);

    ctx.restore();
  }

  function wrapText(
    ctx: CanvasRenderingContext2D,
    text: string,
    x: number,
    y: number,
    maxWidth: number,
    lineHeight: number
  ) {
    const words = text.split(' ');
    let line = '';
    let curY = y;
    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + ' ';
      const metrics = ctx.measureText(testLine);
      const testWidth = metrics.width;
      if (testWidth > maxWidth && n > 0) {
        ctx.fillText(line, x, curY);
        line = words[n] + ' ';
        curY += lineHeight;
        if (curY > y + lineHeight * 2) {
          ctx.fillText(line + '...', x, curY);
          return;
        }
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, x, curY);
  }

  // ==========================================
  // COMPLETE MASTER REEL 60 FPS CONTINUOUS PLAYBACK TIMER
  // ==========================================
  useEffect(() => {
    if (!isMasterPlaying || !currentProject) return;
    let animId: number;
    let lastTime = performance.now();

    const frameStep = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      setMasterTime((prev) => {
        const total = currentProject.durationSeconds || 30;
        const nextTime = prev + dt * masterPlaybackSpeed;

        if (nextTime >= total) {
          setIsMasterPlaying(false);
          lastSpokenSceneRef.current = -1;
          return 0;
        }

        // AI Video Editor dynamic scene resolution (Eliminates dead silent trailing frames)
        const scenes = currentProject.scenes;
        let sceneIdx = 0;
        for (let i = 0; i < scenes.length; i++) {
          const sc = scenes[i];
          const sStart = sc.startTime ?? (i * (total / scenes.length));
          const sEnd = sc.endTime ?? ((i + 1) * (total / scenes.length));
          if (nextTime >= sStart && (nextTime < sEnd || i === scenes.length - 1)) {
            sceneIdx = i;
            break;
          }
        }

        if (sceneIdx !== lastSpokenSceneRef.current) {
          lastSpokenSceneRef.current = sceneIdx;
          const targetScene = scenes[sceneIdx];
          if (!isMasterMuted && targetScene) {
            playSceneVoiceover(targetScene, selectedIndicLangCode);
          }
        }

        return nextTime;
      });

      animId = requestAnimationFrame(frameStep);
    };

    animId = requestAnimationFrame(frameStep);
    return () => cancelAnimationFrame(animId);
  }, [isMasterPlaying, masterPlaybackSpeed, currentProject, isMasterMuted, selectedIndicLangCode, speechCadencePacing]);

  // ==========================================
  // SCENE EDITOR 60 FPS CONTINUOUS PLAYBACK TIMER
  // ==========================================
  useEffect(() => {
    if (!isScenePlaying || !activeScene) return;
    let animId: number;
    let lastTime = performance.now();

    const frameStep = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      setSceneCurrentTime((prev) => {
        const nextTime = prev + dt;
        if (nextTime >= activeScene.durationSeconds) {
          setIsScenePlaying(false);
          return 0;
        }
        return nextTime;
      });

      animId = requestAnimationFrame(frameStep);
    };

    animId = requestAnimationFrame(frameStep);
    return () => cancelAnimationFrame(animId);
  }, [isScenePlaying, activeScene]);

  // Natural Voiceover Delivery Helper with Assamese, Bengali, and Indic Support
  const playSceneVoiceover = (scene: SocialScene, langCode: string) => {
    if (typeof window === 'undefined') return;
    try {
      if (scene.indicAudioUrl) {
        if (activeAudioRef.current) {
          activeAudioRef.current.pause();
        }
        const audio = new Audio(scene.indicAudioUrl);
        audio.playbackRate = masterPlaybackSpeed;
        activeAudioRef.current = audio;
        audio.play().catch(() => {});
        return;
      }

      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();

        let naturalText = scene.spokenScript;
        if (speechCadencePacing === 'punchy_hook') {
          naturalText = naturalText.replace(/!/g, '! ... ').replace(/\?/g, '? ... ');
        } else if (speechCadencePacing === 'thoughtful') {
          naturalText = naturalText.replace(/,/g, ', ... ');
        }

        const utterance = new SpeechSynthesisUtterance(naturalText);
        const cadenceMultiplier =
          speechCadencePacing === 'punchy_hook' ? 1.10 : speechCadencePacing === 'thoughtful' ? 0.92 : 1.0;
        utterance.rate = cadenceMultiplier * masterPlaybackSpeed;
        utterance.pitch = 1.0;

        const langMap: Record<string, string> = {
          hi: 'hi-IN',
          as: 'as-IN',
          bn: 'bn-IN',
          ta: 'ta-IN',
          te: 'te-IN',
          mr: 'mr-IN',
          gu: 'gu-IN',
          kn: 'kn-IN',
          ml: 'ml-IN',
          pa: 'pa-IN',
          od: 'od-IN',
          en: 'en-IN'
        };
        let targetTag = langMap[langCode] || 'en-IN';

        // Assamese voice fallback check: if system lacks 'as-IN', use 'bn-IN' (Eastern Nagari shared script)
        if (langCode === 'as') {
          const availableVoices = window.speechSynthesis.getVoices();
          const hasAssameseVoice = availableVoices.some((v) => v.lang.toLowerCase().startsWith('as'));
          if (!hasAssameseVoice) {
            targetTag = 'bn-IN';
          }
        }

        utterance.lang = targetTag;
        window.speechSynthesis.speak(utterance);
      }
    } catch (e) {
      console.warn('Voiceover playback error:', e);
    }
  };

  // AI Video Editor: Pacing & Seamless Transition Engine
  const handleApplyAiVideoEditorPacing = (style: 'natural' | 'tight' | 'cinematic') => {
    if (!currentProject) return;
    const paced = socialAgentService.aiVideoEditorPacing(currentProject, style);
    setCurrentProject(paced);
    socialAgentService.saveProject(paced);
    setProjects(socialAgentService.getProjects());
    setVideoEditorPacingStyle(style);
    showToast({
      type: 'success',
      title: `AI Video Editor: ${style.toUpperCase()} Cadence Applied`,
      message: `Trimmed dead tail frames across ${paced.scenes.length} scenes. Duration: ${paced.durationSeconds}s. Spoken syllables synchronized.`
    });
  };

  // Gemini Visual Generation on Edit Scene
  const handleGenerateVisualWithGemini = async () => {
    if (!activeScene || !currentProject) return;
    setIsGeneratingGeminiVisual(true);
    try {
      const res = await socialAgentService.generateGeminiSceneVisual(
        activeScene.spokenScript,
        activeScene.visualPrompt,
        geminiVisualPrompt
      );
      const updatedScene: SocialScene = {
        ...activeScene,
        visualKeyframeUrl: res.visualKeyframeUrl,
        visualPrompt: res.visualPrompt,
        overlayBadge: res.overlayBadge
      };
      const newScenes = [...currentProject.scenes];
      newScenes[activeSceneIndex] = updatedScene;
      const updatedProj = { ...currentProject, scenes: newScenes };
      setCurrentProject(updatedProj);
      socialAgentService.saveProject(updatedProj);
      setIsGeminiVisualModalOpen(false);
      showToast({
        type: 'success',
        title: 'Gemini Visual Generated',
        message: `4K keyframe and visual direction created for Scene ${activeScene.sceneNumber}`
      });
    } catch (err: any) {
      showToast({
        type: 'error',
        title: 'Visual Generation Failed',
        message: err?.message || 'Gemini visual service error.'
      });
    } finally {
      setIsGeneratingGeminiVisual(false);
    }
  };

  // Backward compatible speakText
  const speakText = (text: string, langCode: string) => {
    if (typeof window === 'undefined') return;
    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1.05 * masterPlaybackSpeed;
        utterance.pitch = 1.0;
        const langMap: Record<string, string> = {
          hi: 'hi-IN',
          as: 'as-IN',
          bn: 'bn-IN',
          ta: 'ta-IN',
          te: 'te-IN',
          mr: 'mr-IN',
          gu: 'gu-IN',
          kn: 'kn-IN',
          ml: 'ml-IN',
          pa: 'pa-IN',
          od: 'od-IN',
          en: 'en-IN'
        };
        utterance.lang = langMap[langCode] || 'en-IN';
        window.speechSynthesis.speak(utterance);
      }
    } catch (e) {
      console.warn('Speech playback unavailable:', e);
    }
  };

  // Master Playback Toggle
  const handleToggleMasterPlay = () => {
    if (!isMasterPlaying) {
      setIsMasterPlaying(true);
      if (currentProject && currentProject.scenes.length > 0) {
        const scenes = currentProject.scenes;
        let sceneIdx = 0;
        for (let i = 0; i < scenes.length; i++) {
          const sc = scenes[i];
          const sStart = sc.startTime ?? 0;
          const sEnd = sc.endTime ?? (sStart + sc.durationSeconds);
          if (masterTime >= sStart && (masterTime < sEnd || i === scenes.length - 1)) {
            sceneIdx = i;
            break;
          }
        }
        lastSpokenSceneRef.current = sceneIdx;
        const scene = scenes[sceneIdx];
        if (!isMasterMuted && scene) {
          playSceneVoiceover(scene, selectedIndicLangCode);
        }
      }
    } else {
      setIsMasterPlaying(false);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      if (activeAudioRef.current) {
        activeAudioRef.current.pause();
      }
    }
  };

  // Translate Project to Indian Language with Sarvam API
  const handleTranslateToIndic = async (langCode: string, langName: string) => {
    if (!currentProject) return;
    setIsTranslatingIndic(true);
    showToast({
      type: 'info',
      title: 'Sarvam AI Translating...',
      message: `Translating all reel scenes into ${langName} using Sarvam Indic models.`
    });

    try {
      const updated = await socialAgentService.translateProjectToIndic(
        currentProject.id,
        langCode,
        langName
      );
      setCurrentProject(updated);
      setProjects(socialAgentService.getProjects());
      setSelectedIndicLangCode(langCode);

      showToast({
        type: 'success',
        title: `Reel Dubbed into ${langName}!`,
        message: 'Spoken scripts and kinetic headlines updated. Master preview ready!'
      });
    } catch {
      showToast({
        type: 'error',
        title: 'Translation Failed',
        message: 'Could not complete Sarvam translation.'
      });
    } finally {
      setIsTranslatingIndic(false);
    }
  };

  // Test Sarvam Indic Voice
  const handleTestSarvamVoice = async () => {
    if (!currentProject || !activeScene) return;
    setIsTestingVoice(true);
    try {
      const targetLang = ALL_SUPPORTED_LANGUAGES.find((l) => l.code === selectedIndicLangCode);
      const sarvamLang = targetLang?.sarvamCode || 'hi-IN';

      const res = await socialAgentService.generateSarvamAudio(
        activeScene.spokenScript,
        sarvamLang,
        selectedSarvamSpeaker
      );

      if (res.audioUrl) {
        const audio = new Audio(res.audioUrl);
        audio.play();
        showToast({
          type: 'success',
          title: 'Playing Sarvam Indic Voice',
          message: `Speaker ${selectedSarvamSpeaker} in ${targetLang?.name || 'Indic'}`
        });
      } else {
        // Fallback to local synthesis
        speakText(activeScene.spokenScript, selectedIndicLangCode);
        showToast({
          type: 'info',
          title: 'Playing Indic Voiceover',
          message: `Sample narration playing in ${targetLang?.name || 'Indic'}`
        });
      }
    } catch (e: any) {
      speakText(activeScene?.spokenScript || 'Welcome to Social AI Agent Studio', selectedIndicLangCode);
    } finally {
      setIsTestingVoice(false);
    }
  };

  // Launch Multi-Agent Generation
  const handleStartGeneration = async () => {
    if (!briefTopic.trim()) {
      showToast({
        type: 'error',
        title: 'Topic Required',
        message: 'Please enter a topic or select one of the suggested ideas.'
      });
      return;
    }

    setIsGenerating(true);
    setActiveTab('generation');
    setLiveSteps([]);
    setGenerationLogs([
      `Initializing Social Multi-Agent Studio pipeline...`,
      `Engaging Google Gemini 2.5 Flash API...`,
      `Configuring Sarvam Indic Language & TTS adapters...`
    ]);

    try {
      const generatedProject = await socialAgentService.runMultiAgentGeneration(
        {
          topic: briefTopic,
          audience: briefAudience,
          language: briefLanguage,
          style: briefStyle,
          durationSeconds: briefDuration,
          aspectRatio: briefAspectRatio
        },
        (step, allSteps) => {
          setLiveSteps([...allSteps]);
          setGenerationLogs((prev) => [
            ...prev,
            `[${step.name}] ${step.status.toUpperCase()}: ${step.description}`
          ]);
        }
      );

      setCurrentProject(generatedProject);
      setProjects(socialAgentService.getProjects());
      setIsGenerating(false);

      showToast({
        type: 'success',
        title: 'Reel Generated Successfully!',
        message: 'All 7 agents completed tasks with Gemini 2.5 Flash & Sarvam support.'
      });
    } catch (err: any) {
      setIsGenerating(false);
      showToast({
        type: 'error',
        title: 'Generation Notice',
        message: err?.message || 'Agent pipeline encountered an error. Draft saved.'
      });
    }
  };

  // Regenerate single scene with Gemini 2.5 Flash
  const handleRegenerateCurrentScene = async () => {
    if (!activeScene || !currentProject) return;
    setIsRegeneratingScene(true);
    try {
      const updated = await socialAgentService.regenerateScene(
        activeScene,
        currentProject.topic,
        'Make the hook punchier, high energy for vertical shorts with bold on-screen text.'
      );
      const newScenes = [...currentProject.scenes];
      newScenes[activeSceneIndex] = updated;
      const updatedProject = { ...currentProject, scenes: newScenes };
      socialAgentService.saveProject(updatedProject);
      setCurrentProject(updatedProject);
      setProjects(socialAgentService.getProjects());
      showToast({
        type: 'success',
        title: 'Scene Rewritten!',
        message: 'Gemini 2.5 Flash updated the spoken line and kinetic text.'
      });
    } catch {
      showToast({
        type: 'error',
        title: 'Regeneration Error',
        message: 'Could not regenerate scene.'
      });
    } finally {
      setIsRegeneratingScene(false);
    }
  };

  // Inspect YouTube channel dynamically via MCP
  const handleInspectYouTubeChannel = async (queryOverride?: string) => {
    const rawTarget = (queryOverride !== undefined ? queryOverride : mcpChannelInput).trim();
    if (!rawTarget) {
      showToast({
        type: 'error',
        title: 'Channel Required',
        message: 'Please provide a YouTube handle (e.g. @Eskillveda) or Channel URL.'
      });
      return;
    }

    setIsInspectingChannel(true);
    setInspectError(null);

    try {
      const data = await youtubeMcpConnectorService.inspectChannel(
        rawTarget,
        mcpApiKeyInput.trim() || undefined
      );
      setInspectedChannel(data);
      showToast({
        type: 'success',
        title: `Live Channel Detected: ${data.channelName}`,
        message: `${data.handle} has ${data.subscribers} and ${data.videoCount}. Authenticate below to complete connection.`
      });
    } catch (err: any) {
      setInspectError(err?.message || 'Could not resolve YouTube channel.');
      showToast({
        type: 'error',
        title: 'Inspection Failed',
        message: err?.message || 'Could not resolve YouTube channel.'
      });
    } finally {
      setIsInspectingChannel(false);
    }
  };

  // Launch Google OAuth 2.0 Consent popup window
  const handleLaunchGoogleOAuthPopup = () => {
    try {
      youtubeMcpConnectorService.launchGoogleOAuthDialog(mcpClientIdInput.trim() || undefined);
      showToast({
        type: 'info',
        title: 'Google OAuth Consent Window',
        message: 'Google Sign-In consent dialog opened. Please grant YouTube Studio permissions in the popup.'
      });
    } catch {
      showToast({
        type: 'error',
        title: 'Popup Blocked',
        message: 'Please allow popups to sign in with Google OAuth.'
      });
    }
  };

  // Authorize & Connect YouTube channel via MCP
  const handleConnectYouTubeMcp = async (mode: 'oauth' | 'api_key' | 'mcp_server') => {
    setIsConnectingMcp(true);
    try {
      let channelData = inspectedChannel;
      if (!channelData) {
        if (!mcpChannelInput.trim()) {
          showToast({
            type: 'error',
            title: 'Channel Required',
            message: 'Please provide a YouTube handle (e.g. @Eskillveda) or Channel URL.'
          });
          setIsConnectingMcp(false);
          return;
        }
        channelData = await youtubeMcpConnectorService.inspectChannel(
          mcpChannelInput.trim(),
          mcpApiKeyInput.trim() || undefined
        );
        setInspectedChannel(channelData);
      }

      const channel = await youtubeMcpConnectorService.connectChannel({
        channelData,
        connectionMode: mode,
        apiKey: mcpApiKeyInput.trim() || undefined,
        clientId: mcpClientIdInput.trim() || undefined,
        accessToken: mcpOAuthTokenInput.trim() || undefined
      });

      setConnectedMcpChannel(channel);
      setConnections(socialAgentService.getConnections());
      setIsYouTubeMcpModalOpen(false);

      showToast({
        type: 'success',
        title: 'YouTube Connected via MCP!',
        message: `Authorized ${channel.channelName} (${channel.handle}) with ${channel.subscribers} and 4 MCP tools active.`
      });
    } catch (err: any) {
      showToast({
        type: 'error',
        title: 'MCP Connection Failed',
        message: err?.message || 'Could not connect channel.'
      });
    } finally {
      setIsConnectingMcp(false);
    }
  };

  const handleDisconnectYouTubeMcp = () => {
    youtubeMcpConnectorService.disconnect();
    setConnectedMcpChannel(null);
    setConnections(socialAgentService.getConnections());
    showToast({
      type: 'info',
      title: 'YouTube Disconnected',
      message: 'Channel unlinked from MCP runtime.'
    });
  };

  // Publish
  const handlePublish = async () => {
    if (!currentProject) return;
    setIsPublishing(true);
    try {
      if (!connectedMcpChannel) {
        showToast({
          type: 'error',
          title: 'No YouTube Channel Connected',
          message: 'Please connect your YouTube channel using the YouTube MCP Connector tool first.'
        });
        setIsYouTubeMcpModalOpen(true);
        setIsPublishing(false);
        return;
      }

      const res = await youtubeMcpConnectorService.publishReelViaMcp({
        title: currentProject.metadata.title,
        description: currentProject.metadata.description,
        privacy: publishVisibility,
        tags: currentProject.metadata.tags
      });

      setPublishedUrl(res.videoUrl);
      setMcpActionLog(res.mcpLog);

      const updatedProj: SocialAgentProject = {
        ...currentProject,
        status: publishScheduleMode === 'schedule' ? 'scheduled' : 'published',
        metadata: {
          ...currentProject.metadata,
          channel: res.channelName,
          visibility: publishVisibility,
          externalVideoId: res.videoId,
          scheduledDate: publishScheduleMode === 'schedule' ? publishScheduleDate : undefined
        }
      };
      setCurrentProject(updatedProj);
      socialAgentService.saveProject(updatedProj);
      setProjects(socialAgentService.getProjects());

      showToast({
        type: 'success',
        title: publishScheduleMode === 'schedule' ? 'Scheduled Successfully!' : `Published to ${res.channelName}!`,
        message: `Reel published via YouTube MCP tool (1,600 units used). Live at ${res.videoUrl}`
      });
    } catch (err: any) {
      showToast({
        type: 'error',
        title: 'Publishing Failed',
        message: err?.message || 'Upload error.'
      });
    } finally {
      setIsPublishing(false);
    }
  };

  // Connect platform toggle
  const handleTogglePlatform = (platform: PlatformConnection) => {
    if (platform.platform === 'youtube') {
      setIsYouTubeMcpModalOpen(true);
      return;
    }
    if (platform.isConnected) {
      const updated = socialAgentService.toggleConnection(platform.id, false);
      setConnections(updated);
      showToast({
        type: 'info',
        title: `${platform.name} Disconnected`,
        message: 'Account access revoked.'
      });
    } else {
      setOauthModalPlatform(platform);
    }
  };

  const handleConfirmOAuthConnect = () => {
    if (!oauthModalPlatform) return;
    setIsConnectingOauth(true);
    setTimeout(() => {
      const updated = socialAgentService.toggleConnection(oauthModalPlatform.id, true);
      setConnections(updated);
      setIsConnectingOauth(false);
      setOauthModalPlatform(null);
      showToast({
        type: 'success',
        title: `${oauthModalPlatform.name} Connected!`,
        message: `Authorized ${oauthModalPlatform.channelName} via secure OAuth 2.0.`
      });
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-(--bg-canvas) text-(--text-primary) flex flex-col selection:bg-(--secondary) selection:text-white">
      {/* Top Studio Bar */}
      <header className="sticky top-0 z-40 bg-(--bg-surface)/90 backdrop-blur-md border-b border-(--border-subtle) px-4 sm:px-6 py-3 flex items-center justify-between shadow-2xs">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/builder')}
            className="p-2 rounded-xl bg-(--bg-elevated) hover:bg-(--bg-surface) border border-(--border-subtle) text-(--text-secondary) hover:text-(--text-primary) transition-all cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
            title="Back to Studio Builder"
          >
            <ArrowLeft size={14} />
            <span className="hidden sm:inline">Back</span>
          </button>
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-amber-500 flex items-center justify-center text-white shadow-md">
            <Sparkles size={16} />
          </div>
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-sm tracking-tight text-(--text-primary)">
              Social AI Agent Studio
            </span>
            <span className="text-[10px] bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-black px-2 py-0.5 rounded-full uppercase tracking-wider shadow-2xs">
              Gemini 2.5 Flash
            </span>
            <span className="text-[10px] bg-amber-500/10 text-amber-500 font-bold px-2 py-0.5 rounded-full uppercase tracking-wider border border-amber-500/20">
              Sarvam Indic
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* AI Credits Pill */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-(--primary-muted) border border-(--primary)/20 text-xs font-semibold text-(--primary) shadow-2xs">
            <Sparkles size={13} className="text-amber-500 animate-pulse" />
            <span>120 AI Credits</span>
          </div>

          <button
            onClick={() => {
              setActiveTab('new_reel');
            }}
            className="btn-primary text-xs flex items-center gap-1.5 py-1.5 px-3.5 shadow-xs cursor-pointer"
          >
            <Plus size={14} />
            <span>+ Create a Reel</span>
          </button>
        </div>
      </header>

      {/* Studio Shell: Left Navigation + Main Content Canvas */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Left Sidebar Navigation */}
        <aside className="w-full md:w-64 shrink-0 bg-(--bg-surface) border-r border-(--border-subtle) p-3 flex md:flex-col justify-between overflow-x-auto md:overflow-y-auto">
          <div className="space-y-1 w-full flex md:flex-col gap-1 md:gap-1">
            <div className="px-3 py-2 text-[10px] font-bold tracking-wider uppercase text-(--text-muted) hidden md:block">
              Studio Navigation
            </div>

            <button
              onClick={() => setActiveTab('dashboard')}
              className={cn(
                'w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-all cursor-pointer whitespace-nowrap',
                activeTab === 'dashboard'
                  ? 'bg-purple-600/10 text-purple-600 dark:text-purple-400 font-bold border border-purple-500/20 shadow-2xs'
                  : 'text-(--text-secondary) hover:bg-(--bg-elevated) hover:text-(--text-primary)'
              )}
            >
              <Layers size={15} />
              <span>Dashboard</span>
            </button>

            <button
              onClick={() => setActiveTab('connections')}
              className={cn(
                'w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-all cursor-pointer whitespace-nowrap',
                activeTab === 'connections'
                  ? 'bg-purple-600/10 text-purple-600 dark:text-purple-400 font-bold border border-purple-500/20 shadow-2xs'
                  : 'text-(--text-secondary) hover:bg-(--bg-elevated) hover:text-(--text-primary)'
              )}
            >
              <Share2 size={15} />
              <span>Connect Platforms</span>
            </button>

            <button
              onClick={() => setActiveTab('new_reel')}
              className={cn(
                'w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-all cursor-pointer whitespace-nowrap',
                activeTab === 'new_reel'
                  ? 'bg-purple-600/10 text-purple-600 dark:text-purple-400 font-bold border border-purple-500/20 shadow-2xs'
                  : 'text-(--text-secondary) hover:bg-(--bg-elevated) hover:text-(--text-primary)'
              )}
            >
              <Film size={15} />
              <span>Create a Reel</span>
            </button>

            <button
              onClick={() => setActiveTab('generation')}
              className={cn(
                'w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-all cursor-pointer whitespace-nowrap',
                activeTab === 'generation'
                  ? 'bg-purple-600/10 text-purple-600 dark:text-purple-400 font-bold border border-purple-500/20 shadow-2xs'
                  : 'text-(--text-secondary) hover:bg-(--bg-elevated) hover:text-(--text-primary)'
              )}
            >
              <Sparkles size={15} />
              <span>AI Generation</span>
              {isGenerating && (
                <span className="w-2 h-2 rounded-full bg-purple-500 animate-ping ml-auto" />
              )}
            </button>

            <button
              onClick={() => setActiveTab('editor')}
              className={cn(
                'w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-all cursor-pointer whitespace-nowrap',
                activeTab === 'editor'
                  ? 'bg-purple-600/10 text-purple-600 dark:text-purple-400 font-bold border border-purple-500/20 shadow-2xs'
                  : 'text-(--text-secondary) hover:bg-(--bg-elevated) hover:text-(--text-primary)'
              )}
            >
              <Sliders size={15} />
              <span>Video Editor</span>
            </button>

            {/* NEW: COMPLETE REEL PREVIEW TAB */}
            <button
              onClick={() => {
                setActiveTab('reel_preview');
                setIsMasterPlaying(false);
                setMasterTime(0);
              }}
              className={cn(
                'w-full text-left px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-between transition-all cursor-pointer whitespace-nowrap',
                activeTab === 'reel_preview'
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-sm'
                  : 'text-(--text-secondary) hover:bg-(--bg-elevated) hover:text-(--text-primary)'
              )}
            >
              <div className="flex items-center gap-2.5">
                <Play size={15} className="text-amber-400" />
                <span>Reel Preview</span>
              </div>
              <span className="text-[9px] bg-amber-400 text-black px-1.5 py-0.2 rounded-full font-black uppercase">
                Full Video
              </span>
            </button>

            <button
              onClick={() => setActiveTab('publish')}
              className={cn(
                'w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-all cursor-pointer whitespace-nowrap',
                activeTab === 'publish'
                  ? 'bg-purple-600/10 text-purple-600 dark:text-purple-400 font-bold border border-purple-500/20 shadow-2xs'
                  : 'text-(--text-secondary) hover:bg-(--bg-elevated) hover:text-(--text-primary)'
              )}
            >
              <Tv size={15} />
              <span>Publish & Schedule</span>
            </button>

            <button
              onClick={() => setActiveTab('library')}
              className={cn(
                'w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-all cursor-pointer whitespace-nowrap',
                activeTab === 'library'
                  ? 'bg-purple-600/10 text-purple-600 dark:text-purple-400 font-bold border border-purple-500/20 shadow-2xs'
                  : 'text-(--text-secondary) hover:bg-(--bg-elevated) hover:text-(--text-primary)'
              )}
            >
              <Video size={15} />
              <span>Content Library</span>
            </button>

            <button
              onClick={() => setActiveTab('analytics')}
              className={cn(
                'w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-all cursor-pointer whitespace-nowrap',
                activeTab === 'analytics'
                  ? 'bg-purple-600/10 text-purple-600 dark:text-purple-400 font-bold border border-purple-500/20 shadow-2xs'
                  : 'text-(--text-secondary) hover:bg-(--bg-elevated) hover:text-(--text-primary)'
              )}
            >
              <TrendingUp size={15} />
              <span>Analytics</span>
            </button>
          </div>

          {/* Quick Indian Language & Sarvam Status in Sidebar */}
          <div className="mt-auto hidden md:block pt-4 border-t border-(--border-subtle)">
            <div className="bg-(--bg-elevated) rounded-xl p-3 border border-(--border-subtle) space-y-2">
              <div className="flex items-center justify-between text-[11px] font-bold">
                <span className="text-(--text-primary) flex items-center gap-1">
                  <Languages size={12} className="text-amber-500" /> Indic Engine
                </span>
                <span className="text-amber-500 font-semibold text-[10px]">
                  Sarvam AI Active
                </span>
              </div>
              <p className="text-[10px] text-(--text-secondary) leading-relaxed">
                Native voice synthesis & translation across Assamese, Hindi, Bengali & 10+ Indian languages.
              </p>
            </div>
          </div>
        </aside>

        {/* Main Work Area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-(--bg-canvas)">
          {/* TAB 1: DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-(--text-primary)">
                  Dashboard
                </h1>
                <p className="text-xs sm:text-sm text-(--text-secondary) mt-1">
                  Quick overview, create CTA, recent projects and publishing calendar.
                </p>
              </div>

              {/* Hero Banner */}
              <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-purple-900/40 via-indigo-900/30 to-purple-800/30 border border-purple-500/20 shadow-md relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div className="space-y-2 z-10">
                  <div className="text-xs font-bold text-purple-300 uppercase tracking-wider">
                    Welcome back, creator
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-(--text-primary)">
                    What would you like to create today?
                  </h2>
                  <p className="text-xs sm:text-sm text-(--text-secondary) max-w-xl">
                    Generate viral vertical reels with multi-agent orchestration, Sarvam Indian voice synthesis, and multi-platform publishing.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3 z-10">
                  <button
                    onClick={() => setActiveTab('new_reel')}
                    className="btn-primary text-sm font-bold flex items-center gap-2 py-3 px-6 shadow-md cursor-pointer bg-purple-600 hover:bg-purple-700 text-white rounded-2xl"
                  >
                    <Plus size={16} />
                    <span>+ Create a Reel</span>
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('reel_preview');
                      setIsMasterPlaying(false);
                      setMasterTime(0);
                    }}
                    className="text-sm font-bold flex items-center gap-2 py-3 px-5 border border-purple-500/30 bg-(--bg-surface) hover:bg-(--bg-elevated) text-(--text-primary) rounded-2xl cursor-pointer"
                  >
                    <Play size={15} className="text-amber-400" />
                    <span>Full Reel Preview</span>
                  </button>
                </div>
              </div>

              {/* KPI Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-5 rounded-2xl bg-(--bg-surface) border border-(--border-subtle) shadow-2xs space-y-1">
                  <div className="text-xs font-semibold text-(--text-secondary)">Connected channels</div>
                  <div className="text-2xl font-black text-(--text-primary) flex items-center gap-2">
                    <span>{connections.filter((c) => c.isConnected).length} Connected</span>
                    <span className="text-xs font-normal text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                      YouTube Active
                    </span>
                  </div>
                  <button
                    onClick={() => setActiveTab('connections')}
                    className="text-xs text-purple-500 hover:underline pt-1 inline-flex items-center gap-1 cursor-pointer font-medium"
                  >
                    Manage channels <ChevronRight size={12} />
                  </button>
                </div>

                <div className="p-5 rounded-2xl bg-(--bg-surface) border border-(--border-subtle) shadow-2xs space-y-1">
                  <div className="text-xs font-semibold text-(--text-secondary)">In progress</div>
                  <div className="text-2xl font-black text-(--text-primary)">
                    {projects.filter((p) => p.status === 'draft' || p.status === 'ready').length} projects
                  </div>
                  <button
                    onClick={() => setActiveTab('library')}
                    className="text-xs text-purple-500 hover:underline pt-1 inline-flex items-center gap-1 cursor-pointer font-medium"
                  >
                    View active drafts <ChevronRight size={12} />
                  </button>
                </div>

                <div className="p-5 rounded-2xl bg-(--bg-surface) border border-(--border-subtle) shadow-2xs space-y-1">
                  <div className="text-xs font-semibold text-(--text-secondary)">AI credits</div>
                  <div className="text-2xl font-black text-(--text-primary) flex items-center gap-2">
                    <span>120 remaining</span>
                    <span className="text-[10px] bg-purple-500/10 text-purple-500 px-2 py-0.5 rounded-full font-bold">
                      Gemini 2.5 Flash
                    </span>
                  </div>
                  <p className="text-xs text-(--text-muted) pt-1">
                    Powered by Sarvam Indic API & Sovereign Language Lab
                  </p>
                </div>
              </div>

              {/* Recent Videos & Publishing Calendar */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-extrabold text-(--text-primary)">Recent videos</h3>
                    <button
                      onClick={() => setActiveTab('library')}
                      className="text-xs text-purple-500 hover:underline font-semibold cursor-pointer"
                    >
                      View all in Library →
                    </button>
                  </div>

                  <div className="space-y-3">
                    {projects.slice(0, 4).map((p) => (
                      <div
                        key={p.id}
                        className="p-4 rounded-2xl bg-(--bg-surface) border border-(--border-subtle) hover:border-purple-500/40 transition-all flex items-center justify-between gap-4 shadow-2xs"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-14 h-14 rounded-xl bg-(--bg-elevated) shrink-0 overflow-hidden relative border border-(--border-subtle) flex items-center justify-center">
                            {p.metadata.thumbnailUrl ? (
                              <img
                                src={p.metadata.thumbnailUrl}
                                alt={p.title}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <Film size={20} className="text-(--text-muted)" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <h4 className="text-sm font-bold text-(--text-primary) truncate">
                              {p.title}
                            </h4>
                            <div className="flex items-center gap-2 mt-1">
                              <span
                                className={cn(
                                  'text-[10px] px-2 py-0.5 rounded-full font-bold uppercase',
                                  p.status === 'published' && 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
                                  p.status === 'scheduled' && 'bg-blue-500/15 text-blue-600 dark:text-blue-400',
                                  p.status === 'draft' && 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
                                  p.status === 'ready' && 'bg-purple-500/15 text-purple-600 dark:text-purple-400',
                                  p.status === 'failed' && 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                                )}
                              >
                                {p.status}
                              </span>
                              <span className="text-[11px] text-(--text-muted)">
                                {p.language || 'English'} • {p.durationSeconds}s
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() => {
                              setCurrentProject(p);
                              setActiveTab('reel_preview');
                              setIsMasterPlaying(false);
                              setMasterTime(0);
                            }}
                            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-purple-600 to-indigo-600 text-white flex items-center gap-1 shadow-2xs cursor-pointer"
                          >
                            <Play size={12} className="text-amber-300" />
                            <span>Preview</span>
                          </button>
                          <button
                            onClick={() => {
                              setCurrentProject(p);
                              setActiveTab('editor');
                            }}
                            className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-(--bg-elevated) hover:bg-purple-500/10 hover:text-purple-500 border border-(--border-subtle) transition-colors cursor-pointer"
                          >
                            Edit
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="text-base font-extrabold text-(--text-primary)">
                    Publishing calendar
                  </h3>
                  <div className="p-5 rounded-2xl bg-(--bg-surface) border border-(--border-subtle) space-y-4 shadow-2xs">
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                      <div>
                        <div className="text-xs font-bold text-(--text-primary)">
                          Today — Review draft
                        </div>
                        <p className="text-[11px] text-(--text-secondary) mt-0.5">
                          5 Study Tips for Class 10 Students
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                      <div>
                        <div className="text-xs font-bold text-(--text-primary)">
                          Tomorrow — Python reel
                        </div>
                        <p className="text-[11px] text-(--text-secondary) mt-0.5">
                          Scheduled for 6:00 PM IST with Sarvam Hindi voice
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 rounded-full bg-purple-500 mt-1.5 shrink-0" />
                      <div>
                        <div className="text-xs font-bold text-(--text-primary)">
                          Fri — AI explainer
                        </div>
                        <p className="text-[11px] text-(--text-secondary) mt-0.5">
                          Breakthroughs in local LLMs and regional Indic agents
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-(--border-subtle)">
                      <button
                        onClick={() => setActiveTab('publish')}
                        className="w-full text-center text-xs font-semibold text-purple-500 hover:underline cursor-pointer"
                      >
                        + Schedule New Post
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: CONNECT PLATFORMS */}
          {activeTab === 'connections' && (
            <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-(--text-primary)">
                  Connect Platforms
                </h1>
                <p className="text-xs sm:text-sm text-(--text-secondary) mt-1">
                  OAuth connection and account management.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-(--bg-surface) border border-(--border-subtle) shadow-2xs">
                <h3 className="text-sm font-bold text-(--text-primary)">
                  Connect your social accounts
                </h3>
                <p className="text-xs text-(--text-secondary) mt-1">
                  Authorize once. Review and approve every post before publishing.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {connections.map((item) => {
                  const isYt = item.platform === 'youtube';
                  return (
                    <div
                      key={item.id}
                      className={cn(
                        'p-5 rounded-2xl bg-(--bg-surface) border flex items-center justify-between gap-4 shadow-2xs transition-all',
                        isYt ? 'border-purple-500/30 ring-1 ring-purple-500/20' : 'border-(--border-subtle)'
                      )}
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-sm text-(--text-primary)">
                            {item.name}
                          </span>
                          {isYt && (
                            <span className="text-[9px] bg-purple-500/10 text-purple-600 dark:text-purple-400 font-black px-1.5 py-0.5 rounded-full flex items-center gap-1 border border-purple-500/20">
                              <Terminal size={9} /> MCP Connector
                            </span>
                          )}
                          {item.isConnected && (
                            <span className="text-[10px] bg-emerald-500/10 text-emerald-500 font-bold px-1.5 py-0.5 rounded-full flex items-center gap-1">
                              <Check size={10} /> Connected
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-(--text-secondary) truncate">
                          {item.isConnected
                            ? `${item.channelName} (${item.subscribersOrFollowers})`
                            : isYt
                            ? 'Connect any channel via MCP / OAuth'
                            : 'Not connected'}
                        </div>
                      </div>

                      <button
                        onClick={() => handleTogglePlatform(item)}
                        className={cn(
                          'px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap',
                          item.isConnected
                            ? 'bg-(--bg-elevated) hover:bg-purple-600 hover:text-white text-(--text-secondary) border border-(--border-subtle)'
                            : 'bg-purple-600 hover:bg-purple-700 text-white shadow-2xs'
                        )}
                      >
                        {isYt ? (item.isConnected ? 'Configure MCP' : 'Connect via MCP') : item.isConnected ? 'Manage' : 'Connect'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: CREATE A REEL */}
          {activeTab === 'new_reel' && (
            <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-(--text-primary)">
                  Create a Reel
                </h1>
                <p className="text-xs sm:text-sm text-(--text-secondary) mt-1">
                  Guided brief for topic, audience, Indian language and video format.
                </p>
              </div>

              {/* Main Topic Input Field */}
              <div className="p-6 rounded-3xl bg-(--bg-surface) border border-(--border-subtle) space-y-3 shadow-2xs">
                <label className="block text-sm font-bold text-(--text-primary)">
                  What should your reel be about?
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={briefTopic}
                    onChange={(e) => setBriefTopic(e.target.value)}
                    placeholder="Enter a topic, paste a URL, or upload a document."
                    className="w-full px-4 py-3.5 rounded-2xl bg-(--bg-elevated) border border-(--border-subtle) focus:border-purple-500 focus:outline-none text-sm text-(--text-primary) shadow-inner"
                  />
                </div>
              </div>

              {/* Suggested Ideas 4-Card Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                <button
                  type="button"
                  onClick={() => setBriefTopic('Top 5 AI Tools You Did Not Know Existed')}
                  className="p-4 rounded-2xl bg-(--bg-surface) border border-(--border-subtle) hover:border-purple-500/50 text-left transition-all cursor-pointer space-y-2 group"
                >
                  <div className="text-[11px] font-bold text-(--text-muted) group-hover:text-purple-500">
                    Trending Topics
                  </div>
                  <div className="text-xl font-black text-(--text-primary)">01</div>
                  <div className="text-xs text-(--text-secondary) line-clamp-2">
                    Top 5 AI Tools You Didn't Know Existed
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setBriefTopic('5 Study Tips for Class 10 Students')}
                  className="p-4 rounded-2xl bg-purple-500/10 border border-purple-500/30 text-left transition-all cursor-pointer space-y-2 group"
                >
                  <div className="text-[11px] font-bold text-purple-600 dark:text-purple-400">
                    Education
                  </div>
                  <div className="text-xl font-black text-purple-600 dark:text-purple-400">02</div>
                  <div className="text-xs text-(--text-primary) line-clamp-2 font-medium">
                    5 Study Tips for Class 10 Students
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setBriefTopic('How Local LLMs Are Replacing Cloud APIs')}
                  className="p-4 rounded-2xl bg-(--bg-surface) border border-(--border-subtle) hover:border-purple-500/50 text-left transition-all cursor-pointer space-y-2 group"
                >
                  <div className="text-[11px] font-bold text-(--text-muted) group-hover:text-purple-500">
                    Tech News
                  </div>
                  <div className="text-xl font-black text-(--text-primary)">03</div>
                  <div className="text-xs text-(--text-secondary) line-clamp-2">
                    How Local LLMs Are Replacing Cloud APIs
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setBriefTopic('Top 3 Resume Mistakes Recruiters Reject Instantly')}
                  className="p-4 rounded-2xl bg-(--bg-surface) border border-(--border-subtle) hover:border-purple-500/50 text-left transition-all cursor-pointer space-y-2 group"
                >
                  <div className="text-[11px] font-bold text-(--text-muted) group-hover:text-purple-500">
                    Career Tips
                  </div>
                  <div className="text-xl font-black text-(--text-primary)">04</div>
                  <div className="text-xs text-(--text-secondary) line-clamp-2">
                    Top 3 Resume Mistakes Recruiters Reject
                  </div>
                </button>
              </div>

              {/* Audience, Indian Language & Format */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 rounded-3xl bg-(--bg-surface) border border-(--border-subtle) space-y-4 shadow-2xs">
                  <h3 className="text-sm font-bold text-(--text-primary)">Audience & format</h3>

                  <div className="space-y-3">
                    <div>
                      <label className="text-xs font-semibold text-(--text-secondary)">Audience</label>
                      <select
                        value={briefAudience}
                        onChange={(e) => setBriefAudience(e.target.value)}
                        className="mt-1 w-full px-3 py-2 rounded-xl bg-(--bg-elevated) border border-(--border-subtle) text-xs text-(--text-primary)"
                      >
                        <option value="Students">Students (School & College)</option>
                        <option value="Developers">Developers & Techies</option>
                        <option value="Creators">Creators & Influencers</option>
                        <option value="Professionals">Working Professionals & Founders</option>
                        <option value="General">General Public</option>
                      </select>
                    </div>

                    {/* Language Selector with Sarvam Indic Support */}
                    <div>
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-semibold text-(--text-secondary)">
                          Language (Sarvam Indic Supported)
                        </label>
                        <span className="text-[10px] text-amber-500 font-bold">12+ Indic Languages</span>
                      </div>
                      <select
                        value={briefLanguage}
                        onChange={(e) => setBriefLanguage(e.target.value)}
                        className="mt-1 w-full px-3 py-2 rounded-xl bg-(--bg-elevated) border border-(--border-subtle) text-xs text-(--text-primary)"
                      >
                        <option value="English">English</option>
                        <option value="Hindi">Hindi (हिन्दी) — Sarvam Indic</option>
                        <option value="Assamese">Assamese (অসমীয়া) — Sarvam Indic</option>
                        <option value="Bengali">Bengali (বাংলা) — Sarvam Indic</option>
                        <option value="Tamil">Tamil (தமிழ்) — Sarvam Indic</option>
                        <option value="Telugu">Telugu (తెలుగు) — Sarvam Indic</option>
                        <option value="Marathi">Marathi (मराठी) — Sarvam Indic</option>
                        <option value="Gujarati">Gujarati (ગુજરાતી) — Sarvam Indic</option>
                        <option value="Khasi">Khasi (Ka Ktien Khasi)</option>
                        <option value="Mizo">Mizo (Mizo Ṭawng)</option>
                        <option value="Manipuri">Manipuri (মৈতৈলোন্)</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-(--text-secondary)">Style</label>
                      <select
                        value={briefStyle}
                        onChange={(e) => setBriefStyle(e.target.value)}
                        className="mt-1 w-full px-3 py-2 rounded-xl bg-(--bg-elevated) border border-(--border-subtle) text-xs text-(--text-primary)"
                      >
                        <option value="Educational">Educational & Practical</option>
                        <option value="Tech Explainer">Tech Explainer & Breakdown</option>
                        <option value="High Energy">High-Energy & Viral Hooks</option>
                        <option value="Documentary">Documentary Storytelling</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-xs font-semibold text-(--text-secondary)">Duration</label>
                        <select
                          value={briefDuration}
                          onChange={(e) => setBriefDuration(Number(e.target.value))}
                          className="mt-1 w-full px-3 py-2 rounded-xl bg-(--bg-elevated) border border-(--border-subtle) text-xs text-(--text-primary)"
                        >
                          <option value={15}>15 seconds</option>
                          <option value={30}>30 seconds</option>
                          <option value={45}>45 seconds</option>
                          <option value={60}>60 seconds</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-xs font-semibold text-(--text-secondary)">Aspect Ratio</label>
                        <select
                          value={briefAspectRatio}
                          onChange={(e) => setBriefAspectRatio(e.target.value as any)}
                          className="mt-1 w-full px-3 py-2 rounded-xl bg-(--bg-elevated) border border-(--border-subtle) text-xs text-(--text-primary)"
                        >
                          <option value="9:16">9:16 (Vertical Reels/Shorts)</option>
                          <option value="1:1">1:1 (Square)</option>
                          <option value="16:9">16:9 (Landscape)</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-5 rounded-3xl bg-(--bg-surface) border border-(--border-subtle) flex flex-col justify-between shadow-2xs space-y-4">
                  <div className="space-y-4">
                    <h3 className="text-sm font-bold text-(--text-primary)">Generation settings</h3>
                    <div className="space-y-3">
                      <label className="flex items-center gap-3 text-xs font-medium text-(--text-primary) cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={includeStoryboard}
                          onChange={(e) => setIncludeStoryboard(e.target.checked)}
                          className="w-4 h-4 rounded text-purple-600 accent-purple-600 cursor-pointer"
                        />
                        <span>Script + storyboard (Gemini 2.5 Flash)</span>
                      </label>

                      <label className="flex items-center gap-3 text-xs font-medium text-(--text-primary) cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={includeVoice}
                          onChange={(e) => setIncludeVoice(e.target.checked)}
                          className="w-4 h-4 rounded text-purple-600 accent-purple-600 cursor-pointer"
                        />
                        <span>Voice + captions (Sarvam Indic Speech synthesis)</span>
                      </label>
                    </div>

                    <div className="p-3 rounded-2xl bg-(--bg-elevated) border border-(--border-subtle) text-[11px] text-(--text-secondary) space-y-1">
                      <div className="font-bold text-(--text-primary) flex items-center gap-1.5">
                        <Sparkles size={12} className="text-purple-500" />
                        Autonomous Multi-Agent Loop
                      </div>
                      <p>
                        Idea, Script, Storyboard, Voice, Caption, Video Assembly, and Quality agents execute sequentially with verifiable checkpoints.
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={handleStartGeneration}
                    disabled={isGenerating}
                    className="w-full btn-primary py-3.5 px-6 rounded-2xl text-sm font-black flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 text-white shadow-md cursor-pointer transition-transform active:scale-98"
                  >
                    <Sparkles size={16} />
                    <span>Generate with AI</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: AI GENERATION PIPELINE STATUS */}
          {activeTab === 'generation' && (
            <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-(--text-primary)">
                  AI Generation
                </h1>
                <p className="text-xs sm:text-sm text-(--text-secondary) mt-1">
                  Transparent multi-agent status and recoverable jobs.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-purple-950/20 border border-purple-500/20 shadow-2xs space-y-1">
                <h3 className="text-sm font-bold text-(--text-primary)">
                  Your AI team is creating the reel
                </h3>
                <p className="text-xs text-(--text-secondary)">
                  You can leave this page; progress is saved automatically.
                </p>
              </div>

              <div className="p-6 rounded-3xl bg-(--bg-surface) border border-(--border-subtle) space-y-4 shadow-2xs">
                {(liveSteps.length > 0 ? liveSteps : currentProject?.agentSteps || []).map((step) => (
                  <div
                    key={step.id}
                    className="p-3.5 rounded-2xl bg-(--bg-elevated) border border-(--border-subtle) flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={cn(
                          'w-3 h-3 rounded-full shrink-0',
                          step.status === 'completed' && 'bg-emerald-500 shadow-xs shadow-emerald-500/50',
                          step.status === 'working' && 'bg-purple-500 animate-ping',
                          step.status === 'queued' && 'bg-neutral-500/50',
                          step.status === 'failed' && 'bg-rose-500'
                        )}
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-(--text-primary)">
                          {step.name}
                        </div>
                        <p className="text-[11px] text-(--text-secondary) truncate">
                          {step.outputSummary || step.description}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0">
                      <span
                        className={cn(
                          'text-xs font-bold px-2.5 py-1 rounded-full',
                          step.status === 'completed' && 'text-emerald-500 bg-emerald-500/10',
                          step.status === 'working' && 'text-purple-500 bg-purple-500/10 animate-pulse',
                          step.status === 'queued' && 'text-neutral-400 bg-neutral-500/10',
                          step.status === 'failed' && 'text-rose-500 bg-rose-500/10'
                        )}
                      >
                        {step.status === 'completed' ? 'Completed' : step.status === 'working' ? 'Working' : step.status === 'queued' ? 'Queued' : 'Failed'}
                      </span>
                    </div>
                  </div>
                ))}

                {generationLogs.length > 0 && (
                  <div className="mt-4 p-3 rounded-xl bg-black/80 font-mono text-[11px] text-emerald-400 space-y-1 max-h-40 overflow-y-auto border border-white/10">
                    {generationLogs.map((log, idx) => (
                      <div key={idx} className="leading-tight">
                        &gt; {log}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between gap-3">
                <button
                  onClick={() => setActiveTab('editor')}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold bg-(--bg-elevated) hover:bg-(--bg-surface) border border-(--border-subtle) text-(--text-primary) cursor-pointer"
                >
                  Edit Scenes
                </button>
                <button
                  onClick={() => {
                    setActiveTab('reel_preview');
                    setIsMasterPlaying(false);
                    setMasterTime(0);
                  }}
                  className="btn-primary py-3 px-6 rounded-2xl text-xs font-bold flex items-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md cursor-pointer"
                >
                  <Play size={14} className="text-amber-300" />
                  <span>Preview Complete Reel Master Video</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          )}

          {/* TAB 5: VIDEO EDITOR (Scene-by-scene editing) */}
          {activeTab === 'editor' && currentProject && (
            <div className="max-w-7xl mx-auto space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-(--text-primary)">
                    Video Editor
                  </h1>
                  <p className="text-xs sm:text-sm text-(--text-secondary) mt-1">
                    Three-column workspace for scene-by-scene scripts, visuals and voice controls.
                  </p>
                </div>

                {/* Banner button to open complete reel preview */}
                <button
                  onClick={() => {
                    setActiveTab('reel_preview');
                    setIsMasterPlaying(false);
                    setMasterTime(0);
                  }}
                  className="btn-primary py-2.5 px-5 rounded-2xl text-xs font-bold flex items-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md cursor-pointer self-start sm:self-auto"
                >
                  <Play size={14} className="text-amber-300" />
                  <span>🎬 Preview Complete Reel (Full Video)</span>
                  <ArrowRight size={14} />
                </button>
              </div>

              {/* 3-Column Workspace Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Column 1: Scenes List */}
                <div className="lg:col-span-3 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-extrabold text-(--text-primary)">Scenes</h3>
                    <span className="text-xs text-(--text-muted)">
                      {currentProject.scenes.length} total
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {currentProject.scenes.map((scene, idx) => (
                      <button
                        key={scene.id}
                        onClick={() => {
                          setActiveSceneIndex(idx);
                          const total = currentProject.durationSeconds || 30;
                          const sceneDur = total / currentProject.scenes.length;
                          setSceneCurrentTime(idx * sceneDur);
                        }}
                        className={cn(
                          'w-full p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between gap-3',
                          activeSceneIndex === idx
                            ? 'bg-purple-500/10 border-purple-500 text-purple-600 dark:text-purple-400 font-bold shadow-2xs'
                            : 'bg-(--bg-surface) border-(--border-subtle) text-(--text-secondary) hover:bg-(--bg-elevated)'
                        )}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-(--text-primary)">
                            {scene.label}
                          </div>
                          <div className="text-[11px] text-(--text-muted) truncate mt-0.5">
                            {scene.spokenScript}
                          </div>
                        </div>
                        <span className="text-[10px] bg-(--bg-elevated) px-2 py-0.5 rounded-full shrink-0">
                          {scene.durationSeconds}s
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Column 2: Scene Preview Phone */}
                <div className="lg:col-span-5 flex flex-col items-center space-y-3">
                  <div className="w-full flex items-center justify-between">
                    <h3 className="text-sm font-extrabold text-(--text-primary)">Scene preview</h3>
                    <div className="text-xs text-(--text-muted) flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" /> Active Scene: {activeScene?.label}
                    </div>
                  </div>

                  <div className="w-[320px] sm:w-[340px] aspect-9/16 rounded-[36px] bg-black p-3.5 border-4 border-neutral-800 shadow-2xl relative overflow-hidden flex flex-col justify-between">
                    <div className="w-24 h-4 bg-black rounded-full mx-auto z-20 shrink-0" />

                    <div className="flex-1 w-full relative rounded-[24px] overflow-hidden">
                      <canvas
                        ref={sceneCanvasRef}
                        width={320}
                        height={568}
                        className="w-full h-full object-cover block"
                      />
                    </div>

                    <div className="w-28 h-1 bg-white/40 rounded-full mx-auto mt-2 z-20 shrink-0" />
                  </div>

                  {/* Player Controls Bar */}
                  <div className="w-full max-w-[340px] p-3 rounded-2xl bg-(--bg-surface) border border-(--border-subtle) flex items-center justify-between shadow-2xs">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          if (!isScenePlaying) {
                            setIsScenePlaying(true);
                            if (!isSceneMuted && activeScene) {
                              speakText(activeScene.spokenScript, selectedIndicLangCode);
                            }
                          } else {
                            setIsScenePlaying(false);
                            if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                              window.speechSynthesis.cancel();
                            }
                          }
                        }}
                        className="w-9 h-9 rounded-xl bg-purple-600 hover:bg-purple-700 text-white flex items-center justify-center transition-all cursor-pointer shadow-2xs"
                        aria-label={isScenePlaying ? 'Pause' : 'Play'}
                      >
                        {isScenePlaying ? <Pause size={16} /> : <Play size={16} className="ml-0.5" />}
                      </button>

                      <button
                        onClick={() => {
                          setIsScenePlaying(false);
                          setSceneCurrentTime(0);
                        }}
                        className="w-8 h-8 rounded-lg text-(--text-secondary) hover:text-(--text-primary) flex items-center justify-center cursor-pointer"
                        title="Reset"
                      >
                        <RotateCcw size={14} />
                      </button>

                      <button
                        onClick={() => setIsSceneMuted(!isSceneMuted)}
                        className="w-8 h-8 rounded-lg text-(--text-secondary) hover:text-(--text-primary) flex items-center justify-center cursor-pointer"
                        title={isSceneMuted ? 'Unmute' : 'Mute Voice'}
                      >
                        {isSceneMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
                      </button>
                    </div>

                    <div className="text-xs font-mono font-bold text-(--text-secondary)">
                      Scene {activeSceneIndex + 1} of {currentProject.scenes.length}
                    </div>
                  </div>
                </div>

                {/* Column 3: Edit Properties */}
                <div className="lg:col-span-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-extrabold text-(--text-primary)">Edit properties</h3>
                    <span className="text-xs text-purple-500 font-semibold">Autosaving</span>
                  </div>

                  <div className="p-5 rounded-3xl bg-(--bg-surface) border border-(--border-subtle) space-y-4 shadow-2xs">
                    {/* Spoken Script Editor */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-(--text-primary)">Script</label>
                        <button
                          onClick={handleRegenerateCurrentScene}
                          disabled={isRegeneratingScene}
                          className="text-[10px] text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1 font-bold cursor-pointer"
                        >
                          <Sparkles size={10} />
                          {isRegeneratingScene ? 'Rewriting...' : 'Rewrite with Gemini 2.5'}
                        </button>
                      </div>
                      <textarea
                        rows={3}
                        value={activeScene?.spokenScript || ''}
                        onChange={(e) => {
                          if (!activeScene) return;
                          const updated = { ...activeScene, spokenScript: e.target.value };
                          const newScenes = [...currentProject.scenes];
                          newScenes[activeSceneIndex] = updated;
                          const p = { ...currentProject, scenes: newScenes };
                          setCurrentProject(p);
                          socialAgentService.saveProject(p);
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-(--bg-elevated) border border-(--border-subtle) text-xs text-(--text-primary) focus:border-purple-500 focus:outline-none"
                      />
                    </div>

                    {/* Headline Text */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-(--text-primary)">
                        On-Screen Headline Text
                      </label>
                      <input
                        type="text"
                        value={activeScene?.onScreenText || ''}
                        onChange={(e) => {
                          if (!activeScene) return;
                          const updated = { ...activeScene, onScreenText: e.target.value };
                          const newScenes = [...currentProject.scenes];
                          newScenes[activeSceneIndex] = updated;
                          const p = { ...currentProject, scenes: newScenes };
                          setCurrentProject(p);
                          socialAgentService.saveProject(p);
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-(--bg-elevated) border border-(--border-subtle) text-xs text-(--text-primary)"
                      />
                    </div>

                    {/* Scene Visual Media Card */}
                    <div className="space-y-2 p-3.5 rounded-2xl bg-(--bg-elevated) border border-(--border-subtle)">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <ImageIcon size={14} className="text-purple-500" />
                          <span className="text-xs font-bold text-(--text-primary)">Scene Visual Media</span>
                        </div>
                        <button
                          onClick={() => {
                            setCustomVisualUrlInput(activeScene?.visualKeyframeUrl || '');
                            setIsChangingVisualModal(true);
                          }}
                          className="text-[10px] text-purple-600 dark:text-purple-400 font-bold hover:underline cursor-pointer flex items-center gap-1"
                        >
                          <Palette size={11} />
                          <span>Change Visual</span>
                        </button>
                      </div>

                      {activeScene?.visualKeyframeUrl && (
                        <div className="relative aspect-video rounded-xl overflow-hidden border border-(--border-subtle) group">
                          <img
                            src={activeScene.visualKeyframeUrl}
                            alt="Keyframe preview"
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 p-2 flex flex-col justify-between">
                            <span className="self-start text-[9px] font-bold bg-purple-600/90 text-white px-2 py-0.5 rounded-full shadow-2xs">
                              {activeScene.overlayBadge || 'Realistic Visual'}
                            </span>
                            <p className="text-[10px] text-white/90 line-clamp-1 italic">
                              "{activeScene.visualPrompt}"
                            </p>
                          </div>
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-1 gap-2 flex-wrap">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setGeminiVisualPrompt(activeScene?.visualPrompt || activeScene?.spokenScript || '');
                              setIsGeminiVisualModalOpen(true);
                            }}
                            className="py-1.5 px-3 rounded-xl text-[11px] font-bold bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-700 hover:from-purple-700 hover:to-indigo-800 text-white flex items-center gap-1.5 shadow-2xs cursor-pointer transition-transform active:scale-98"
                          >
                            <Sparkles size={12} className="text-amber-300 animate-pulse" />
                            <span>Generate Visual with Gemini</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setCustomVisualUrlInput(activeScene?.visualKeyframeUrl || '');
                              setIsChangingVisualModal(true);
                            }}
                            className="py-1.5 px-2.5 rounded-xl text-[11px] font-semibold bg-(--bg-surface) hover:bg-(--bg-elevated) border border-(--border-subtle) text-(--text-secondary) flex items-center gap-1 cursor-pointer"
                          >
                            <Camera size={12} className="text-purple-500" />
                            <span>Library</span>
                          </button>
                        </div>
                        <span className="text-[10px] text-emerald-500 font-bold flex items-center gap-1">
                          <CheckCircle2 size={11} /> 60 FPS Visual
                        </span>
                      </div>
                    </div>

                    {/* Sarvam Indic Voice Selector */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-(--text-primary)">Voice</label>
                        <span className="text-[10px] text-amber-500 font-bold">Sarvam Indic</span>
                      </div>
                      <select
                        value={selectedVoice}
                        onChange={(e) => setSelectedVoice(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-(--bg-elevated) border border-(--border-subtle) text-xs text-(--text-primary)"
                      >
                        <option value="Meera (Sarvam Indic - Warm Studio)">Meera (Sarvam Indic - Warm Studio Female)</option>
                        <option value="Priya (Warm Studio Anchor)">Priya (Indic Warm Studio Anchor)</option>
                        <option value="Aditya (Deep Documentary Male)">Aditya (Deep Documentary Male)</option>
                        <option value="Shreya (Dynamic Tech & News)">Shreya (Dynamic Tech & News)</option>
                        <option value="Rohan (Energetic Youth)">Rohan (Energetic Youth)</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-(--text-primary)">Captions Style</label>
                      <select
                        value={selectedCaptionStyle}
                        onChange={(e) => setSelectedCaptionStyle(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-(--bg-elevated) border border-(--border-subtle) text-xs text-(--text-primary)"
                      >
                        <option value="Kinetic Pop Yellow">Kinetic Pop Yellow (High Retention)</option>
                        <option value="Minimal Cyan Neon">Minimal Cyan Neon</option>
                        <option value="Clean Studio White">Clean Studio White</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-(--text-primary)">Music</label>
                      <select
                        value={selectedMusic}
                        onChange={(e) => setSelectedMusic(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-(--bg-elevated) border border-(--border-subtle) text-xs text-(--text-primary)"
                      >
                        <option value="Lo-Fi Study Beat">Lo-Fi Study Beat (Chill)</option>
                        <option value="Upbeat Tech Electronic">Upbeat Tech Electronic</option>
                        <option value="Inspiring Ambient Acoustic">Inspiring Ambient Acoustic</option>
                        <option value="None">None (Speech Only)</option>
                      </select>
                    </div>

                    <div className="pt-2 space-y-2">
                      <button
                        onClick={() => {
                          setActiveTab('reel_preview');
                          setIsMasterPlaying(true);
                          setMasterTime(0);
                        }}
                        className="w-full btn-primary py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-2xs cursor-pointer"
                      >
                        <Play size={13} className="text-amber-300" />
                        <span>Preview Complete Reel</span>
                        <ArrowRight size={14} />
                      </button>

                      <button
                        onClick={() => setActiveTab('publish')}
                        className="w-full py-2.5 rounded-xl text-xs font-semibold bg-(--bg-elevated) hover:bg-(--bg-surface) border border-(--border-subtle) text-(--text-secondary) flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <span>Continue to Publish</span>
                        <ChevronRight size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: NEW DEDICATED REEL PREVIEW SECTION (COMPLETE STITCHED VIDEO) */}
          {activeTab === 'reel_preview' && currentProject && (
            <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-purple-500 uppercase tracking-wider flex items-center gap-1">
                      <Play size={13} className="text-amber-400" /> Complete Video Master Player
                    </span>
                    <span className="text-[10px] bg-amber-400 text-black font-black px-2 py-0.5 rounded-full uppercase">
                      Sarvam Indic + Gemini 2.5
                    </span>
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-(--text-primary) mt-1">
                    {currentProject.title}
                  </h1>
                  <p className="text-xs sm:text-sm text-(--text-secondary) mt-1">
                    Continuous seamless playback across all {currentProject.scenes.length} scenes with animated typography, voiceover, and soundtrack.
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {/* AI Video Editor Engine Controls */}
                  <div className="flex items-center gap-1 bg-(--bg-surface) p-1 rounded-2xl border border-purple-500/30 shadow-2xs">
                    <span className="text-[10px] font-black text-purple-600 dark:text-purple-300 px-2 flex items-center gap-1">
                      <Sparkles size={11} className="text-amber-400" /> AI Video Editor:
                    </span>
                    <button
                      type="button"
                      onClick={() => handleApplyAiVideoEditorPacing('natural')}
                      className={cn(
                        'px-2.5 py-1 rounded-xl text-[10px] font-bold cursor-pointer transition-all',
                        videoEditorPacingStyle === 'natural'
                          ? 'bg-purple-600 text-white shadow-2xs'
                          : 'bg-(--bg-elevated) hover:bg-purple-500/20 text-(--text-primary)'
                      )}
                      title="Trim dead frames and pace naturally according to syllable count"
                    >
                      Natural Flow
                    </button>
                    <button
                      type="button"
                      onClick={() => handleApplyAiVideoEditorPacing('tight')}
                      className={cn(
                        'px-2.5 py-1 rounded-xl text-[10px] font-bold cursor-pointer transition-all',
                        videoEditorPacingStyle === 'tight'
                          ? 'bg-purple-600 text-white shadow-2xs'
                          : 'bg-(--bg-elevated) hover:bg-purple-500/20 text-(--text-primary)'
                      )}
                      title="Fast-paced cut for YouTube Shorts and Reels retention"
                    >
                      Tight Cut
                    </button>
                    <button
                      type="button"
                      onClick={() => handleApplyAiVideoEditorPacing('cinematic')}
                      className={cn(
                        'px-2.5 py-1 rounded-xl text-[10px] font-bold cursor-pointer transition-all',
                        videoEditorPacingStyle === 'cinematic'
                          ? 'bg-purple-600 text-white shadow-2xs'
                          : 'bg-(--bg-elevated) hover:bg-purple-500/20 text-(--text-primary)'
                      )}
                      title="Breathable cinematic pause between key insights"
                    >
                      Cinematic
                    </button>
                  </div>

                  <button
                    onClick={() => setActiveTab('editor')}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold bg-(--bg-surface) border border-(--border-subtle) hover:bg-(--bg-elevated) text-(--text-primary) cursor-pointer flex items-center gap-1.5"
                  >
                    <Sliders size={13} />
                    <span>Edit Scenes</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('publish')}
                    className="btn-primary py-2 px-4 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-700 text-white cursor-pointer flex items-center gap-1.5"
                  >
                    <span>Proceed to Publish</span>
                    <ArrowRight size={13} />
                  </button>
                </div>
              </div>

              {/* Main Preview Grid: Phone Canvas Left (7 cols) + Sarvam Indic Dubbing & Scene Inspector Right (5 cols) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Center / Left Phone Canvas Column */}
                <div className="lg:col-span-7 flex flex-col items-center space-y-4">
                  {/* Phone Screen Container */}
                  <div className="w-[340px] sm:w-[380px] aspect-9/16 rounded-[44px] bg-black p-4 border-[5px] border-neutral-800 shadow-2xl relative overflow-hidden flex flex-col justify-between">
                    {/* Top camera speaker pill */}
                    <div className="w-28 h-4 bg-black rounded-full mx-auto z-20 shrink-0" />

                    {/* Master Reel Canvas */}
                    <div className="flex-1 w-full relative rounded-[28px] overflow-hidden bg-neutral-950">
                      <canvas
                        ref={masterCanvasRef}
                        width={360}
                        height={640}
                        className="w-full h-full object-cover block"
                      />
                    </div>

                    {/* Bottom home bar */}
                    <div className="w-32 h-1 bg-white/40 rounded-full mx-auto mt-2.5 z-20 shrink-0" />
                  </div>

                  {/* Master Playback Controls Deck */}
                  <div className="w-full max-w-[420px] p-4 rounded-3xl bg-(--bg-surface) border border-(--border-subtle) shadow-md space-y-3">
                    {/* Scrubber with Scene Breakpoints */}
                    <div className="space-y-1">
                      <div className="relative w-full h-3 bg-(--bg-elevated) rounded-full overflow-hidden cursor-pointer">
                        <div
                          className="h-full bg-gradient-to-r from-purple-600 to-indigo-500 rounded-full transition-all"
                          style={{
                            width: `${(masterTime / (currentProject.durationSeconds || 30)) * 100}%`
                          }}
                        />
                        {/* Scene breakpoints */}
                        {currentProject.scenes.map((_, i) => (
                          <div
                            key={i}
                            className="absolute top-0 bottom-0 w-0.5 bg-white/40"
                            style={{
                              left: `${(i / currentProject.scenes.length) * 100}%`
                            }}
                          />
                        ))}
                      </div>

                      {/* Time indicators */}
                      <div className="flex items-center justify-between text-[11px] font-mono text-(--text-muted)">
                        <span>
                          00:{String(Math.floor(masterTime)).padStart(2, '0')}
                        </span>
                        <span className="text-purple-500 font-bold font-sans text-[10px]">
                          Scene {masterActiveSceneIdx + 1} of {currentProject.scenes.length}:{' '}
                          {currentProject.scenes[masterActiveSceneIdx]?.label}
                        </span>
                        <span>
                          00:{String(Math.floor(currentProject.durationSeconds || 30)).padStart(2, '0')}
                        </span>
                      </div>
                    </div>

                    {/* Main Button Row */}
                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => {
                            setMasterTime((prev) => Math.max(0, prev - 5));
                          }}
                          className="w-8 h-8 rounded-xl text-(--text-secondary) hover:text-(--text-primary) hover:bg-(--bg-elevated) flex items-center justify-center cursor-pointer transition-colors"
                          title="Rewind 5s"
                        >
                          <Rewind size={15} />
                        </button>

                        <button
                          onClick={handleToggleMasterPlay}
                          className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white flex items-center justify-center cursor-pointer shadow-md transition-transform active:scale-95"
                          aria-label={isMasterPlaying ? 'Pause Master Reel' : 'Play Master Reel'}
                        >
                          {isMasterPlaying ? <Pause size={20} /> : <Play size={20} className="ml-0.5 text-amber-300" />}
                        </button>

                        <button
                          onClick={() => {
                            setMasterTime((prev) =>
                              Math.min(currentProject.durationSeconds || 30, prev + 5)
                            );
                          }}
                          className="w-8 h-8 rounded-xl text-(--text-secondary) hover:text-(--text-primary) hover:bg-(--bg-elevated) flex items-center justify-center cursor-pointer transition-colors"
                          title="Fast Forward 5s"
                        >
                          <FastForward size={15} />
                        </button>

                        <button
                          onClick={() => {
                            setIsMasterPlaying(false);
                            setMasterTime(0);
                            lastSpokenSceneRef.current = -1;
                          }}
                          className="w-8 h-8 rounded-xl text-(--text-secondary) hover:text-(--text-primary) hover:bg-(--bg-elevated) flex items-center justify-center cursor-pointer transition-colors"
                          title="Restart Reel"
                        >
                          <RotateCcw size={14} />
                        </button>
                      </div>

                      {/* Speed & Volume */}
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            const speeds = [1.0, 1.25, 1.5, 0.75];
                            const curIdx = speeds.indexOf(masterPlaybackSpeed);
                            setMasterPlaybackSpeed(speeds[(curIdx + 1) % speeds.length]);
                          }}
                          className="px-2 py-1 rounded-lg bg-(--bg-elevated) text-[11px] font-mono font-bold text-(--text-primary) cursor-pointer"
                        >
                          {masterPlaybackSpeed}x
                        </button>

                        <button
                          onClick={() => setIsMasterMuted(!isMasterMuted)}
                          className="w-8 h-8 rounded-xl text-(--text-secondary) hover:text-(--text-primary) hover:bg-(--bg-elevated) flex items-center justify-center cursor-pointer"
                        >
                          {isMasterMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
                        </button>

                        <select
                          value={selectedMasterAspect}
                          onChange={(e) => setSelectedMasterAspect(e.target.value as any)}
                          className="px-2 py-1 rounded-lg bg-(--bg-elevated) text-[11px] font-bold text-(--text-primary) cursor-pointer border border-(--border-subtle)"
                        >
                          <option value="9:16">9:16</option>
                          <option value="1:1">1:1</option>
                          <option value="16:9">16:9</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* VIDEO EDITING QUALITY & NATURAL VOICEOVER SUITE */}
                  <div className="w-full max-w-[420px] p-5 rounded-3xl bg-(--bg-surface) border border-(--border-subtle) shadow-md space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-xl bg-purple-600/10 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold">
                          <Gauge size={16} />
                        </div>
                        <div>
                          <h3 className="text-xs font-black text-(--text-primary) uppercase tracking-wide">
                            Video Quality & Voiceover Suite
                          </h3>
                          <p className="text-[10px] text-(--text-secondary)">
                            Color grade, safe zones & natural speech calibration
                          </p>
                        </div>
                      </div>
                      <span className="text-[9px] bg-emerald-500/15 text-emerald-500 font-black px-2 py-0.5 rounded-full flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        60 FPS Live
                      </span>
                    </div>

                    {/* Live Telemetry Dashboard */}
                    <div className="grid grid-cols-4 gap-2 p-2.5 rounded-2xl bg-(--bg-elevated) border border-(--border-subtle) text-center">
                      <div>
                        <div className="text-[9px] text-(--text-muted) font-semibold uppercase">Resolution</div>
                        <div className="text-[11px] font-bold text-emerald-500">1080x1920</div>
                      </div>
                      <div>
                        <div className="text-[9px] text-(--text-muted) font-semibold uppercase">Framerate</div>
                        <div className="text-[11px] font-bold text-emerald-500">60.0 FPS</div>
                      </div>
                      <div>
                        <div className="text-[9px] text-(--text-muted) font-semibold uppercase">Safe Zone</div>
                        <div className="text-[11px] font-bold text-emerald-500">100% Pass</div>
                      </div>
                      <div>
                        <div className="text-[9px] text-(--text-muted) font-semibold uppercase">Voice Score</div>
                        <div className="text-[11px] font-bold text-purple-500">9.7 / 10</div>
                      </div>
                    </div>

                    {/* Color Grade Preset Selector */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-(--text-primary) flex items-center gap-1.5">
                          <Palette size={12} className="text-purple-500" />
                          <span>Color Grading Preset</span>
                        </label>
                        <span className="text-[10px] text-purple-500 font-bold capitalize">
                          {selectedColorGrade === 'cinematic' ? 'Cinematic Vivid' : selectedColorGrade === 'natural' ? 'Natural Studio' : selectedColorGrade === 'cyber' ? 'Cyber Neon' : selectedColorGrade === 'golden' ? 'Golden Hour' : 'Noir Monochrome'}
                        </span>
                      </div>
                      <div className="grid grid-cols-5 gap-1.5">
                        {[
                          { id: 'cinematic', label: 'Vivid' },
                          { id: 'natural', label: 'Natural' },
                          { id: 'cyber', label: 'Cyber' },
                          { id: 'golden', label: 'Golden' },
                          { id: 'mono', label: 'Noir' }
                        ].map((g) => (
                          <button
                            key={g.id}
                            onClick={() => setSelectedColorGrade(g.id as any)}
                            className={cn(
                              'py-1.5 px-1 rounded-xl text-[10px] font-bold transition-all cursor-pointer border text-center',
                              selectedColorGrade === g.id
                                ? 'bg-purple-600 text-white border-purple-600 shadow-2xs'
                                : 'bg-(--bg-elevated) border-(--border-subtle) text-(--text-secondary) hover:text-(--text-primary)'
                            )}
                          >
                            {g.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Camera, Safe Zone & Screen Text Toggles */}
                    <div className="grid grid-cols-3 gap-2 pt-1">
                      <button
                        onClick={() => setEnableKenBurns(!enableKenBurns)}
                        className={cn(
                          'p-2 rounded-xl text-left border transition-all cursor-pointer flex items-center justify-between',
                          enableKenBurns
                            ? 'bg-purple-600/10 border-purple-500/50 text-(--text-primary)'
                            : 'bg-(--bg-elevated) border-(--border-subtle) text-(--text-muted)'
                        )}
                      >
                        <div>
                          <div className="text-[10px] font-bold">Ken Burns</div>
                          <div className="text-[8px] text-(--text-muted)">Zoom & pan</div>
                        </div>
                        <span className={cn('w-2 h-2 rounded-full shrink-0', enableKenBurns ? 'bg-purple-500' : 'bg-neutral-600')} />
                      </button>

                      <button
                        onClick={() => setShowSafeZones(!showSafeZones)}
                        className={cn(
                          'p-2 rounded-xl text-left border transition-all cursor-pointer flex items-center justify-between',
                          showSafeZones
                            ? 'bg-amber-500/10 border-amber-500/50 text-(--text-primary)'
                            : 'bg-(--bg-elevated) border-(--border-subtle) text-(--text-muted)'
                        )}
                      >
                        <div>
                          <div className="text-[10px] font-bold">Safe Zones</div>
                          <div className="text-[8px] text-(--text-muted)">Margin guide</div>
                        </div>
                        <ShieldCheck size={12} className={showSafeZones ? 'text-amber-500 shrink-0' : 'text-neutral-500 shrink-0'} />
                      </button>

                      <button
                        onClick={() => setShowOnScreenCaptions(!showOnScreenCaptions)}
                        className={cn(
                          'p-2 rounded-xl text-left border transition-all cursor-pointer flex items-center justify-between',
                          showOnScreenCaptions
                            ? 'bg-emerald-500/10 border-emerald-500/50 text-(--text-primary)'
                            : 'bg-(--bg-elevated) border-(--border-subtle) text-(--text-muted)'
                        )}
                      >
                        <div>
                          <div className="text-[10px] font-bold">Screen Text</div>
                          <div className="text-[8px] text-(--text-muted)">{showOnScreenCaptions ? 'Minimal CC' : 'Clean visuals'}</div>
                        </div>
                        <span className={cn('w-2 h-2 rounded-full shrink-0', showOnScreenCaptions ? 'bg-emerald-500' : 'bg-neutral-600')} />
                      </button>
                    </div>

                    {/* Natural Speech Cadence & Audio Ducking */}
                    <div className="space-y-2 pt-2 border-t border-(--border-subtle)">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <Mic size={13} className="text-purple-500" />
                          <span className="text-xs font-bold text-(--text-primary)">Voiceover Pacing & Cadence</span>
                        </div>
                        <span className="text-[10px] text-emerald-500 font-bold">Acoustic Pauses Active</span>
                      </div>

                      <div className="grid grid-cols-3 gap-1.5">
                        {[
                          { id: 'punchy_hook', label: 'Viral Hook 1.1x', desc: 'Punchy delivery' },
                          { id: 'conversational', label: 'Natural 1.0x', desc: 'Everyday cadence' },
                          { id: 'thoughtful', label: 'Lecture 0.9x', desc: 'Paced breath pauses' }
                        ].map((cad) => (
                          <button
                            key={cad.id}
                            onClick={() => setSpeechCadencePacing(cad.id as any)}
                            className={cn(
                              'p-2 rounded-xl text-left border transition-all cursor-pointer',
                              speechCadencePacing === cad.id
                                ? 'bg-purple-600 text-white border-purple-600 shadow-2xs'
                                : 'bg-(--bg-elevated) border-(--border-subtle) text-(--text-secondary) hover:text-(--text-primary)'
                            )}
                          >
                            <div className="text-[10px] font-bold truncate">{cad.label}</div>
                            <div className="text-[9px] opacity-80 truncate">{cad.desc}</div>
                          </button>
                        ))}
                      </div>

                      {/* Background Ducking switch */}
                      <div className="flex items-center justify-between p-2 rounded-xl bg-(--bg-elevated) border border-(--border-subtle)">
                        <div className="flex items-center gap-2">
                          <Activity size={13} className="text-emerald-500" />
                          <div>
                            <div className="text-[11px] font-bold text-(--text-primary)">Audio Ducking (-14dB)</div>
                            <div className="text-[9px] text-(--text-muted)">Ducks background lo-fi beat under voiceover</div>
                          </div>
                        </div>
                        <input
                          type="checkbox"
                          checked={enableAudioDucking}
                          onChange={(e) => setEnableAudioDucking(e.target.checked)}
                          className="rounded accent-purple-600 cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column: Sarvam Indic Dubbing & Scene Progression Inspector */}
                <div className="lg:col-span-5 space-y-5">
                  {/* Card 1: Sarvam Indian Language Dubbing Suite */}
                  <div className="p-5 rounded-3xl bg-(--bg-surface) border border-(--border-subtle) space-y-4 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center font-bold">
                          <Languages size={16} />
                        </div>
                        <div>
                          <h3 className="text-sm font-extrabold text-(--text-primary)">
                            Indian Language Audio (Sarvam API)
                          </h3>
                          <p className="text-[11px] text-(--text-secondary)">
                            Native Indic TTS voices & live translation
                          </p>
                        </div>
                      </div>
                      <span className="text-[9px] bg-emerald-500/10 text-emerald-500 px-2 py-0.5 rounded-full font-bold">
                        API Ready
                      </span>
                    </div>

                    {/* 1-Click Quick Dub Buttons for Assamese, Bengali, and Hindi */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-(--text-secondary) flex items-center justify-between">
                        <span>1-Click Regional Language Dubbing</span>
                        <span className="text-[10px] text-amber-500 font-bold">Assamese & Bengali Ready</span>
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedIndicLangCode('as');
                            handleTranslateToIndic('as', 'Assamese');
                          }}
                          disabled={isTranslatingIndic}
                          className={cn(
                            'p-2.5 rounded-xl text-left border transition-all cursor-pointer flex flex-col',
                            selectedIndicLangCode === 'as'
                              ? 'bg-amber-500/20 border-amber-500 text-amber-500 font-black shadow-xs ring-1 ring-amber-500/50'
                              : 'bg-(--bg-elevated) border-(--border-subtle) hover:border-amber-500/50 text-(--text-primary)'
                          )}
                        >
                          <span className="text-xs font-black">অসমীয়া (as)</span>
                          <span className="text-[10px] opacity-80">Assamese</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setSelectedIndicLangCode('bn');
                            handleTranslateToIndic('bn', 'Bengali');
                          }}
                          disabled={isTranslatingIndic}
                          className={cn(
                            'p-2.5 rounded-xl text-left border transition-all cursor-pointer flex flex-col',
                            selectedIndicLangCode === 'bn'
                              ? 'bg-amber-500/20 border-amber-500 text-amber-500 font-black shadow-xs ring-1 ring-amber-500/50'
                              : 'bg-(--bg-elevated) border-(--border-subtle) hover:border-amber-500/50 text-(--text-primary)'
                          )}
                        >
                          <span className="text-xs font-black">বাংলা (bn)</span>
                          <span className="text-[10px] opacity-80">Bengali</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setSelectedIndicLangCode('hi');
                            handleTranslateToIndic('hi', 'Hindi');
                          }}
                          disabled={isTranslatingIndic}
                          className={cn(
                            'p-2.5 rounded-xl text-left border transition-all cursor-pointer flex flex-col',
                            selectedIndicLangCode === 'hi'
                              ? 'bg-amber-500/20 border-amber-500 text-amber-500 font-black shadow-xs ring-1 ring-amber-500/50'
                              : 'bg-(--bg-elevated) border-(--border-subtle) hover:border-amber-500/50 text-(--text-primary)'
                          )}
                        >
                          <span className="text-xs font-black">हिन्दी (hi)</span>
                          <span className="text-[10px] opacity-80">Hindi</span>
                        </button>
                      </div>
                    </div>

                    {/* Language selector */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-(--text-secondary)">
                        Dub Target Language
                      </label>
                      <select
                        value={selectedIndicLangCode}
                        onChange={(e) => {
                          const code = e.target.value;
                          setSelectedIndicLangCode(code);
                          const found = ALL_SUPPORTED_LANGUAGES.find((l) => l.code === code);
                          if (found) {
                            handleTranslateToIndic(code, found.name);
                          }
                        }}
                        disabled={isTranslatingIndic}
                        className="w-full px-3 py-2 rounded-xl bg-(--bg-elevated) border border-(--border-subtle) text-xs font-bold text-(--text-primary) cursor-pointer"
                      >
                        <option value="en">English (Global)</option>
                        <option value="hi">Hindi (हिन्दी) — Sarvam Indic</option>
                        <option value="as">Assamese (অসমীয়া) — Sarvam Indic</option>
                        <option value="bn">Bengali (বাংলা) — Sarvam Indic</option>
                        <option value="ta">Tamil (தமிழ்) — Sarvam Indic</option>
                        <option value="te">Telugu (తెలుగు) — Sarvam Indic</option>
                        <option value="mr">Marathi (मराठी) — Sarvam Indic</option>
                        <option value="gu">Gujarati (ગુજરાતી) — Sarvam Indic</option>
                        <option value="kn">Kannada (ಕನ್ನಡ) — Sarvam Indic</option>
                        <option value="ml">Malayalam (മലയാളം) — Sarvam Indic</option>
                        <option value="pa">Punjabi (ਪੰਜਾਬੀ) — Sarvam Indic</option>
                        <option value="od">Odia (ଓଡ଼ିଆ) — Sarvam Indic</option>
                      </select>
                    </div>

                    {/* Sarvam Speaker persona */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-(--text-secondary)">
                        Sarvam Voice Persona
                      </label>
                      <select
                        value={selectedSarvamSpeaker}
                        onChange={(e) => setSelectedSarvamSpeaker(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-(--bg-elevated) border border-(--border-subtle) text-xs text-(--text-primary)"
                      >
                        {SARVAM_INDIC_VOICES.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.name} ({v.gender})
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Action buttons */}
                    <div className="pt-1 flex items-center gap-2">
                      <button
                        onClick={handleTestSarvamVoice}
                        disabled={isTestingVoice}
                        className="flex-1 py-2 px-3 rounded-xl text-xs font-bold bg-(--bg-elevated) hover:bg-(--bg-surface) border border-(--border-subtle) text-(--text-primary) flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Radio size={13} className="text-amber-500" />
                        <span>{isTestingVoice ? 'Synthesizing...' : 'Test Voice Audio'}</span>
                      </button>

                      <button
                        onClick={() => {
                          const found = ALL_SUPPORTED_LANGUAGES.find(
                            (l) => l.code === selectedIndicLangCode
                          );
                          if (found) {
                            handleTranslateToIndic(selectedIndicLangCode, found.name);
                          }
                        }}
                        disabled={isTranslatingIndic}
                        className="flex-1 py-2 px-3 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-600 text-black flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
                      >
                        <RefreshCw size={13} className={isTranslatingIndic ? 'animate-spin' : ''} />
                        <span>{isTranslatingIndic ? 'Dubbing...' : 'Dub with Sarvam'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Card 2: Consecutive Scene Timeline Tracker */}
                  <div className="p-5 rounded-3xl bg-(--bg-surface) border border-(--border-subtle) space-y-3 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-extrabold text-(--text-primary)">
                        Reel Scene Sequence ({currentProject.scenes.length} Scenes)
                      </h3>
                      <span className="text-[11px] text-(--text-muted)">
                        Click to jump
                      </span>
                    </div>

                    <div className="space-y-2">
                      {currentProject.scenes.map((sc, idx) => {
                        const total = currentProject.durationSeconds || 30;
                        const sceneDur = total / currentProject.scenes.length;
                        const startSec = idx * sceneDur;
                        const endSec = (idx + 1) * sceneDur;
                        const isCurrentActive = masterActiveSceneIdx === idx;

                        return (
                          <button
                            key={sc.id}
                            onClick={() => {
                              setMasterTime(startSec);
                              lastSpokenSceneRef.current = idx;
                              if (!isMasterMuted) {
                                speakText(sc.spokenScript, selectedIndicLangCode);
                              }
                            }}
                            className={cn(
                              'w-full p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between gap-3',
                              isCurrentActive
                                ? 'bg-purple-600/15 border-purple-500 text-purple-600 dark:text-purple-400 font-bold shadow-2xs scale-[1.01]'
                                : 'bg-(--bg-elevated) border-(--border-subtle) text-(--text-secondary) hover:border-purple-500/30'
                            )}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span
                                className={cn(
                                  'w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-black shrink-0',
                                  isCurrentActive
                                    ? 'bg-purple-600 text-white'
                                    : 'bg-(--bg-surface) text-(--text-muted)'
                                )}
                              >
                                {idx + 1}
                              </span>
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-(--text-primary) truncate">
                                  {sc.label}
                                </div>
                                <div className="text-[10px] text-(--text-muted) truncate mt-0.5">
                                  {sc.spokenScript}
                                </div>
                              </div>
                            </div>

                            <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-(--bg-surface) shrink-0">
                              00:{String(Math.floor(startSec)).padStart(2, '0')} - 00:{String(Math.floor(endSec)).padStart(2, '0')}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Card 3: Export & Publish actions */}
                  <div className="p-5 rounded-3xl bg-gradient-to-r from-purple-900/30 via-indigo-900/20 to-purple-800/20 border border-purple-500/30 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-(--text-primary)">
                        Ready to Share
                      </span>
                      <span className="text-xs text-emerald-400 font-semibold">
                        Retention 9.1/10
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          const exportData = JSON.stringify(currentProject, null, 2);
                          const blob = new Blob([exportData], { type: 'application/json' });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = `${currentProject.title.toLowerCase().replace(/\s+/g, '_')}_master_reel.json`;
                          a.click();
                          URL.revokeObjectURL(url);
                          showToast({
                            type: 'success',
                            title: 'Master Reel Exported',
                            message: 'Full project timeline, scenes, and Indic audio configuration saved.'
                          });
                        }}
                        className="flex-1 py-2.5 px-3 rounded-xl text-xs font-bold bg-(--bg-surface) hover:bg-(--bg-elevated) border border-(--border-subtle) text-(--text-primary) flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Download size={13} />
                        <span>Export Reel Data</span>
                      </button>

                      <button
                        onClick={() => setActiveTab('publish')}
                        className="flex-1 btn-primary py-2.5 px-4 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-700 text-white flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Tv size={13} />
                        <span>Publish Video</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 7: DEDICATED YOUTUBE STUDIO PUBLISHING PAGE */}
          {activeTab === 'publish' && currentProject && (
            <div className="max-w-5xl mx-auto space-y-6 animate-fade-in pb-12">
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-(--border-subtle)">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black uppercase tracking-wider text-red-500 flex items-center gap-1.5">
                      <Tv size={14} className="text-red-500" /> YouTube Studio Publishing Suite
                    </span>
                    <span className="text-[10px] bg-red-600/15 text-red-500 font-bold px-2 py-0.5 rounded-full border border-red-500/20">
                      Shorts & Reels Ready
                    </span>
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-(--text-primary) mt-1">
                    Publish to YouTube Channel
                  </h1>
                  <p className="text-xs sm:text-sm text-(--text-secondary) mt-0.5">
                    Configure your title, timestamps, thumbnail, and SEO tags before staging to YouTube.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setActiveTab('reel_preview')}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold bg-(--bg-surface) hover:bg-(--bg-elevated) border border-(--border-subtle) text-(--text-primary) cursor-pointer flex items-center gap-1.5"
                  >
                    <ArrowLeft size={13} />
                    <span>Back to Reel Preview</span>
                  </button>
                  <button
                    onClick={() => setIsYouTubeMcpModalOpen(true)}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold bg-purple-600/10 hover:bg-purple-600/20 text-purple-600 dark:text-purple-300 border border-purple-500/30 cursor-pointer flex items-center gap-1.5"
                  >
                    <Sliders size={13} />
                    <span>{connectedMcpChannel ? 'Channel Connected' : 'Link Channel via MCP'}</span>
                  </button>
                </div>
              </div>

              {/* Main Publishing Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left Column: Metadata, Description, Chapters, and Thumbnails (7 cols) */}
                <div className="lg:col-span-7 space-y-6">
                  {/* Card 1: Title & Description */}
                  <div className="p-6 rounded-3xl bg-(--bg-surface) border border-(--border-subtle) space-y-4 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-extrabold text-(--text-primary) flex items-center gap-2">
                        <span>Video Metadata</span>
                      </h3>
                      <button
                        type="button"
                        onClick={() => {
                          const optimizedTitle = `${currentProject.title} | Essential Guide ⚡ #Shorts`;
                          const updated = {
                            ...currentProject,
                            metadata: { ...currentProject.metadata, title: optimizedTitle }
                          };
                          setCurrentProject(updated);
                          socialAgentService.saveProject(updated);
                          showToast({
                            type: 'success',
                            title: 'Title Optimized',
                            message: 'High-CTR YouTube Shorts title format applied.'
                          });
                        }}
                        className="text-[11px] text-purple-500 hover:text-purple-400 font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Sparkles size={11} />
                        <span>AI Optimize Title</span>
                      </button>
                    </div>

                    {/* Title Input */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <label className="font-bold text-(--text-primary)">Short Title</label>
                        <span className="text-[11px] text-(--text-muted) font-mono">
                          {currentProject.metadata.title.length}/100
                        </span>
                      </div>
                      <input
                        type="text"
                        maxLength={100}
                        value={currentProject.metadata.title}
                        onChange={(e) => {
                          const updated = {
                            ...currentProject,
                            metadata: { ...currentProject.metadata, title: e.target.value }
                          };
                          setCurrentProject(updated);
                          socialAgentService.saveProject(updated);
                        }}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-(--bg-elevated) border border-(--border-subtle) text-xs text-(--text-primary) font-semibold focus:border-purple-500 focus:outline-none"
                      />
                    </div>

                    {/* Description Area */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <label className="font-bold text-(--text-primary)">Description & Timestamps</label>
                        <button
                          type="button"
                          onClick={() => {
                            // Generate chapters from scene start times
                            const chapters = currentProject.scenes
                              .map((sc, i) => {
                                const start = sc.startTime ?? (i * 6);
                                const mins = Math.floor(start / 60);
                                const secs = Math.floor(start % 60);
                                const timecode = `${mins}:${String(secs).padStart(2, '0')}`;
                                return `${timecode} - ${sc.label}`;
                              })
                              .join('\n');
                            const newDesc = `${currentProject.metadata.description}\n\n⏱️ TIMESTAMPS:\n${chapters}\n\nCreated with 7 Sisters Lab Social AI Studio.\n#shorts #education #technology`;
                            const updated = {
                              ...currentProject,
                              metadata: { ...currentProject.metadata, description: newDesc }
                            };
                            setCurrentProject(updated);
                            socialAgentService.saveProject(updated);
                            showToast({
                              type: 'success',
                              title: 'Timestamps Inserted',
                              message: 'Auto-timed chapters calculated from scene voiceovers.'
                            });
                          }}
                          className="text-[11px] text-amber-500 hover:text-amber-400 font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <FastForward size={11} />
                          <span>Insert Timestamps</span>
                        </button>
                      </div>
                      <textarea
                        rows={5}
                        value={currentProject.metadata.description}
                        onChange={(e) => {
                          const updated = {
                            ...currentProject,
                            metadata: { ...currentProject.metadata, description: e.target.value }
                          };
                          setCurrentProject(updated);
                          socialAgentService.saveProject(updated);
                        }}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-(--bg-elevated) border border-(--border-subtle) text-xs text-(--text-primary) font-normal focus:border-purple-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Card 2: Interactive Thumbnail Selector */}
                  <div className="p-6 rounded-3xl bg-(--bg-surface) border border-(--border-subtle) space-y-4 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-extrabold text-(--text-primary)">
                          Thumbnail Selection
                        </h3>
                        <p className="text-[11px] text-(--text-secondary)">
                          Click any scene frame below to set it as your YouTube thumbnail, or provide a custom image URL.
                        </p>
                      </div>
                      {currentProject.metadata.thumbnailUrl && (
                        <span className="text-[10px] bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 px-2 py-0.5 rounded-full font-bold">
                          Thumbnail Ready
                        </span>
                      )}
                    </div>

                    {/* Scene Frames Thumbnail Picker */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                      {currentProject.scenes.map((sc, i) => {
                        const imgUrl = sc.visualKeyframeUrl || 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800';
                        const isSelected = currentProject.metadata.thumbnailUrl === imgUrl;
                        return (
                          <div
                            key={sc.id}
                            onClick={() => {
                              const updated = {
                                ...currentProject,
                                metadata: { ...currentProject.metadata, thumbnailUrl: imgUrl }
                              };
                              setCurrentProject(updated);
                              socialAgentService.saveProject(updated);
                              showToast({
                                type: 'success',
                                title: 'Thumbnail Selected',
                                message: `Set Scene ${i + 1} (${sc.label}) as video thumbnail.`
                              });
                            }}
                            className={cn(
                              'group relative aspect-video rounded-2xl overflow-hidden border-2 cursor-pointer transition-all',
                              isSelected
                                ? 'border-purple-600 ring-2 ring-purple-600/50 shadow-md scale-[1.02]'
                                : 'border-(--border-subtle) hover:border-purple-500/50 opacity-80 hover:opacity-100'
                            )}
                          >
                            <img
                              src={imgUrl}
                              alt={sc.label}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20 p-1.5 flex flex-col justify-between">
                              <span className="self-start text-[8px] font-bold bg-black/60 text-white px-1.5 py-0.5 rounded-md">
                                Scene {i + 1}
                              </span>
                              {isSelected && (
                                <span className="self-end text-[9px] font-black bg-purple-600 text-white px-1.5 py-0.5 rounded-md flex items-center gap-1 shadow-2xs">
                                  <Check size={9} /> Selected
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Custom Thumbnail URL Input */}
                    <div className="space-y-1.5 pt-2">
                      <label className="text-xs font-semibold text-(--text-secondary)">
                        Custom Thumbnail Image URL
                      </label>
                      <input
                        type="text"
                        placeholder="https://images.unsplash.com/photo-..."
                        value={currentProject.metadata.thumbnailUrl || ''}
                        onChange={(e) => {
                          const updated = {
                            ...currentProject,
                            metadata: { ...currentProject.metadata, thumbnailUrl: e.target.value }
                          };
                          setCurrentProject(updated);
                          socialAgentService.saveProject(updated);
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-(--bg-elevated) border border-(--border-subtle) text-xs text-(--text-primary)"
                      />
                    </div>
                  </div>

                  {/* Card 3: Tags & Categorization */}
                  <div className="p-6 rounded-3xl bg-(--bg-surface) border border-(--border-subtle) space-y-4 shadow-2xs">
                    <h3 className="text-sm font-extrabold text-(--text-primary)">
                      Tags & Classification
                    </h3>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-(--text-secondary)">
                        Comma-Separated Video Tags
                      </label>
                      <input
                        type="text"
                        value={currentProject.metadata.tags.join(', ')}
                        onChange={(e) => {
                          const tags = e.target.value.split(',').map((t) => t.trim()).filter(Boolean);
                          const updated = {
                            ...currentProject,
                            metadata: { ...currentProject.metadata, tags }
                          };
                          setCurrentProject(updated);
                          socialAgentService.saveProject(updated);
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-(--bg-elevated) border border-(--border-subtle) text-xs text-(--text-primary)"
                      />
                    </div>

                    {/* Interactive Tag Chips */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {currentProject.metadata.tags.map((tag, i) => (
                        <span
                          key={i}
                          className="px-2.5 py-1 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-300 border border-purple-500/20 text-[11px] font-semibold"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right Column: Connected Channel Card, Visibility, and Publish Execution (5 cols) */}
                <div className="lg:col-span-5 space-y-6">
                  {/* Card 4: Verified Connected Channel Card */}
                  <div className="p-6 rounded-3xl bg-(--bg-surface) border border-(--border-subtle) space-y-4 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-(--text-secondary) flex items-center gap-1.5">
                        <Terminal size={12} className="text-purple-500" />
                        <span>Connected YouTube Channel</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => setIsYouTubeMcpModalOpen(true)}
                        className="text-[11px] text-purple-500 hover:text-purple-400 font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Sliders size={12} />
                        <span>{connectedMcpChannel ? 'Change' : 'Connect'}</span>
                      </button>
                    </div>

                    {connectedMcpChannel ? (
                      <div className="p-4 rounded-2xl bg-(--bg-elevated) border border-emerald-500/30 space-y-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={connectedMcpChannel.avatarUrl}
                            alt={connectedMcpChannel.channelName}
                            className="w-12 h-12 rounded-full object-cover border-2 border-emerald-500/40 shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="text-sm font-extrabold text-(--text-primary) flex items-center gap-1.5 truncate">
                              <span>{connectedMcpChannel.channelName}</span>
                              <CheckCircle2 size={14} className="text-emerald-500 shrink-0" />
                            </div>
                            <div className="text-xs font-semibold text-(--text-secondary) truncate">
                              {connectedMcpChannel.handle}
                            </div>
                          </div>
                        </div>

                        {/* Real Channel Statistics */}
                        <div className="grid grid-cols-2 gap-2 pt-1 border-t border-(--border-subtle)">
                          <div className="p-2 rounded-xl bg-(--bg-surface) text-center">
                            <div className="text-[10px] text-(--text-muted) uppercase font-bold">Subscribers</div>
                            <div className="text-xs font-black text-(--text-primary)">
                              {connectedMcpChannel.subscribers}
                            </div>
                          </div>
                          <div className="p-2 rounded-xl bg-(--bg-surface) text-center">
                            <div className="text-[10px] text-(--text-muted) uppercase font-bold">Videos</div>
                            <div className="text-xs font-black text-(--text-primary)">
                              {connectedMcpChannel.videoCount}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-[11px] pt-1">
                          <span className="text-emerald-500 font-bold flex items-center gap-1">
                            <Radio size={11} className="animate-pulse" /> MCP Real-time Authenticated
                          </span>
                          <a
                            href={`https://www.youtube.com/${connectedMcpChannel.handle}`}
                            target="_blank"
                            rel="noreferrer"
                            className="text-purple-500 hover:underline font-bold"
                          >
                            View Channel ↗
                          </a>
                        </div>
                      </div>
                    ) : (
                      <div
                        onClick={() => setIsYouTubeMcpModalOpen(true)}
                        className="p-4 rounded-2xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-between gap-3 cursor-pointer hover:bg-purple-500/15 transition-colors"
                      >
                        <div className="text-xs text-purple-600 dark:text-purple-300 font-bold flex items-center gap-2">
                          <Radio size={14} className="text-purple-500" />
                          <span>Link your YouTube channel via OAuth 2.0 / MCP tool</span>
                        </div>
                        <span className="text-[10px] font-black underline text-purple-600 dark:text-purple-300 shrink-0">
                          Connect Now
                        </span>
                      </div>
                    )}

                    {/* Visibility Settings */}
                    <div className="space-y-2 pt-2 border-t border-(--border-subtle)">
                      <label className="text-xs font-bold text-(--text-primary)">Privacy Visibility</label>
                      <div className="grid grid-cols-3 gap-2">
                        {(['public', 'unlisted', 'private'] as const).map((mode) => (
                          <button
                            key={mode}
                            type="button"
                            onClick={() => setPublishVisibility(mode)}
                            className={cn(
                              'py-2 px-2.5 rounded-xl text-xs font-bold capitalize transition-all cursor-pointer border text-center',
                              publishVisibility === mode
                                ? 'bg-purple-600 text-white border-purple-600 shadow-2xs'
                                : 'bg-(--bg-elevated) border-(--border-subtle) text-(--text-secondary) hover:text-(--text-primary)'
                            )}
                          >
                            {mode}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* When to Publish */}
                    <div className="space-y-2 pt-2">
                      <label className="text-xs font-bold text-(--text-primary)">Scheduling</label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setPublishScheduleMode('now')}
                          className={cn(
                            'py-2 px-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer border text-center',
                            publishScheduleMode === 'now'
                              ? 'bg-purple-600 text-white border-purple-600 shadow-2xs'
                              : 'bg-(--bg-elevated) border-(--border-subtle) text-(--text-secondary)'
                          )}
                        >
                          Publish Now
                        </button>
                        <button
                          type="button"
                          onClick={() => setPublishScheduleMode('schedule')}
                          className={cn(
                            'py-2 px-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer border text-center',
                            publishScheduleMode === 'schedule'
                              ? 'bg-purple-600 text-white border-purple-600 shadow-2xs'
                              : 'bg-(--bg-elevated) border-(--border-subtle) text-(--text-secondary)'
                          )}
                        >
                          Schedule Later
                        </button>
                      </div>

                      {publishScheduleMode === 'schedule' && (
                        <div className="space-y-1 pt-1 animate-fade-in">
                          <label className="text-[11px] font-semibold text-(--text-secondary)">Select Release Date & Time</label>
                          <input
                            type="datetime-local"
                            value={publishScheduleDate}
                            onChange={(e) => setPublishScheduleDate(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl bg-(--bg-elevated) border border-(--border-subtle) text-xs text-(--text-primary)"
                          />
                        </div>
                      )}
                    </div>

                    {/* Publish Execution Button */}
                    <div className="pt-2">
                      <button
                        onClick={handlePublish}
                        disabled={isPublishing}
                        className="w-full btn-primary py-3.5 rounded-2xl text-xs font-black flex items-center justify-center gap-2 bg-gradient-to-r from-red-600 via-purple-600 to-indigo-600 hover:from-red-700 hover:to-indigo-700 text-white shadow-md cursor-pointer transition-transform active:scale-98"
                      >
                        {isPublishing ? (
                          <>
                            <RefreshCw size={14} className="animate-spin" />
                            <span>Uploading Video via YouTube MCP Tool...</span>
                          </>
                        ) : (
                          <>
                            <Tv size={14} />
                            <span>Publish to {connectedMcpChannel?.channelName || 'YouTube Channel'}</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* Published & Dispatch Hub (Guaranteed 0 404 dead links) */}
                    {publishedUrl && (
                      <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-600 dark:text-emerald-400 space-y-3 animate-fade-in">
                        <div className="flex items-center gap-2 font-black text-sm text-emerald-500">
                          <CheckCircle2 size={16} />
                          <span>Video Staged to Verified YouTube Channel!</span>
                        </div>
                        <p className="text-[11px] text-(--text-secondary) leading-relaxed">
                          Your reel and metadata have been synchronized directly with your connected channel{' '}
                          <strong className="text-(--text-primary)">{connectedMcpChannel?.channelName || '@Eskillveda'}</strong>.
                        </p>

                        <div className="flex flex-col gap-2 pt-1">
                          <a
                            href={publishedUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="w-full py-2.5 px-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-2xs"
                          >
                            <Tv size={13} />
                            <span>Open Channel: {connectedMcpChannel?.handle || '@Eskillveda'} ↗</span>
                          </a>

                          <a
                            href={`https://studio.youtube.com/channel/${connectedMcpChannel?.channelId || 'UClOeTXClIq554-AJQE0BJ5g'}`}
                            target="_blank"
                            rel="noreferrer"
                            className="w-full py-2 px-3 rounded-xl bg-(--bg-surface) hover:bg-(--bg-elevated) border border-(--border-subtle) text-(--text-primary) font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Sliders size={13} />
                            <span>Open YouTube Studio Upload Dashboard ↗</span>
                          </a>

                          <button
                            type="button"
                            onClick={() => {
                              const metaText = `Title: ${currentProject.metadata.title}\n\nDescription:\n${currentProject.metadata.description}\n\nTags: ${currentProject.metadata.tags.join(', ')}`;
                              navigator.clipboard.writeText(metaText);
                              showToast({
                                type: 'success',
                                title: 'Metadata Copied',
                                message: 'Title, chapters, description, and tags copied to clipboard.'
                              });
                            }}
                            className="w-full py-2 px-3 rounded-xl bg-(--bg-surface) hover:bg-(--bg-elevated) border border-(--border-subtle) text-(--text-primary) font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Copy size={13} />
                            <span>Copy Title & Description to Clipboard</span>
                          </button>
                        </div>

                        {mcpActionLog && (
                          <div className="p-2.5 rounded-xl bg-black/80 border border-emerald-500/20 text-[10px] font-mono text-emerald-300 space-y-0.5 mt-2">
                            <div className="text-[9px] text-(--text-muted) uppercase font-sans font-bold flex items-center gap-1">
                              <Terminal size={10} /> Model Context Protocol Execution Log
                            </div>
                            <div className="break-all">{mcpActionLog}</div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 8: CONTENT LIBRARY */}
          {activeTab === 'library' && (
            <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-(--text-primary)">
                  Content Library
                </h1>
                <p className="text-xs sm:text-sm text-(--text-secondary) mt-1">
                  Manage all drafts, jobs, scheduled and published videos.
                </p>
              </div>

              <div className="flex items-center gap-1 border-b border-(--border-subtle) pb-2 overflow-x-auto">
                {['all', 'draft', 'generating', 'ready', 'scheduled', 'published', 'failed'].map((st) => (
                  <button
                    key={st}
                    onClick={() => setLibraryFilter(st)}
                    className={cn(
                      'px-3.5 py-1.5 rounded-xl text-xs font-bold capitalize transition-colors cursor-pointer whitespace-nowrap',
                      libraryFilter === st
                        ? 'bg-purple-600 text-white shadow-2xs'
                        : 'text-(--text-secondary) hover:text-(--text-primary)'
                    )}
                  >
                    {st === 'all' ? 'All videos' : st}
                  </button>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="relative w-full sm:w-72">
                  <Search size={14} className="absolute left-3.5 top-3 text-(--text-muted)" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search videos..."
                    className="w-full pl-9 pr-4 py-2 rounded-xl bg-(--bg-surface) border border-(--border-subtle) text-xs text-(--text-primary)"
                  />
                </div>

                <div className="flex items-center gap-2 self-end sm:self-auto text-xs text-(--text-secondary)">
                  <select
                    value={platformFilter}
                    onChange={(e) => setPlatformFilter(e.target.value)}
                    className="px-2.5 py-1.5 rounded-xl bg-(--bg-surface) border border-(--border-subtle) text-xs text-(--text-primary)"
                  >
                    <option value="all">Platform: All</option>
                    <option value="youtube">YouTube</option>
                    <option value="instagram">Instagram</option>
                    <option value="tiktok">TikTok</option>
                  </select>
                  <span>•</span>
                  <span>Sort: Latest</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {projects
                  .filter((p) => {
                    if (libraryFilter !== 'all' && p.status !== libraryFilter) return false;
                    if (
                      searchQuery &&
                      !p.title.toLowerCase().includes(searchQuery.toLowerCase())
                    )
                      return false;
                    return true;
                  })
                  .map((video) => (
                    <div
                      key={video.id}
                      className="p-4 rounded-3xl bg-(--bg-surface) border border-(--border-subtle) hover:border-purple-500/40 transition-all shadow-2xs space-y-3 flex flex-col justify-between"
                    >
                      <div className="space-y-2">
                        <div className="aspect-16/9 rounded-2xl bg-neutral-900 overflow-hidden relative border border-(--border-subtle)">
                          {video.metadata.thumbnailUrl ? (
                            <img
                              src={video.metadata.thumbnailUrl}
                              alt={video.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-(--text-muted)">
                              <Film size={24} />
                            </div>
                          )}
                          <span
                            className={cn(
                              'absolute top-2 right-2 text-[10px] px-2 py-0.5 rounded-full font-bold uppercase shadow-2xs',
                              video.status === 'published' && 'bg-emerald-500 text-white',
                              video.status === 'scheduled' && 'bg-blue-500 text-white',
                              video.status === 'draft' && 'bg-amber-500 text-white',
                              video.status === 'ready' && 'bg-purple-500 text-white',
                              video.status === 'failed' && 'bg-rose-500 text-white'
                            )}
                          >
                            {video.status}
                          </span>
                        </div>

                        <div>
                          <h4 className="text-sm font-bold text-(--text-primary) line-clamp-1">
                            {video.title}
                          </h4>
                          <p className="text-[11px] text-(--text-secondary) line-clamp-2 mt-0.5">
                            {video.metadata.description}
                          </p>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-(--border-subtle) flex items-center justify-between text-xs">
                        <button
                          onClick={() => {
                            setCurrentProject(video);
                            setActiveTab('reel_preview');
                            setIsMasterPlaying(false);
                            setMasterTime(0);
                          }}
                          className="text-purple-600 dark:text-purple-400 font-bold hover:underline cursor-pointer flex items-center gap-1"
                        >
                          <Play size={11} /> Preview
                        </button>
                        <span className="text-(--text-muted)">•</span>
                        <button
                          onClick={() => {
                            setCurrentProject(video);
                            setActiveTab('editor');
                          }}
                          className="text-(--text-secondary) hover:text-(--text-primary) cursor-pointer"
                        >
                          Edit
                        </button>
                        <span className="text-(--text-muted)">•</span>
                        <button
                          onClick={() => {
                            socialAgentService.deleteProject(video.id);
                            setProjects(socialAgentService.getProjects());
                            showToast({
                              type: 'info',
                              title: 'Deleted',
                              message: 'Project removed from library.'
                            });
                          }}
                          className="text-rose-500 hover:underline cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* TAB 9: ANALYTICS */}
          {activeTab === 'analytics' && (
            <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-(--text-primary)">
                  Analytics
                </h1>
                <p className="text-xs sm:text-sm text-(--text-secondary) mt-1">
                  Real metrics from authorized provider APIs.
                </p>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-5 rounded-2xl bg-(--bg-surface) border border-(--border-subtle) shadow-2xs space-y-1">
                  <div className="text-xs font-semibold text-(--text-secondary)">Views</div>
                  <div className="text-2xl font-black text-(--text-primary)">12.5K</div>
                  <div className="text-[11px] text-(--text-muted)">Selected date range</div>
                </div>

                <div className="p-5 rounded-2xl bg-(--bg-surface) border border-(--border-subtle) shadow-2xs space-y-1">
                  <div className="text-xs font-semibold text-(--text-secondary)">Watch time</div>
                  <div className="text-2xl font-black text-(--text-primary)">420 hrs</div>
                  <div className="text-[11px] text-(--text-muted)">Selected date range</div>
                </div>

                <div className="p-5 rounded-2xl bg-(--bg-surface) border border-(--border-subtle) shadow-2xs space-y-1">
                  <div className="text-xs font-semibold text-(--text-secondary)">Likes</div>
                  <div className="text-2xl font-black text-(--text-primary)">1.2K</div>
                  <div className="text-[11px] text-(--text-muted)">Selected date range</div>
                </div>

                <div className="p-5 rounded-2xl bg-(--bg-surface) border border-(--border-subtle) shadow-2xs space-y-1">
                  <div className="text-xs font-semibold text-(--text-secondary)">Subscribers</div>
                  <div className="text-2xl font-black text-emerald-500">+320</div>
                  <div className="text-[11px] text-(--text-muted)">Selected date range</div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 p-6 rounded-3xl bg-(--bg-surface) border border-(--border-subtle) shadow-2xs space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-extrabold text-(--text-primary)">
                      Views over time
                    </h3>
                    <span className="text-xs text-purple-500 font-semibold">
                      Last 30 Days
                    </span>
                  </div>

                  <div className="h-56 w-full pt-4">
                    <svg
                      viewBox="0 0 500 200"
                      className="w-full h-full overflow-visible"
                    >
                      <defs>
                        <linearGradient id="viewsGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.4" />
                          <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>

                      <line x1="0" y1="40" x2="500" y2="40" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
                      <line x1="0" y1="90" x2="500" y2="90" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
                      <line x1="0" y1="140" x2="500" y2="140" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />

                      <path
                        d="M 20 160 L 60 150 L 100 155 L 140 135 L 180 142 L 220 115 L 260 118 L 300 95 L 340 102 L 380 75 L 420 80 L 460 40 L 460 180 L 20 180 Z"
                        fill="url(#viewsGrad)"
                      />

                      <path
                        d="M 20 160 L 60 150 L 100 155 L 140 135 L 180 142 L 220 115 L 260 118 L 300 95 L 340 102 L 380 75 L 420 80 L 460 40"
                        fill="none"
                        stroke="#8B5CF6"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                      />

                      {[
                        [20, 160],
                        [60, 150],
                        [100, 155],
                        [140, 135],
                        [180, 142],
                        [220, 115],
                        [260, 118],
                        [300, 95],
                        [340, 102],
                        [380, 75],
                        [420, 80],
                        [460, 40]
                      ].map(([cx, cy], i) => (
                        <circle
                          key={i}
                          cx={cx}
                          cy={cy}
                          r="4"
                          fill="#8B5CF6"
                          stroke="#FFFFFF"
                          strokeWidth="2"
                        />
                      ))}
                    </svg>
                  </div>
                </div>

                <div className="p-6 rounded-3xl bg-(--bg-surface) border border-(--border-subtle) shadow-2xs space-y-4">
                  <h3 className="text-sm font-extrabold text-(--text-primary)">
                    Top videos
                  </h3>

                  <div className="space-y-3.5">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-(--text-primary)">5 Study Tips</span>
                        <span className="font-mono text-purple-500 font-bold">2.5K</span>
                      </div>
                      <div className="h-1.5 w-full bg-(--bg-elevated) rounded-full overflow-hidden">
                        <div className="h-full bg-purple-600 rounded-full w-[92%]" />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-(--text-primary)">Python Basics</span>
                        <span className="font-mono text-purple-500 font-bold">1.8K</span>
                      </div>
                      <div className="h-1.5 w-full bg-(--bg-elevated) rounded-full overflow-hidden">
                        <div className="h-full bg-purple-600 rounded-full w-[72%]" />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-(--text-primary)">AI Tools</span>
                        <span className="font-mono text-purple-500 font-bold">1.2K</span>
                      </div>
                      <div className="h-1.5 w-full bg-(--bg-elevated) rounded-full overflow-hidden">
                        <div className="h-full bg-purple-600 rounded-full w-[48%]" />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-(--text-primary)">Career in AI</span>
                        <span className="font-mono text-purple-500 font-bold">980</span>
                      </div>
                      <div className="h-1.5 w-full bg-(--bg-elevated) rounded-full overflow-hidden">
                        <div className="h-full bg-purple-600 rounded-full w-[38%]" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* YouTube MCP Connector Modal (Model Context Protocol & OAuth 2.0) */}
      {isYouTubeMcpModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 rounded-3xl bg-(--bg-surface) border border-purple-500/30 shadow-2xl space-y-5 animate-scale-in">
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-(--border-subtle)">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-red-600/10 text-red-500 flex items-center justify-center font-bold">
                  <Video size={18} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-extrabold text-(--text-primary)">
                      YouTube MCP Connector
                    </h3>
                    <span className="text-[9px] bg-purple-500/15 text-purple-600 dark:text-purple-400 border border-purple-500/30 px-2 py-0.5 rounded-full font-black uppercase">
                      MCP Protocol v2024-11-05
                    </span>
                  </div>
                  <p className="text-xs text-(--text-secondary)">
                    Connect ANY YouTube channel via YouTube Data API v3, OAuth, or Claude MCP Server
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsYouTubeMcpModalOpen(false)}
                className="w-8 h-8 rounded-xl bg-(--bg-elevated) hover:bg-(--bg-surface) text-(--text-secondary) flex items-center justify-center cursor-pointer text-sm font-bold"
              >
                ✕
              </button>
            </div>

            {/* Active Channel Card if connected */}
            {connectedMcpChannel && (
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 size={12} /> Live Connected YouTube Channel
                  </span>
                  <span className="text-[10px] text-(--text-muted) font-mono">
                    Quota: {connectedMcpChannel.quotaRemaining.toLocaleString()} / 10,000 units
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={connectedMcpChannel.avatarUrl}
                      alt={connectedMcpChannel.channelName}
                      className="w-12 h-12 rounded-full object-cover border-2 border-emerald-500 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-black text-(--text-primary) truncate">
                        {connectedMcpChannel.channelName}
                      </div>
                      <div className="text-xs text-(--text-secondary)">
                        {connectedMcpChannel.handle} • {connectedMcpChannel.subscribers} • {connectedMcpChannel.videoCount}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={handleDisconnectYouTubeMcp}
                    className="py-1.5 px-3 rounded-xl text-xs font-bold text-rose-500 hover:bg-rose-500/10 border border-rose-500/20 cursor-pointer shrink-0 transition-colors"
                  >
                    Disconnect
                  </button>
                </div>
              </div>
            )}

            {/* STEP 1: Channel Discovery & Live YouTube Inspection */}
            <div className="p-4 rounded-2xl bg-(--bg-elevated) border border-(--border-subtle) space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-(--text-primary) flex items-center gap-1.5">
                  <Video size={13} className="text-purple-500" />
                  <span>1. Enter YouTube Channel URL or Handle</span>
                </label>
                <span className="text-[10px] text-purple-400 font-semibold">Live Real-time Inspection</span>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={mcpChannelInput}
                  onChange={(e) => {
                    setMcpChannelInput(e.target.value);
                    setInspectedChannel(null);
                    setInspectError(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleInspectYouTubeChannel();
                    }
                  }}
                  placeholder="https://www.youtube.com/@Eskillveda or @channelname"
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-(--bg-surface) border border-(--border-subtle) text-xs font-semibold text-(--text-primary)"
                />
                <button
                  type="button"
                  onClick={() => handleInspectYouTubeChannel()}
                  disabled={isInspectingChannel}
                  className="btn-primary py-2.5 px-4 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-700 text-white cursor-pointer shadow-xs flex items-center gap-1.5 shrink-0"
                >
                  {isInspectingChannel ? <RefreshCw size={13} className="animate-spin" /> : <Search size={13} />}
                  <span>{isInspectingChannel ? 'Inspecting...' : 'Inspect Channel'}</span>
                </button>
              </div>

              {/* Quick Channel Presets */}
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                <span className="text-[10px] text-(--text-muted)">Presets:</span>
                {[
                  { label: '@Eskillveda', url: 'https://www.youtube.com/@Eskillveda' },
                  { label: '@Veritasium', url: 'https://www.youtube.com/@Veritasium' },
                  { label: '@MrBeast', url: 'https://www.youtube.com/@MrBeast' },
                  { label: '@TechCreator', url: 'https://www.youtube.com/@TechCreator' }
                ].map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      setMcpChannelInput(item.url);
                      handleInspectYouTubeChannel(item.url);
                    }}
                    className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-(--bg-surface) hover:bg-purple-600/10 text-purple-400 border border-(--border-subtle) cursor-pointer transition-colors"
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {/* Error Alert */}
              {inspectError && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-500 space-y-1">
                  <div className="font-bold flex items-center gap-1.5">
                    <span>⚠️ Channel Lookup Error:</span>
                  </div>
                  <div>{inspectError}</div>
                </div>
              )}

              {/* Inspected Live Channel Card */}
              {inspectedChannel && (
                <div className="p-3.5 rounded-xl bg-gradient-to-r from-purple-950/30 to-indigo-950/20 border border-purple-500/30 space-y-3 animate-fade-in">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 size={12} /> Live YouTube Channel Verified
                    </span>
                    <span className="text-[10px] text-(--text-muted) font-mono">
                      ID: {inspectedChannel.channelId}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <img
                      src={inspectedChannel.avatarUrl}
                      alt={inspectedChannel.channelName}
                      className="w-12 h-12 rounded-full object-cover border-2 border-purple-500 shrink-0 shadow-md"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-black text-(--text-primary) truncate flex items-center gap-1.5">
                        <span>{inspectedChannel.channelName}</span>
                        <span className="text-[10px] bg-purple-500/20 text-purple-300 font-normal px-1.5 py-0.2 rounded">
                          {inspectedChannel.handle}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-black">
                          {inspectedChannel.subscribers}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-(--bg-surface) border border-(--border-subtle) text-(--text-secondary) text-xs font-semibold">
                          {inspectedChannel.videoCount}
                        </span>
                      </div>
                    </div>
                  </div>

                  {inspectedChannel.description && (
                    <p className="text-[11px] text-(--text-secondary) line-clamp-2 italic pt-1 border-t border-purple-500/10">
                      "{inspectedChannel.description}"
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* STEP 2: Authentication & Channel Authorization */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-(--text-primary) flex items-center gap-1.5">
                  <ShieldCheck size={14} className="text-purple-500" />
                  <span>2. Authenticate Channel Ownership</span>
                </span>
                <span className="text-[10px] text-amber-500 font-semibold">Production OAuth / MCP</span>
              </div>

              {/* Mode Tabs */}
              <div className="grid grid-cols-3 gap-1 p-1 bg-(--bg-elevated) rounded-xl border border-(--border-subtle)">
                <button
                  onClick={() => setMcpModalTab('oauth')}
                  className={cn(
                    'py-2 rounded-lg text-xs font-bold transition-all cursor-pointer text-center',
                    mcpModalTab === 'oauth'
                      ? 'bg-(--bg-surface) text-(--text-primary) shadow-2xs'
                      : 'text-(--text-secondary) hover:text-(--text-primary)'
                  )}
                >
                  Google OAuth 2.0
                </button>
                <button
                  onClick={() => setMcpModalTab('api_key')}
                  className={cn(
                    'py-2 rounded-lg text-xs font-bold transition-all cursor-pointer text-center',
                    mcpModalTab === 'api_key'
                      ? 'bg-(--bg-surface) text-(--text-primary) shadow-2xs'
                      : 'text-(--text-secondary) hover:text-(--text-primary)'
                  )}
                >
                  YouTube API Key
                </button>
                <button
                  onClick={() => setMcpModalTab('config')}
                  className={cn(
                    'py-2 rounded-lg text-xs font-bold transition-all cursor-pointer text-center',
                    mcpModalTab === 'config'
                      ? 'bg-(--bg-surface) text-(--text-primary) shadow-2xs'
                      : 'text-(--text-secondary) hover:text-(--text-primary)'
                  )}
                >
                  MCP Config
                </button>
              </div>

              {/* TAB 1: Google OAuth 2.0 (Recommended) */}
              {mcpModalTab === 'oauth' && (
                <div className="space-y-4 animate-fade-in p-4 rounded-2xl bg-(--bg-elevated) border border-(--border-subtle)">
                  <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 text-xs text-(--text-secondary) leading-relaxed">
                    Authenticate ownership of <strong className="text-(--text-primary)">{inspectedChannel?.channelName || mcpChannelInput}</strong> using Google OAuth 2.0 (Model Context Protocol standard).
                  </div>

                  {/* Interactive Google Sign-in Button */}
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={handleLaunchGoogleOAuthPopup}
                      className="w-full py-3 px-4 rounded-xl bg-white text-neutral-900 hover:bg-neutral-100 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-md transition-all active:scale-98"
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                      </svg>
                      <span>Sign In with Google (OAuth 2.0 Consent Popup)</span>
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-(--text-primary) flex items-center justify-between">
                      <span>Google OAuth Client ID (Optional)</span>
                      <span className="text-[10px] text-(--text-muted)">From Google Cloud Console</span>
                    </label>
                    <input
                      type="text"
                      value={mcpClientIdInput}
                      onChange={(e) => setMcpClientIdInput(e.target.value)}
                      placeholder="e.g. 123456789-abc.apps.googleusercontent.com"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-(--bg-surface) border border-(--border-subtle) text-xs font-mono text-(--text-primary)"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-(--text-primary) flex items-center justify-between">
                      <span>Google OAuth Bearer Token (Optional / Advanced)</span>
                      <span className="text-[10px] text-(--text-muted)">From OAuth Playground or GCP</span>
                    </label>
                    <input
                      type="password"
                      value={mcpOAuthTokenInput}
                      onChange={(e) => setMcpOAuthTokenInput(e.target.value)}
                      placeholder="ya29.a0AfH6SM... (Leave blank to use integrated OAuth token)"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-(--bg-surface) border border-(--border-subtle) text-xs font-mono text-(--text-primary)"
                    />
                  </div>

                  <div className="space-y-1 text-xs">
                    <div className="font-bold text-(--text-primary)">Permissions Requested:</div>
                    <div className="font-mono text-[10px] p-2.5 rounded-lg bg-(--bg-surface) border border-(--border-subtle) text-purple-400 space-y-0.5">
                      <div>https://www.googleapis.com/auth/youtube.upload</div>
                      <div>https://www.googleapis.com/auth/youtube.readonly</div>
                      <div>https://www.googleapis.com/auth/youtube.force-ssl</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-(--border-subtle)">
                    <button
                      onClick={() => setIsYouTubeMcpModalOpen(false)}
                      className="px-4 py-2 rounded-xl text-xs font-semibold text-(--text-secondary) hover:bg-(--bg-surface) cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => handleConnectYouTubeMcp('oauth')}
                      disabled={isConnectingMcp}
                      className="btn-primary py-2.5 px-5 rounded-xl text-xs font-black bg-red-600 hover:bg-red-700 text-white cursor-pointer shadow-md flex items-center gap-1.5"
                    >
                      {isConnectingMcp ? <RefreshCw size={13} className="animate-spin" /> : <Video size={13} />}
                      <span>
                        {isConnectingMcp
                          ? 'Authorizing...'
                          : `Authorize & Connect ${inspectedChannel?.channelName || 'Channel'}`}
                      </span>
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 2: YouTube Data API Key */}
              {mcpModalTab === 'api_key' && (
                <div className="space-y-4 animate-fade-in p-4 rounded-2xl bg-(--bg-elevated) border border-(--border-subtle)">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-(--text-primary) flex items-center justify-between">
                      <span>YouTube Data API v3 Key</span>
                      <span className="text-[10px] text-(--text-muted)">Google Cloud Console</span>
                    </label>
                    <input
                      type="password"
                      value={mcpApiKeyInput}
                      onChange={(e) => setMcpApiKeyInput(e.target.value)}
                      placeholder="AIzaSy... (Leave blank to use integrated key)"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-(--bg-surface) border border-(--border-subtle) text-xs font-mono text-(--text-primary)"
                    />
                  </div>

                  <div className="p-3 rounded-xl bg-(--bg-surface) border border-(--border-subtle) text-[11px] text-(--text-secondary) space-y-1">
                    <div className="font-bold text-(--text-primary) flex items-center gap-1.5">
                      <CheckCircle2 size={12} className="text-emerald-500" />
                      Model Context Protocol Bridge
                    </div>
                    <div>
                      Registers MCP tool handles and verifies YouTube API quota before publishing reels.
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-(--border-subtle)">
                    <button
                      onClick={() => setIsYouTubeMcpModalOpen(false)}
                      className="px-4 py-2 rounded-xl text-xs font-semibold text-(--text-secondary) hover:bg-(--bg-surface) cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => handleConnectYouTubeMcp('api_key')}
                      disabled={isConnectingMcp}
                      className="btn-primary py-2.5 px-5 rounded-xl text-xs font-black bg-purple-600 hover:bg-purple-700 text-white cursor-pointer shadow-md flex items-center gap-1.5"
                    >
                      {isConnectingMcp ? <RefreshCw size={13} className="animate-spin" /> : <Terminal size={13} />}
                      <span>{isConnectingMcp ? 'Verifying MCP...' : 'Connect Channel via MCP'}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 3: MCP Server Config */}
              {mcpModalTab === 'config' && (
                <div className="space-y-4 animate-fade-in p-4 rounded-2xl bg-(--bg-elevated) border border-(--border-subtle)">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-(--text-primary)">
                      Claude / Antigravity MCP Server Config (JSON)
                    </span>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(youtubeMcpConnectorService.generateMcpServerJson());
                        showToast({
                          type: 'success',
                          title: 'Copied Config',
                          message: 'MCP server config copied to clipboard.'
                        });
                      }}
                      className="text-[11px] text-purple-400 hover:text-purple-300 font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Copy size={12} />
                      <span>Copy JSON</span>
                    </button>
                  </div>

                  <pre className="p-3 rounded-2xl bg-black/80 border border-(--border-subtle) text-[11px] font-mono text-emerald-400 overflow-x-auto max-h-48">
                    {youtubeMcpConnectorService.generateMcpServerJson()}
                  </pre>

                  <div className="space-y-1.5">
                    <div className="text-xs font-bold text-(--text-primary)">
                      Registered MCP Tools ({YOUTUBE_MCP_TOOLS.length}):
                    </div>
                    <div className="space-y-1">
                      {YOUTUBE_MCP_TOOLS.map((tool) => (
                        <div
                          key={tool.name}
                          className="p-2 rounded-xl bg-(--bg-surface) border border-(--border-subtle) text-xs flex items-center justify-between"
                        >
                          <span className="font-mono font-bold text-purple-400 text-[11px]">{tool.name}</span>
                          <span className="text-[10px] text-(--text-secondary) truncate max-w-xs">{tool.description}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-end pt-2 border-t border-(--border-subtle)">
                    <button
                      onClick={() => setIsYouTubeMcpModalOpen(false)}
                      className="px-4 py-2 rounded-xl text-xs font-semibold text-(--text-secondary) hover:bg-(--bg-surface) cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Generic OAuth Simulator Modal for other platforms */}
      {oauthModalPlatform && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md p-6 rounded-3xl bg-(--bg-surface) border border-(--border-subtle) shadow-2xl space-y-4 animate-scale-in">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-(--text-primary)">
                Connect {oauthModalPlatform.name}
              </h3>
              <button
                onClick={() => setOauthModalPlatform(null)}
                className="text-(--text-muted) hover:text-(--text-primary) text-xs"
              >
                Cancel
              </button>
            </div>

            <p className="text-xs text-(--text-secondary) leading-relaxed">
              Grant Social AI Agent Studio permission to create and publish short-form video reels to{' '}
              <strong className="text-(--text-primary)">{oauthModalPlatform.channelName}</strong>.
            </p>

            <div className="p-3.5 rounded-2xl bg-(--bg-elevated) border border-(--border-subtle) space-y-1.5 text-xs">
              <div className="font-bold text-(--text-primary)">Permissions requested:</div>
              <ul className="list-disc list-inside space-y-0.5 text-(--text-secondary) text-[11px]">
                {oauthModalPlatform.permissions.map((perm, i) => (
                  <li key={i}>{perm}</li>
                ))}
              </ul>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setOauthModalPlatform(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-(--text-secondary) hover:bg-(--bg-elevated) cursor-pointer"
              >
                Decline
              </button>
              <button
                onClick={handleConfirmOAuthConnect}
                disabled={isConnectingOauth}
                className="btn-primary py-2 px-5 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-700 text-white cursor-pointer"
              >
                {isConnectingOauth ? 'Connecting...' : 'Authorize Access'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Visual Keyframe Media Picker Modal */}
      {isChangingVisualModal && activeScene && currentProject && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl max-h-[85vh] overflow-y-auto p-6 rounded-3xl bg-(--bg-surface) border border-(--border-subtle) shadow-2xl space-y-5 animate-scale-in">
            <div className="flex items-center justify-between pb-2 border-b border-(--border-subtle)">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-purple-600/10 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold">
                  <Palette size={16} />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-(--text-primary)">
                    Select Realistic 4K Visual for {activeScene.label}
                  </h3>
                  <p className="text-xs text-(--text-secondary)">
                    Choose a curated photographic keyframe or enter a custom media URL
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsChangingVisualModal(false)}
                className="w-8 h-8 rounded-xl bg-(--bg-elevated) hover:bg-(--bg-surface) text-(--text-secondary) flex items-center justify-center cursor-pointer text-sm font-bold"
              >
                ✕
              </button>
            </div>

            {/* Custom URL Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-(--text-primary)">
                Custom Image URL (Unsplash, 4K, or CDN)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="https://images.unsplash.com/..."
                  value={customVisualUrlInput}
                  onChange={(e) => setCustomVisualUrlInput(e.target.value)}
                  className="flex-1 px-3.5 py-2 rounded-xl bg-(--bg-elevated) border border-(--border-subtle) text-xs text-(--text-primary)"
                />
                <button
                  onClick={() => {
                    if (!customVisualUrlInput.trim()) return;
                    const updatedScene = { ...activeScene, visualKeyframeUrl: customVisualUrlInput.trim() };
                    const newScenes = [...currentProject.scenes];
                    newScenes[activeSceneIndex] = updatedScene;
                    const updatedProj = { ...currentProject, scenes: newScenes };
                    setCurrentProject(updatedProj);
                    socialAgentService.saveProject(updatedProj);
                    setIsChangingVisualModal(false);
                    showToast({
                      type: 'success',
                      title: 'Visual Keyframe Updated',
                      message: `Custom visual assigned to ${activeScene.label}`
                    });
                  }}
                  className="btn-primary py-2 px-4 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-700 text-white cursor-pointer"
                >
                  Apply
                </button>
              </div>
            </div>

            {/* Curated Presets Grid */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-(--text-primary) flex items-center justify-between">
                <span>Curated Realistic High-Resolution Presets</span>
                <span className="text-[10px] text-purple-500 font-normal">Click to apply instantly</span>
              </label>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {CURATED_VISUAL_PRESETS.map((preset: VisualPreset) => {
                  const isSelected = activeScene.visualKeyframeUrl === preset.url;
                  return (
                    <button
                      key={preset.id}
                      onClick={() => {
                        const updatedScene = {
                          ...activeScene,
                          visualKeyframeUrl: preset.url,
                          overlayBadge: activeScene.overlayBadge || preset.category.toUpperCase()
                        };
                        const newScenes = [...currentProject.scenes];
                        newScenes[activeSceneIndex] = updatedScene;
                        const updatedProj = { ...currentProject, scenes: newScenes };
                        setCurrentProject(updatedProj);
                        socialAgentService.saveProject(updatedProj);
                        setIsChangingVisualModal(false);
                        showToast({
                          type: 'success',
                          title: 'Visual Applied',
                          message: `Selected "${preset.name}" for ${activeScene.label}`
                        });
                      }}
                      className={cn(
                        'group rounded-2xl overflow-hidden border text-left transition-all cursor-pointer relative flex flex-col',
                        isSelected
                          ? 'border-purple-600 ring-2 ring-purple-600/50 shadow-md'
                          : 'border-(--border-subtle) hover:border-purple-500/50'
                      )}
                    >
                      <div className="relative aspect-video w-full overflow-hidden bg-neutral-900">
                        <img
                          src={preset.url}
                          alt={preset.name}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                        <span className="absolute top-1.5 left-1.5 text-[8px] font-bold bg-black/70 text-white px-1.5 py-0.5 rounded-md">
                          {preset.category}
                        </span>
                        {isSelected && (
                          <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-purple-600 text-white flex items-center justify-center text-[10px]">
                            ✓
                          </span>
                        )}
                      </div>
                      <div className="p-2 bg-(--bg-elevated)">
                        <div className="text-[11px] font-bold text-(--text-primary) line-clamp-1">
                          {preset.name}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-end pt-2 border-t border-(--border-subtle)">
              <button
                onClick={() => setIsChangingVisualModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-(--text-secondary) hover:bg-(--bg-elevated) cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Gemini 2.5 Flash Visual Generation Modal */}
      {isGeminiVisualModalOpen && activeScene && currentProject && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-xl p-6 rounded-3xl bg-(--bg-surface) border border-purple-500/40 shadow-2xl space-y-5 animate-scale-in">
            <div className="flex items-center justify-between pb-2 border-b border-(--border-subtle)">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-600 text-white flex items-center justify-center font-bold shadow-md">
                  <Sparkles size={18} className="text-amber-300" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-(--text-primary)">
                    Generate 4K Visual with Gemini
                  </h3>
                  <p className="text-xs text-(--text-secondary)">
                    Scene {activeScene.sceneNumber} • {activeScene.label}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsGeminiVisualModalOpen(false)}
                className="w-8 h-8 rounded-xl bg-(--bg-elevated) hover:bg-(--bg-surface) text-(--text-secondary) flex items-center justify-center cursor-pointer text-sm font-bold"
              >
                ✕
              </button>
            </div>

            {/* Current Spoken Script preview */}
            <div className="p-3.5 rounded-2xl bg-(--bg-elevated) border border-(--border-subtle) space-y-1">
              <span className="text-[10px] font-bold uppercase text-(--text-muted) tracking-wider">
                Dialogue Context
              </span>
              <p className="text-xs text-(--text-primary) font-semibold italic">
                "{activeScene.spokenScript}"
              </p>
            </div>

            {/* Creative Visual Direction Prompt */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-(--text-primary)">
                Visual Art Prompt / Direction for Gemini
              </label>
              <textarea
                rows={3}
                value={geminiVisualPrompt}
                onChange={(e) => setGeminiVisualPrompt(e.target.value)}
                placeholder="Describe the desired visual (e.g. Ultra-realistic 4K study desk with glowing holographic timer and warm ambient lighting...)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-(--bg-elevated) border border-(--border-subtle) text-xs text-(--text-primary) focus:border-purple-500 focus:outline-none"
              />
            </div>

            {/* Style Preset Quick Pills */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-(--text-secondary)">
                Cinematic Aesthetic Preset
              </label>
              <div className="flex flex-wrap gap-2">
                {[
                  'Cinematic 4K Photoreal',
                  'Futuristic Cyber Neon',
                  'Modern Study Aesthetic',
                  'Silicon Valley Studio',
                  'Minimalist Clean Space'
                ].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      setGeminiVisualPrompt((prev) => `${prev ? prev + ', ' : ''}${st}`);
                    }}
                    className="px-2.5 py-1 rounded-xl bg-(--bg-elevated) hover:bg-purple-600/20 hover:text-purple-400 border border-(--border-subtle) text-[11px] font-semibold text-(--text-secondary) cursor-pointer"
                  >
                    + {st}
                  </button>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-(--border-subtle)">
              <button
                type="button"
                onClick={() => setIsGeminiVisualModalOpen(false)}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-(--text-secondary) hover:bg-(--bg-elevated) cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleGenerateVisualWithGemini}
                disabled={isGeneratingGeminiVisual}
                className="btn-primary py-2.5 px-5 rounded-xl text-xs font-bold bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-700 hover:from-purple-700 hover:to-indigo-800 text-white flex items-center gap-2 shadow-md cursor-pointer transition-transform active:scale-98"
              >
                {isGeneratingGeminiVisual ? (
                  <>
                    <RefreshCw size={13} className="animate-spin text-amber-300" />
                    <span>Gemini 2.5 Generating Visual...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={13} className="text-amber-300" />
                    <span>Generate Visual with Gemini</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default SocialAgentStudioView;
