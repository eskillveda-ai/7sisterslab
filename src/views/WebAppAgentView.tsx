import React, { useState, useEffect } from 'react';
import type { UserProfile, WebAppProject, WebAppLogo, WebAppCollage, CodingAgentOption } from '../types';
import { webAppAgentService, DEFAULT_CODING_AGENTS } from '../services/webAppAgentService';
import { authService } from '../services/authService';
import {
  Sparkles,
  Rocket,
  Layers,
  Code2,
  Globe,
  Database,
  ArrowRight,
  CheckCircle2,
  Plus,
  Trash2,
  ExternalLink,
  GitBranch,
  GitPullRequest,
  ShieldCheck,
  Smartphone,
  Tablet,
  Laptop,
  RotateCw,
  Terminal,
  FileText,
  Palette,
  Eye,
  Check,
  ChevronRight,
  Settings,
  Key,
  X,
  Cpu,
  Server,
  Box,
  Share2,
  Activity
} from 'lucide-react';

interface WebAppAgentViewProps {
  currentUser?: UserProfile | null;
  onOpenAuth?: () => void;
  selectedLanguage?: string;
}

export const WebAppAgentView: React.FC<WebAppAgentViewProps> = ({
  currentUser,
  onOpenAuth
}) => {
  // Navigation & Project selection
  const [projects, setProjects] = useState<WebAppProject[]>([]);
  const [activeProject, setActiveProject] = useState<WebAppProject | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isCreating, setIsCreating] = useState<boolean>(false);
  const [activeRightTab, setActiveRightTab] = useState<'canvas' | 'markdown' | 'logs'>('canvas');
  const [deviceMode, setDeviceMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');

  // New Project Form Inputs
  const [projectName, setProjectName] = useState<string>('');
  const [summaryIdea, setSummaryIdea] = useState<string>('');
  const [aiGenerating, setAiGenerating] = useState<boolean>(false);

  // Active phase in left console (1 to 6)
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [liveLogs, setLiveLogs] = useState<any[]>([]);

  // Step 2: Figma & Design subtabs
  const [designSubTab, setDesignSubTab] = useState<'collages' | 'figma'>('collages');
  const [figmaUrlInput, setFigmaUrlInput] = useState<string>('');

  // Step 3: Selected stitch screen for canvas inspection
  const [selectedScreenIndex, setSelectedScreenIndex] = useState<number>(0);

  // Step 4: Coding Agent Selection (Gemini 3.8 Flash Medium default)
  const [selectedAgentOption, setSelectedAgentOption] = useState<CodingAgentOption>(DEFAULT_CODING_AGENTS[0]);

  // Step 5: Microservices Sandbox Explorer tab
  const [sandboxTab, setSandboxTab] = useState<'ui' | 'backend' | 'api' | 'pr'>('ui');

  // Step 6: Live Sandbox interactive view tab
  const [sandboxLiveView, setSandboxLiveView] = useState<'home' | 'dashboard' | 'telemetry' | 'gateway'>('home');

  // Real MCP Cloud Credentials & Tool Authentication
  const [mcpStatus, setMcpStatus] = useState<any>(null);
  const [isCredentialsModalOpen, setIsCredentialsModalOpen] = useState<boolean>(false);
  const [githubTokenInput, setGithubTokenInput] = useState<string>(authService.getGitHubToken());
  const [vercelTokenInput, setVercelTokenInput] = useState<string>(authService.getVercelToken());
  const [isTestingCredentials, setIsTestingCredentials] = useState<boolean>(false);
  const [credentialFeedback, setCredentialFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [copiedNotification, setCopiedNotification] = useState<string | null>(null);

  // Load projects and MCP connection status on mount
  useEffect(() => {
    loadProjects();
    loadMcpStatus();
  }, [currentUser]);

  const loadMcpStatus = async () => {
    const status = await webAppAgentService.fetchMcpAuthStatus({
      githubToken: authService.getGitHubToken(),
      vercelToken: authService.getVercelToken(),
      googleToken: (currentUser as any)?.token
    });
    setMcpStatus(status);
  };

  const handleSaveCredentials = async () => {
    setIsTestingCredentials(true);
    setCredentialFeedback(null);
    try {
      authService.setGitHubToken(githubTokenInput);
      authService.setVercelToken(vercelTokenInput);

      const status = await webAppAgentService.fetchMcpAuthStatus({
        githubToken: githubTokenInput,
        vercelToken: vercelTokenInput,
        googleToken: (currentUser as any)?.token
      });
      setMcpStatus(status);

      const parts = [];
      if (status?.github?.connected) parts.push(`GitHub connected as @${status.github.login}`);
      else if (githubTokenInput) parts.push(`GitHub: Token saved (sandbox fallback)`);

      if (status?.vercel?.connected) parts.push(`Vercel connected as @${status.vercel.username}`);
      else if (vercelTokenInput) parts.push(`Vercel: Token saved (sandbox fallback)`);

      setCredentialFeedback({
        type: 'success',
        message: parts.length > 0 ? parts.join(' • ') : 'Credentials saved! Sandbox simulation active where tokens are empty.'
      });
    } catch (err: any) {
      setCredentialFeedback({ type: 'error', message: err.message || 'Failed to verify credentials.' });
    } finally {
      setIsTestingCredentials(false);
    }
  };

  const loadProjects = async () => {
    setIsLoading(true);
    const userId = currentUser?.id || 'guest';
    const list = await webAppAgentService.fetchProjects(userId);
    setProjects(list);
    setIsLoading(false);
  };

  const handleSelectProject = (project: WebAppProject) => {
    setActiveProject(project);
    setCurrentStep(project.current_step || 1);
    loadProjectLogs(project.id);
  };

  const loadProjectLogs = async (projId: string) => {
    const logs = await webAppAgentService.fetchAgentLogs(projId);
    setLiveLogs(logs);
  };

  // Phase 1: Create Project with AI Guidance (Gemini 3.6-Flash)
  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectName.trim() || !summaryIdea.trim()) return;

    setAiGenerating(true);
    try {
      const userId = currentUser?.id || 'guest';
      const created = await webAppAgentService.createProject(projectName, summaryIdea, userId);
      setProjects([created, ...projects]);
      setActiveProject(created);
      setCurrentStep(1);
      setIsCreating(false);
      setProjectName('');
      setSummaryIdea('');
      loadProjectLogs(created.id);
    } catch (err) {
      console.error(err);
    } finally {
      setAiGenerating(false);
    }
  };

  // Phase 1: Preview Logo in Right Canvas (Visual Inspection)
  const handlePreviewLogo = (logo: WebAppLogo) => {
    if (!activeProject) return;
    const updated = webAppAgentService.previewLogo(activeProject.id, logo);
    if (updated) setActiveProject({ ...updated });
  };

  // Phase 1: Approve Logo Gate -> Advances to Phase 2 (Web Page Design & Figma)
  const handleApproveLogo = async (logo: WebAppLogo) => {
    if (!activeProject) return;
    setAiGenerating(true);
    try {
      const updated = await webAppAgentService.approveLogo(activeProject.id, logo);
      setActiveProject({ ...updated });
      setCurrentStep(2);
      loadProjectLogs(activeProject.id);
    } finally {
      setAiGenerating(false);
    }
  };

  // Phase 2: Preview Collage in Right Canvas (Layout & Figma Inspector)
  const handlePreviewCollage = (collage: WebAppCollage) => {
    if (!activeProject) return;
    const updated = webAppAgentService.previewCollage(activeProject.id, collage);
    if (updated) setActiveProject({ ...updated });
  };

  // Phase 2: Approve Web Design Gate -> Advances to Phase 3 (Google Stitch)
  const handleApproveWebDesign = async (collage: WebAppCollage) => {
    if (!activeProject) return;
    setAiGenerating(true);
    try {
      const updated = await webAppAgentService.approveWebDesign(activeProject.id, collage, figmaUrlInput);
      setActiveProject({ ...updated });
      setCurrentStep(3);
      loadProjectLogs(activeProject.id);
    } finally {
      setAiGenerating(false);
    }
  };

  // Phase 3: Trigger Google Stitch Enhancement
  const handleRunStitchEnhance = async () => {
    if (!activeProject) return;
    setAiGenerating(true);
    try {
      const result = await webAppAgentService.runStitchEnhance(
        activeProject.id,
        currentUser?.email || 'developer@7sisterslabs.ai',
        (currentUser as any)?.token
      );
      setActiveProject({ ...result.project });
      loadProjectLogs(activeProject.id);
    } finally {
      setAiGenerating(false);
    }
  };

  // Phase 3: Approve Screens Gate -> Advances to Phase 4 (Coding Agent Selection)
  const handleProceedToCodingAgent = () => {
    if (!activeProject) return;
    setCurrentStep(4);
  };

  // Phase 4: Confirm Coding Agent -> Advances to Phase 5 (GitHub MCP & Microservices Sandbox)
  const handleSelectCodingAgent = async (agent: CodingAgentOption) => {
    if (!activeProject) return;
    setSelectedAgentOption(agent);
    setAiGenerating(true);
    try {
      const updated = await webAppAgentService.selectCodingAgent(activeProject.id, agent);
      setActiveProject({ ...updated });
      setCurrentStep(5);
      loadProjectLogs(activeProject.id);
      
      // Implement decoupled microservices architecture in sandbox
      const withMicro = await webAppAgentService.implementMicroservicesSandbox(
        activeProject.id,
        authService.getGitHubToken()
      );
      setActiveProject({ ...withMicro });
      loadProjectLogs(activeProject.id);
    } finally {
      setAiGenerating(false);
    }
  };

  // Phase 5: Re-trigger microservices generation if needed
  const handleImplementMicroservices = async () => {
    if (!activeProject) return;
    setAiGenerating(true);
    try {
      const updated = await webAppAgentService.implementMicroservicesSandbox(
        activeProject.id,
        authService.getGitHubToken()
      );
      setActiveProject({ ...updated });
      loadProjectLogs(activeProject.id);
    } finally {
      setAiGenerating(false);
    }
  };

  // Phase 5: Human-in-the-Loop PR Merge Gate -> Merges into develop & advances to Phase 6
  const handleApprovePR = async () => {
    if (!activeProject) return;
    setAiGenerating(true);
    try {
      const updated = await webAppAgentService.approvePullRequest(
        activeProject.id,
        'feature/microservices-arch',
        authService.getGitHubToken()
      );
      setActiveProject({ ...updated });
      setCurrentStep(6);
      loadProjectLogs(activeProject.id);
    } finally {
      setAiGenerating(false);
    }
  };

  // Phase 6: Vercel MCP Deploy Preview
  const handleDeployVercelPreview = async () => {
    if (!activeProject) return;
    setAiGenerating(true);
    try {
      const updated = await webAppAgentService.deployVercelPreview(
        activeProject.id,
        'develop',
        authService.getVercelToken()
      );
      setActiveProject({ ...updated });
      loadProjectLogs(activeProject.id);
    } finally {
      setAiGenerating(false);
    }
  };

  // Phase 6: Vercel Promote to Production Gate
  const handlePromoteToProduction = async () => {
    if (!activeProject) return;
    setAiGenerating(true);
    try {
      const updated = await webAppAgentService.promoteToProduction(
        activeProject.id,
        undefined,
        authService.getVercelToken()
      );
      setActiveProject({ ...updated });
      loadProjectLogs(activeProject.id);
    } finally {
      setAiGenerating(false);
    }
  };

  const handleDeleteProject = async (e: React.MouseEvent, projId: string) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this project?')) {
      await webAppAgentService.deleteProject(projId);
      setProjects(projects.filter(p => p.id !== projId));
      if (activeProject?.id === projId) {
        setActiveProject(null);
      }
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedNotification(label);
    setTimeout(() => setCopiedNotification(null), 2500);
  };

  // Format AI Markdown with rich symbols and syntax blocks
  const renderFormattedMarkdown = (markdown: string = '') => {
    const lines = markdown.split('\n');
    return lines.map((line, idx) => {
      if (line.startsWith('# ')) {
        return (
          <h1 key={idx} className="text-2xl font-black text-[#063B45] mt-4 mb-2 flex items-center gap-2 border-b border-gray-200 pb-2">
            {line.replace('# ', '')}
          </h1>
        );
      }
      if (line.startsWith('## ')) {
        return (
          <h2 key={idx} className="text-lg font-bold text-[#087E8B] mt-4 mb-1.5 flex items-center gap-1.5">
            {line.replace('## ', '')}
          </h2>
        );
      }
      if (line.startsWith('### ')) {
        return (
          <h3 key={idx} className="text-md font-semibold text-gray-800 mt-3 mb-1">
            {line.replace('### ', '')}
          </h3>
        );
      }
      if (line.startsWith('- ') || line.startsWith('* ')) {
        return (
          <li key={idx} className="ml-5 list-disc text-sm text-gray-700 my-0.5">
            {line.substring(2)}
          </li>
        );
      }
      if (line.startsWith('> ')) {
        return (
          <blockquote key={idx} className="border-l-4 border-[#087E8B] pl-3 py-1 my-2 bg-emerald-50 text-sm text-[#063B45] italic rounded-r">
            {line.substring(2)}
          </blockquote>
        );
      }
      if (line.startsWith('```')) {
        return (
          <div key={idx} className="font-mono text-xs bg-gray-900 text-emerald-400 p-2.5 rounded my-2 overflow-x-auto">
            {line.replace(/```[a-z]*/, '')}
          </div>
        );
      }
      return (
        <p key={idx} className="text-sm text-gray-600 my-1 leading-relaxed">
          {line}
        </p>
      );
    });
  };

  // Current previewed logo in Phase 1
  const currentLogoPreview: WebAppLogo | null =
    activeProject?.pending_logo_preview ||
    activeProject?.selected_logo ||
    (activeProject?.logos && activeProject.logos.length > 0 ? activeProject.logos[0] : null);

  // Current previewed collage in Phase 2
  const currentCollagePreview: WebAppCollage | null =
    activeProject?.pending_collage_preview ||
    activeProject?.selected_collage ||
    (activeProject?.collages && activeProject.collages.length > 0 ? activeProject.collages[0] : null);

  return (
    <div className="min-h-[calc(100vh-64px)] flex flex-col bg-[#F8FAFC]">
      {/* Platform Top Header Ribbon */}
      <div className="bg-white border-b border-gray-200 px-4 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#063B45] to-[#087E8B] flex items-center justify-center text-white shadow-md">
            <Rocket size={20} className="text-[#FFD166]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base lg:text-lg font-bold text-[#063B45]">
                Web App Agent Platform
              </h1>
              <span className="text-[10px] bg-[#087E8B]/10 text-[#087E8B] border border-[#087E8B]/20 font-bold px-2 py-0.5 rounded-full uppercase">
                6-Phase Engine
              </span>
            </div>
            <p className="text-xs text-gray-500">
              Autonomous & Human-in-the-Loop Web App Platform • Gemini 3.8 Flash Medium Default
            </p>
          </div>
        </div>

        {/* Live MCP Cloud Connections & Platform Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Google Auth Status */}
          {currentUser ? (
            <div className="flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-blue-800 border border-blue-200 rounded-full text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-blue-500"></span>
              <span>Google: {currentUser.name.split(' ')[0]}</span>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="flex items-center gap-1.5 px-3 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-full text-xs font-semibold transition-colors cursor-pointer"
              title="Sign In with Google for Stitch OAuth"
            >
              <span className="w-2 h-2 rounded-full bg-blue-400"></span>
              <span>Google Sign-In</span>
            </button>
          )}

          {/* GitHub MCP Connection Pill */}
          <button
            onClick={() => setIsCredentialsModalOpen(true)}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
              mcpStatus?.github?.connected
                ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                : 'bg-slate-100 text-slate-700 border-slate-300 hover:bg-slate-200'
            }`}
            title="Click to configure GitHub Personal Access Token"
          >
            <GitBranch size={13} className={mcpStatus?.github?.connected ? 'text-emerald-600' : 'text-slate-500'} />
            <span>
              {mcpStatus?.github?.connected ? `GitHub: @${mcpStatus.github.login}` : 'GitHub: Sandbox'}
            </span>
          </button>

          {/* Vercel MCP Connection Pill */}
          <button
            onClick={() => setIsCredentialsModalOpen(true)}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
              mcpStatus?.vercel?.connected
                ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                : 'bg-cyan-50 text-cyan-800 border-cyan-200 hover:bg-cyan-100'
            }`}
            title="Click to configure Vercel API Token"
          >
            <Globe size={13} className={mcpStatus?.vercel?.connected ? 'text-emerald-600' : 'text-cyan-600'} />
            <span>
              {mcpStatus?.vercel?.connected ? `Vercel: @${mcpStatus.vercel.username}` : 'Vercel: Preview'}
            </span>
          </button>

          {/* Neon DB Serverless Connection */}
          <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <Database size={13} />
            <span>Neon DB Active</span>
          </div>

          {/* Coding Agent Engine Switcher: Gemini 3.8 Flash (Default) or DeepSeek */}
          <div className="inline-flex items-center p-0.5 rounded-full bg-gray-100 border border-gray-300 text-xs font-semibold">
            <button
              onClick={() => {
                const geminiAgent = DEFAULT_CODING_AGENTS.find(a => a.id === 'gemini') || DEFAULT_CODING_AGENTS[0];
                setSelectedAgentOption(geminiAgent);
                if (activeProject) {
                  setActiveProject({ ...activeProject, selected_coding_agent: geminiAgent });
                }
              }}
              className={`px-2.5 py-1 rounded-full flex items-center gap-1 transition-all cursor-pointer ${
                selectedAgentOption.id === 'gemini'
                  ? 'bg-[#063B45] text-white shadow-2xs'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
              title="Gemini 3.8 Flash Medium (Active Default)"
            >
              <Sparkles size={12} className={selectedAgentOption.id === 'gemini' ? 'text-[#FFD166]' : 'text-[#087E8B]'} />
              <span>Gemini 3.8 Flash</span>
            </button>
            <button
              onClick={() => {
                const deepseekAgent = DEFAULT_CODING_AGENTS.find(a => a.id === 'deepseek') || DEFAULT_CODING_AGENTS[1];
                setSelectedAgentOption(deepseekAgent);
                if (activeProject) {
                  setActiveProject({ ...activeProject, selected_coding_agent: deepseekAgent });
                }
              }}
              className={`px-2.5 py-1 rounded-full flex items-center gap-1 transition-all cursor-pointer ${
                selectedAgentOption.id === 'deepseek'
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
              title="Switch Coding Agent to DeepSeek V3 / R1"
            >
              <Cpu size={12} className={selectedAgentOption.id === 'deepseek' ? 'text-cyan-200' : 'text-blue-600'} />
              <span>DeepSeek</span>
            </button>
          </div>

          {/* Tool Credentials Settings */}
          <button
            onClick={() => setIsCredentialsModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1 bg-gray-100 hover:bg-gray-200 text-[#063B45] rounded-full text-xs font-semibold border border-gray-300 transition-colors cursor-pointer"
            title="Configure GitHub and Vercel MCP Credentials"
          >
            <Settings size={13} />
            <span>MCP Credentials</span>
          </button>

          {activeProject && (
            <button
              onClick={() => setActiveProject(null)}
              className="px-3 py-1.5 text-xs font-semibold text-[#063B45] hover:bg-gray-100 rounded-lg transition-colors border border-gray-300 ml-1 cursor-pointer"
            >
              Dashboard
            </button>
          )}

          {!currentUser && (
            <button
              onClick={onOpenAuth}
              className="px-3 py-1.5 bg-[#063B45] text-white text-xs font-semibold rounded-lg hover:bg-[#087E8B] transition-colors shadow-xs cursor-pointer"
            >
              Sign In to Save
            </button>
          )}
        </div>
      </div>

      {/* Copied Notification Toast */}
      {copiedNotification && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#063B45] text-white px-4 py-2 rounded-xl shadow-xl text-xs font-bold flex items-center gap-2 animate-in fade-in slide-in-from-bottom-2">
          <Check size={14} className="text-[#FFD166]" />
          <span>Copied {copiedNotification} to clipboard!</span>
        </div>
      )}

      {/* Configure MCP Cloud Credentials Modal */}
      {isCredentialsModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-gray-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-[#063B45] text-white p-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-white/10 text-[#FFD166]">
                  <Key size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-base">MCP Cloud Tool Credentials</h3>
                  <p className="text-xs text-gray-300">Connect GitHub & Vercel for real deployment sync</p>
                </div>
              </div>
              <button
                onClick={() => setIsCredentialsModalOpen(false)}
                className="p-1.5 rounded-lg text-gray-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
              <div className="p-3.5 rounded-2xl bg-blue-50/70 border border-blue-200 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold">
                    G
                  </div>
                  <div>
                    <div className="font-bold text-blue-900">Google Social Authentication</div>
                    <div className="text-blue-700 text-[11px]">
                      {currentUser ? `Signed in as ${currentUser.email}` : 'Not signed in'}
                    </div>
                  </div>
                </div>
                {!currentUser ? (
                  <button
                    onClick={() => {
                      setIsCredentialsModalOpen(false);
                      onOpenAuth?.();
                    }}
                    className="btn-primary text-xs py-1 px-3 cursor-pointer"
                  >
                    Sign In
                  </button>
                ) : (
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full uppercase">
                    Authorized
                  </span>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label className="font-bold text-[#063B45] flex items-center gap-1.5">
                    <GitBranch size={14} className="text-[#087E8B]" />
                    <span>GitHub Personal Access Token (PAT)</span>
                  </label>
                  <a
                    href="https://github.com/settings/tokens/new?scopes=repo,read:user"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] text-[#087E8B] hover:underline flex items-center gap-1"
                  >
                    <span>Generate token</span>
                    <ExternalLink size={11} />
                  </a>
                </div>
                <input
                  type="password"
                  value={githubTokenInput}
                  onChange={(e) => setGithubTokenInput(e.target.value)}
                  placeholder="ghp_xxxxxxxxxxxxxxxxxxxx or github_pat_..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs font-mono outline-none focus:border-[#087E8B] bg-slate-50"
                />
                <p className="text-[10px] text-gray-500">
                  Requires <code>repo</code> scope to create real repositories and feature branches. Leave empty for high-fidelity sandbox simulation.
                </p>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label className="font-bold text-[#063B45] flex items-center gap-1.5">
                    <Globe size={14} className="text-[#087E8B]" />
                    <span>Vercel API Token</span>
                  </label>
                  <a
                    href="https://vercel.com/account/tokens"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] text-[#087E8B] hover:underline flex items-center gap-1"
                  >
                    <span>Create token</span>
                    <ExternalLink size={11} />
                  </a>
                </div>
                <input
                  type="password"
                  value={vercelTokenInput}
                  onChange={(e) => setVercelTokenInput(e.target.value)}
                  placeholder="Vercel personal access token..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs font-mono outline-none focus:border-[#087E8B] bg-slate-50"
                />
                <p className="text-[10px] text-gray-500">
                  Used by Vercel MCP Agent to deploy preview environments and promote to production.
                </p>
              </div>

              {credentialFeedback && (
                <div className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                  credentialFeedback.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-800 border border-red-200'
                }`}>
                  <CheckCircle2 size={15} />
                  <span>{credentialFeedback.message}</span>
                </div>
              )}
            </div>

            <div className="p-4 bg-gray-50 border-t border-gray-200 flex items-center justify-between">
              <button
                onClick={() => {
                  authService.clearGitHubToken();
                  authService.clearVercelToken();
                  setGithubTokenInput('');
                  setVercelTokenInput('');
                  loadMcpStatus();
                  setCredentialFeedback({ type: 'success', message: 'Credentials cleared. Sandbox mode active.' });
                }}
                className="text-xs text-red-600 hover:text-red-700 font-semibold cursor-pointer"
              >
                Clear All Tokens
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsCredentialsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-200 transition-colors cursor-pointer"
                >
                  Close
                </button>
                <button
                  onClick={handleSaveCredentials}
                  disabled={isTestingCredentials}
                  className="btn-primary text-xs py-2 px-4 shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {isTestingCredentials ? (
                    <>
                      <RotateCw size={13} className="animate-spin" />
                      <span>Verifying...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck size={14} />
                      <span>Save & Verify</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main View: Either Dashboard OR Dual Console Workspace */}
      {!activeProject ? (
        /* ==================== DASHBOARD VIEW ==================== */
        <div className="flex-1 max-w-7xl mx-auto w-full p-4 lg:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl font-bold text-[#063B45]">
                {currentUser ? `Welcome back, ${(currentUser.name || (currentUser as any).fullName || 'Builder').split(' ')[0]}` : 'Your Web Applications'}
              </h2>
              <p className="text-sm text-gray-500">
                Manage, design, and deploy full-stack decoupled microservices to Vercel with Neon DB.
              </p>
            </div>
            <button
              onClick={() => setIsCreating(true)}
              className="flex items-center gap-2 px-4 py-2.5 bg-[#063B45] hover:bg-[#087E8B] text-white rounded-xl font-semibold text-sm shadow-md transition-all cursor-pointer"
            >
              <Plus size={18} />
              <span>Create Project</span>
            </button>
          </div>

          {/* New Project Expansion */}
          {isCreating && (
            <div className="mb-8 bg-white border border-[#087E8B]/30 rounded-2xl p-6 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#063B45] via-[#087E8B] to-[#FFD166]"></div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Sparkles size={20} className="text-[#087E8B]" />
                  <h3 className="text-lg font-bold text-[#063B45]">
                    AI Guided Project Creation (Gemini 3.6-Flash)
                  </h3>
                </div>
                <button
                  onClick={() => setIsCreating(false)}
                  className="text-gray-400 hover:text-gray-600 text-sm font-bold"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleCreateProject} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Company Name or Web Application Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., AnamCara Health Cloud, PulseLogix, BioNortheast AI"
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#087E8B] focus:border-transparent outline-none text-sm font-medium text-gray-800"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Summary of Your Idea
                  </label>
                  <textarea
                    required
                    rows={3}
                    placeholder="Briefly describe what your web app does. The Idea Architect Agent will analyze it and generate complete technical specs and 5 logo variations..."
                    value={summaryIdea}
                    onChange={(e) => setSummaryIdea(e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#087E8B] focus:border-transparent outline-none text-sm text-gray-800"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="text-xs text-gray-500 font-medium">Quick Starters:</span>
                  {[
                    { name: 'AnamCara Health Cloud', idea: 'Decoupled patient records, telemedicine video gateway, and clinician telemetry.' },
                    { name: 'Northeast CraftHub', idea: 'Direct-to-consumer marketplace for artisan handlooms from Assam and Manipur with microservice checkout.' },
                    { name: 'SaaS Metrics Hub', idea: 'Live financial analytics platform with Neon DB serverless sync and automated reporting microservices.' }
                  ].map((tpl, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => { setProjectName(tpl.name); setSummaryIdea(tpl.idea); }}
                      className="px-2.5 py-1 bg-gray-100 hover:bg-emerald-50 text-xs text-gray-700 hover:text-[#063B45] rounded-lg border border-gray-200 transition-colors"
                    >
                      {tpl.name}
                    </button>
                  ))}
                </div>

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => setIsCreating(false)}
                    className="px-4 py-2 text-sm font-semibold text-gray-600 hover:text-gray-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={aiGenerating}
                    className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#063B45] to-[#087E8B] text-white font-semibold text-sm rounded-xl hover:shadow-lg transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {aiGenerating ? (
                      <>
                        <RotateCw size={16} className="animate-spin" />
                        <span>Architecting with Gemini 3.6-Flash...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles size={16} />
                        <span>Start Building Idea</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Loading or Projects Grid */}
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <RotateCw size={32} className="animate-spin text-[#087E8B] mb-3" />
              <p className="text-sm font-semibold text-gray-500">Loading your web applications...</p>
            </div>
          ) : projects.length === 0 ? (
            <div className="text-center py-16 bg-white border border-dashed border-gray-300 rounded-3xl p-8">
              <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-[#087E8B] flex items-center justify-center mx-auto mb-4">
                <Rocket size={32} />
              </div>
              <h3 className="text-lg font-bold text-[#063B45] mb-1">No Projects Built Yet</h3>
              <p className="text-sm text-gray-500 max-w-md mx-auto mb-6">
                Start your first autonomous web application. The agent will design logos, synthesize Figma specs, enhance with Google Stitch, and scaffold decoupled microservices.
              </p>
              <button
                onClick={() => setIsCreating(true)}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#063B45] hover:bg-[#087E8B] text-white rounded-xl font-bold text-sm shadow-md transition-all cursor-pointer"
              >
                <Plus size={18} />
                <span>Create Your First Project</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map((p) => {
                const stepLabels = [
                  '1. Logo Design',
                  '2. Web Page & Figma',
                  '3. Google Stitch',
                  '4. Coding Agent',
                  '5. Microservices Sandbox',
                  '6. Live Sandbox App'
                ];
                return (
                  <div
                    key={p.id}
                    onClick={() => handleSelectProject(p)}
                    className="bg-white border border-gray-200 hover:border-[#087E8B] rounded-2xl p-5 shadow-xs hover:shadow-xl transition-all cursor-pointer flex flex-col justify-between group"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center overflow-hidden p-1">
                            {p.selected_logo ? (
                              <div
                                className="w-full h-full"
                                dangerouslySetInnerHTML={{ __html: p.selected_logo.svg }}
                              />
                            ) : (
                              <Palette size={20} className="text-gray-400" />
                            )}
                          </div>
                          <div>
                            <h3 className="font-bold text-gray-900 group-hover:text-[#087E8B] transition-colors">
                              {p.name}
                            </h3>
                            <span className="text-[11px] text-gray-400 font-mono">
                              {p.id}
                            </span>
                          </div>
                        </div>

                        <button
                          onClick={(e) => handleDeleteProject(e, p.id)}
                          className="text-gray-300 hover:text-red-500 p-1 transition-colors"
                          title="Delete Project"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>

                      <p className="text-xs text-gray-600 line-clamp-2 mb-4">
                        {p.summary_idea}
                      </p>
                    </div>

                    <div className="border-t border-gray-100 pt-3">
                      <div className="flex items-center justify-between text-xs mb-2">
                        <span className="text-gray-400 font-medium">Pipeline Phase:</span>
                        <span className="font-semibold text-[#087E8B] bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                          {stepLabels[(p.current_step || 1) - 1] || `Phase ${p.current_step}`}
                        </span>
                      </div>

                      {p.vercel_project?.preview_url && (
                        <div className="flex items-center justify-between text-xs mb-2">
                          <span className="text-gray-400">Vercel:</span>
                          <a
                            href={p.vercel_project.preview_url}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="text-purple-600 hover:underline flex items-center gap-1 font-mono"
                          >
                            <span>Live Sandbox</span>
                            <ExternalLink size={10} />
                          </a>
                        </div>
                      )}

                      <div className="mt-2 flex items-center justify-end text-xs font-bold text-[#063B45] group-hover:translate-x-1 transition-transform">
                        <span>Continue Pipeline</span>
                        <ArrowRight size={14} className="ml-1" />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* ==================== 6-PHASE DUAL CONSOLE WORKSPACE ==================== */
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
          
          {/* LEFT CONSOLE: WORKFLOW CONTROLS & PIPELINE (Width: 45%) */}
          <div className="w-full lg:w-[45%] bg-white border-r border-gray-200 flex flex-col h-full overflow-y-auto">
            
            {/* Left Console Stepper Header */}
            <div className="p-4 border-b border-gray-200 bg-gray-50/70">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-[#063B45] text-white flex items-center justify-center font-bold text-xs">
                    {activeProject.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-[#063B45]">{activeProject.name}</h2>
                    <p className="text-[11px] text-gray-500 font-mono">Neon DB ID: {activeProject.id}</p>
                  </div>
                </div>

                <div className="text-xs font-bold text-[#087E8B] bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                  Phase {currentStep} of 6
                </div>
              </div>

              {/* 6-Phase Progress Pills */}
              <div className="grid grid-cols-6 gap-1 text-center">
                {[
                  { step: 1, label: '1. Logo' },
                  { step: 2, label: '2. Design' },
                  { step: 3, label: '3. Stitch' },
                  { step: 4, label: '4. Agent' },
                  { step: 5, label: '5. Services' },
                  { step: 6, label: '6. Live' }
                ].map((s) => {
                  const isDone = (activeProject.current_step || 1) > s.step;
                  const isCurrent = currentStep === s.step;
                  return (
                    <button
                      key={s.step}
                      onClick={() => setCurrentStep(s.step)}
                      className={`py-1.5 px-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                        isCurrent
                          ? 'bg-[#063B45] text-white shadow-xs ring-2 ring-[#087E8B]'
                          : isDone
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                      }`}
                    >
                      {s.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Left Console Dynamic Phase Content */}
            <div className="p-5 flex-1 overflow-y-auto space-y-6">
              
              {/* PHASE 1: IDEATION & 5 LOGO VARIATIONS */}
              {currentStep === 1 && (
                <div className="space-y-4">
                  <div className="bg-emerald-50/50 border border-emerald-200 rounded-xl p-3.5">
                    <h3 className="text-xs font-bold text-[#063B45] flex items-center gap-1.5 uppercase tracking-wider mb-1">
                      <Sparkles size={14} className="text-[#087E8B]" />
                      Phase 1: Brand Logo Options
                    </h3>
                    <p className="text-xs text-gray-600">
                      Click any logo variation below to load it into the <strong>Right Canvas</strong> for inspection. When satisfied, click the prominent <strong>Approve Logo</strong> button on the canvas to unlock Web Page Design.
                    </p>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-gray-700 mb-2">Select a Logo to Inspect:</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {(activeProject.logos || []).map((logo) => {
                        const isSelected = (activeProject.pending_logo_preview?.id || activeProject.selected_logo?.id) === logo.id;
                        const isApproved = activeProject.selected_logo?.id === logo.id;
                        return (
                          <div
                            key={logo.id}
                            onClick={() => handlePreviewLogo(logo)}
                            className={`border-2 rounded-xl p-3 cursor-pointer transition-all flex flex-col justify-between ${
                              isSelected
                                ? 'border-[#087E8B] bg-emerald-50/50 shadow-md ring-2 ring-[#087E8B]/20'
                                : 'border-gray-200 hover:border-gray-300 bg-white hover:shadow-xs'
                            }`}
                          >
                            <div className="w-full h-24 bg-gray-50 rounded-lg flex items-center justify-center p-2 mb-2">
                              <div
                                className="w-20 h-20"
                                dangerouslySetInnerHTML={{ __html: logo.svg }}
                              />
                            </div>
                            <div>
                              <div className="flex items-center justify-between">
                                <span className="font-bold text-xs text-gray-900">{logo.name}</span>
                                {isApproved ? (
                                  <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.5 rounded">Approved</span>
                                ) : isSelected ? (
                                  <span className="text-[10px] bg-cyan-100 text-cyan-800 font-bold px-1.5 py-0.5 rounded">In Canvas</span>
                                ) : null}
                              </div>
                              <span className="text-[10px] text-gray-500">{logo.style}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* PHASE 2: WEB PAGE DESIGN & FIGMA STUDIO */}
              {currentStep === 2 && (
                <div className="space-y-4">
                  <div className="bg-purple-50/50 border border-purple-200 rounded-xl p-3.5">
                    <h3 className="text-xs font-bold text-purple-900 flex items-center gap-1.5 uppercase tracking-wider mb-1">
                      <Layers size={14} className="text-purple-600" />
                      Phase 2: Web Page Design & Figma
                    </h3>
                    <p className="text-xs text-gray-600">
                      Explore AI layout collages or inspect Figma design system tokens. Click any theme to load its wireframe in the Right Canvas, then click <strong>Approve Web Design</strong> to advance to Google Stitch.
                    </p>
                  </div>

                  {/* Sub-Tabs: Collages vs Figma */}
                  <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl">
                    <button
                      onClick={() => setDesignSubTab('collages')}
                      className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
                        designSubTab === 'collages'
                          ? 'bg-white text-[#063B45] shadow-xs'
                          : 'text-gray-500 hover:text-gray-800'
                      }`}
                    >
                      AI Design Collages (5 Themes)
                    </button>
                    <button
                      onClick={() => setDesignSubTab('figma')}
                      className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                        designSubTab === 'figma'
                          ? 'bg-purple-700 text-white shadow-xs'
                          : 'text-gray-500 hover:text-gray-800'
                      }`}
                    >
                      <Share2 size={13} />
                      <span>Figma Studio Tokens</span>
                    </button>
                  </div>

                  {designSubTab === 'collages' ? (
                    <div className="space-y-3">
                      {(activeProject.collages || []).map((col) => {
                        const isSelected = (activeProject.pending_collage_preview?.id || activeProject.selected_collage?.id) === col.id;
                        const isApproved = activeProject.selected_collage?.id === col.id;
                        return (
                          <div
                            key={col.id}
                            onClick={() => handlePreviewCollage(col)}
                            className={`border-2 rounded-xl p-3.5 cursor-pointer transition-all ${
                              isSelected
                                ? 'border-purple-600 bg-purple-50/40 shadow-md ring-2 ring-purple-600/20'
                                : 'border-gray-200 hover:border-gray-300 bg-white'
                            }`}
                          >
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <h4 className="font-bold text-sm text-[#063B45]">{col.title}</h4>
                                <p className="text-xs text-gray-500">{col.tagline}</p>
                              </div>
                              {isApproved ? (
                                <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded">Approved</span>
                              ) : isSelected ? (
                                <span className="text-[10px] bg-purple-100 text-purple-800 font-bold px-2 py-0.5 rounded">In Canvas</span>
                              ) : null}
                            </div>

                            <div className="w-full mb-3 rounded-lg overflow-hidden border border-gray-100">
                              <div dangerouslySetInnerHTML={{ __html: col.layout_preview_svg }} />
                            </div>

                            <div className="flex flex-wrap gap-1">
                              {col.components.map((comp, ci) => (
                                <span key={ci} className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                                  {comp}
                                </span>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    /* Figma Studio Tab */
                    <div className="space-y-4 border border-purple-200 rounded-2xl p-4 bg-purple-50/20">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg bg-purple-700 text-white flex items-center justify-center font-bold text-xs">
                            F
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-purple-900">Figma Design System</h4>
                            <p className="text-[11px] text-gray-500 font-mono">Tokens synchronized with brand palette</p>
                          </div>
                        </div>
                        <a
                          href={activeProject.figma_design?.figma_url || '#'}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs text-purple-700 hover:underline flex items-center gap-1 font-bold"
                        >
                          <span>Open Figma</span>
                          <ExternalLink size={12} />
                        </a>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-gray-700">Figma File or Frame Link (Optional):</label>
                        <input
                          type="text"
                          value={figmaUrlInput}
                          onChange={(e) => setFigmaUrlInput(e.target.value)}
                          placeholder="https://figma.com/file/..."
                          className="w-full px-3 py-2 text-xs border border-purple-200 rounded-xl bg-white font-mono outline-none focus:border-purple-600"
                        />
                        <p className="text-[10px] text-gray-500">Attach an existing Figma community or workspace template to sync frame layouts.</p>
                      </div>

                      <div className="space-y-2 pt-2 border-t border-purple-100">
                        <h5 className="text-[11px] font-bold text-gray-700 uppercase">Figma Design System Tokens:</h5>
                        <div className="grid grid-cols-2 gap-2 text-[11px]">
                          <div className="p-2 bg-white rounded-lg border border-gray-200">
                            <span className="text-gray-400 block text-[10px]">Primary Color</span>
                            <span className="font-mono font-bold text-[#087E8B]">
                              {activeProject.selected_logo?.colors?.primary || '#087E8B'}
                            </span>
                          </div>
                          <div className="p-2 bg-white rounded-lg border border-gray-200">
                            <span className="text-gray-400 block text-[10px]">Accent Color</span>
                            <span className="font-mono font-bold text-[#00F5D4]">
                              {activeProject.selected_logo?.colors?.accent || '#00F5D4'}
                            </span>
                          </div>
                          <div className="p-2 bg-white rounded-lg border border-gray-200">
                            <span className="text-gray-400 block text-[10px]">Typography (Display)</span>
                            <span className="font-semibold text-gray-800">Outfit 48px Bold</span>
                          </div>
                          <div className="p-2 bg-white rounded-lg border border-gray-200">
                            <span className="text-gray-400 block text-[10px]">Typography (Body)</span>
                            <span className="font-semibold text-gray-800">Inter 14px Medium</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* PHASE 3: GOOGLE STITCH ENHANCEMENT */}
              {currentStep === 3 && (
                <div className="space-y-4">
                  <div className="bg-cyan-50/50 border border-cyan-200 rounded-xl p-3.5">
                    <h3 className="text-xs font-bold text-cyan-900 flex items-center gap-1.5 uppercase tracking-wider mb-1">
                      <Globe size={14} className="text-cyan-600" />
                      Phase 3: Google Stitch Enhancement
                    </h3>
                    <p className="text-xs text-gray-600">
                      Google Stitch synthesizes 5 responsive multi-page screens based on your approved brand and layout tokens.
                    </p>
                  </div>

                  {/* Google OAuth Verification Banner */}
                  <div className="p-3.5 rounded-xl border bg-white flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs">
                        G
                      </div>
                      <div>
                        <div className="text-xs font-bold text-gray-900">Google OAuth Identity</div>
                        <div className="text-[11px] text-gray-500">
                          {currentUser ? `Signed in as ${currentUser.email}` : 'Sign in with Google OAuth to authorize Stitch'}
                        </div>
                      </div>
                    </div>
                    {currentUser ? (
                      <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full uppercase flex items-center gap-1">
                        <Check size={11} /> Verified
                      </span>
                    ) : (
                      <button
                        onClick={onOpenAuth}
                        className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-xs cursor-pointer"
                      >
                        Google Login
                      </button>
                    )}
                  </div>

                  {activeProject.stitch_status !== 'enhanced' ? (
                    <div className="border border-gray-200 rounded-xl p-6 text-center bg-gray-50 space-y-3">
                      <div className="w-12 h-12 rounded-full bg-cyan-100 text-cyan-700 flex items-center justify-center mx-auto">
                        <Globe size={24} />
                      </div>
                      <h4 className="font-bold text-sm text-gray-800">Authorize Google Stitch Engine</h4>
                      <p className="text-xs text-gray-500 max-w-sm mx-auto">
                        Synthesize tailored multi-page screens (Landing, Dashboard, Studio, Analytics, Settings).
                      </p>
                      <button
                        onClick={handleRunStitchEnhance}
                        disabled={aiGenerating}
                        className="px-5 py-2.5 bg-[#063B45] hover:bg-[#087E8B] text-white rounded-xl text-xs font-bold shadow-md transition-all cursor-pointer inline-flex items-center gap-2"
                      >
                        {aiGenerating ? (
                          <>
                            <RotateCw size={14} className="animate-spin" />
                            <span>Stitch Generating Screens...</span>
                          </>
                        ) : (
                          <>
                            <Check size={14} />
                            <span>Generate Enhanced Screens</span>
                          </>
                        )}
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-gray-700">Enhanced Web Page Screens:</h4>
                        <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                          <CheckCircle2 size={13} />
                          <span>Google Stitch Verified</span>
                        </span>
                      </div>

                      {(activeProject.stitch_screens || []).map((scr, idx) => (
                        <div
                          key={scr.id}
                          onClick={() => setSelectedScreenIndex(idx)}
                          className={`border rounded-xl p-3 bg-white shadow-2xs cursor-pointer transition-all ${
                            selectedScreenIndex === idx ? 'border-[#087E8B] ring-2 ring-[#087E8B]/20' : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="font-bold text-xs text-[#063B45]">{scr.page_name}</span>
                            <span className="text-[10px] bg-emerald-50 text-emerald-700 font-mono px-2 py-0.5 rounded">
                              {scr.id}
                            </span>
                          </div>
                          <p className="text-xs text-gray-500 mb-2">{scr.purpose}</p>
                          <ul className="space-y-1">
                            {scr.enhancements.map((enh, ei) => (
                              <li key={ei} className="text-[11px] text-gray-600 flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#087E8B]"></span>
                                <span>{enh}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}

                      <button
                        onClick={handleProceedToCodingAgent}
                        className="w-full mt-4 py-2.5 bg-[#063B45] hover:bg-[#087E8B] text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <span>Approve Screens & Proceed to Coding Agent</span>
                        <ChevronRight size={14} />
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* PHASE 4: CODING AGENT SELECTION */}
              {currentStep === 4 && (
                <div className="space-y-4">
                  <div className="bg-indigo-50/60 border border-indigo-200 rounded-xl p-3.5">
                    <h3 className="text-xs font-bold text-indigo-900 flex items-center gap-1.5 uppercase tracking-wider mb-1">
                      <Cpu size={14} className="text-indigo-600" />
                      Phase 4: Select Coding Agent
                    </h3>
                    <p className="text-xs text-gray-600">
                      Select an autonomous coding agent to scaffold your independent microservices. <strong>Gemini 3.8 Flash Medium</strong> is pre-selected by default with the highest token velocity and native microservice templates.
                    </p>
                  </div>

                  <div className="space-y-3">
                    {DEFAULT_CODING_AGENTS.map((agent) => {
                      const isSelected = selectedAgentOption.id === agent.id;
                      return (
                        <div
                          key={agent.id}
                          onClick={() => setSelectedAgentOption(agent)}
                          className={`border-2 rounded-xl p-4 cursor-pointer transition-all ${
                            isSelected
                              ? 'border-indigo-600 bg-indigo-50/30 shadow-md ring-2 ring-indigo-600/20'
                              : 'border-gray-200 hover:border-gray-300 bg-white'
                          }`}
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-sm">
                                {agent.avatar}
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <h4 className="font-bold text-xs text-gray-900">{agent.name}</h4>
                                  {agent.badge && (
                                    <span className="text-[10px] bg-indigo-100 text-indigo-800 font-bold px-2 py-0.5 rounded-full">
                                      {agent.badge}
                                    </span>
                                  )}
                                </div>
                                <span className="text-[10px] text-gray-400 font-mono">{agent.model}</span>
                              </div>
                            </div>
                            {isSelected && <CheckCircle2 size={18} className="text-indigo-600" />}
                          </div>

                          <p className="text-xs text-gray-600 mb-2">{agent.description}</p>

                          <div className="flex items-center gap-2 mb-2">
                            <Activity size={12} className="text-emerald-600" />
                            <span className="text-[11px] font-bold text-emerald-700 font-mono">{agent.token_velocity}</span>
                          </div>

                          <div className="space-y-1 bg-white/70 rounded-lg p-2 border border-gray-100">
                            {agent.capabilities.map((cap, ci) => (
                              <div key={ci} className="text-[11px] text-gray-600 flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                                <span>{cap}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <button
                    onClick={() => handleSelectCodingAgent(selectedAgentOption)}
                    disabled={aiGenerating}
                    className="w-full mt-4 py-2.5 bg-gradient-to-r from-[#063B45] to-[#087E8B] text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {aiGenerating ? (
                      <>
                        <RotateCw size={14} className="animate-spin" />
                        <span>Initializing Microservices with {selectedAgentOption.name}...</span>
                      </>
                    ) : (
                      <>
                        <GitBranch size={14} />
                        <span>Confirm {selectedAgentOption.name} & Open GitHub MCP</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* PHASE 5: GITHUB MCP & MICROSERVICES SANDBOX */}
              {currentStep === 5 && (
                <div className="space-y-4">
                  <div className="bg-slate-900 text-white rounded-xl p-3.5">
                    <h3 className="text-xs font-bold text-[#FFD166] flex items-center gap-1.5 uppercase tracking-wider mb-1">
                      <Code2 size={14} />
                      Phase 5: GitHub MCP & Microservices Sandbox
                    </h3>
                    <p className="text-xs text-gray-300">
                      Creates repository <span className="font-mono text-[#FFD166]">{activeProject.name.toLowerCase().replace(/\s+/g, '-')}</span>, stages decoupled microservices in sandbox, and opens a formal PR to <span className="font-mono text-cyan-400">develop</span>.
                    </p>
                  </div>

                  {/* GitHub Repo Status */}
                  <div className="flex items-center justify-between p-3.5 bg-gray-50 border border-gray-200 rounded-xl text-xs">
                    <div className="flex items-center gap-2">
                      <GitBranch size={16} className="text-[#087E8B]" />
                      <div>
                        <div className="font-bold text-gray-900">
                          {activeProject.github_repo?.full_name || `${activeProject.name.toLowerCase().replace(/\s+/g, '-')}`}
                        </div>
                        <span className="text-[10px] text-gray-400 font-mono">Target branch: develop</span>
                      </div>
                    </div>
                    {activeProject.github_repo?.html_url && (
                      <a
                        href={activeProject.github_repo.html_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#087E8B] hover:underline flex items-center gap-1 font-bold text-[11px]"
                      >
                        <span>GitHub</span>
                        <ExternalLink size={11} />
                      </a>
                    )}
                  </div>

                  {/* Decoupled Microservices Cards */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-gray-700">Decoupled Microservices Architecture:</h4>
                    
                    <div className="p-3 bg-white border border-gray-200 rounded-xl space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-[#063B45] flex items-center gap-1.5">
                          <Laptop size={13} className="text-[#087E8B]" /> UI Service
                        </span>
                        <span className="text-[10px] bg-blue-50 text-blue-700 font-mono px-1.5 py-0.5 rounded font-bold">Port 3000</span>
                      </div>
                      <p className="text-[11px] text-gray-500">Vite 6 + React 19 + TailwindCSS decoupled presentation layer</p>
                    </div>

                    <div className="p-3 bg-white border border-gray-200 rounded-xl space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-[#063B45] flex items-center gap-1.5">
                          <Server size={13} className="text-emerald-600" /> Backend Service
                        </span>
                        <span className="text-[10px] bg-emerald-50 text-emerald-700 font-mono px-1.5 py-0.5 rounded font-bold">Port 8001</span>
                      </div>
                      <p className="text-[11px] text-gray-500">FastAPI async domain logic & Neon Serverless Postgres persistence</p>
                    </div>

                    <div className="p-3 bg-white border border-gray-200 rounded-xl space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-[#063B45] flex items-center gap-1.5">
                          <Box size={13} className="text-purple-600" /> API Gateway
                        </span>
                        <span className="text-[10px] bg-purple-50 text-purple-700 font-mono px-1.5 py-0.5 rounded font-bold">Port 8080</span>
                      </div>
                      <p className="text-[11px] text-gray-500">Reverse proxy, CORS, and Google OAuth JWT validation contracts</p>
                    </div>
                  </div>

                  {/* Human-in-the-Loop Pull Request Review Card */}
                  <div className="p-4 bg-emerald-50/70 border border-emerald-300 rounded-2xl space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <GitPullRequest size={18} className="text-emerald-700" />
                        <div>
                          <div className="font-bold text-xs text-emerald-900">
                            Pull Request: Merge feature/microservices-arch into develop
                          </div>
                          <span className="text-[10px] text-emerald-700 font-mono">
                            Human-in-the-Loop Review Gate
                          </span>
                        </div>
                      </div>
                      <span className="text-[10px] bg-emerald-200 text-emerald-900 font-bold px-2 py-0.5 rounded-full uppercase">
                        Ready
                      </span>
                    </div>

                    <p className="text-xs text-gray-600">
                      {activeProject.microservices_architecture?.pull_request?.summary ||
                        'Decoupled UI service, Backend service, and API gateway code verified in sandbox. Inspect files on the Right Canvas and approve merge.'}
                    </p>

                    <div className="flex flex-col gap-2 pt-1">
                      <button
                        onClick={handleApprovePR}
                        disabled={aiGenerating}
                        className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                      >
                        {aiGenerating ? (
                          <>
                            <RotateCw size={14} className="animate-spin" />
                            <span>Merging into develop & opening Vercel...</span>
                          </>
                        ) : (
                          <>
                            <ShieldCheck size={15} />
                            <span>Approve Merge to Develop & Deploy Live</span>
                          </>
                        )}
                      </button>

                      <button
                        onClick={handleImplementMicroservices}
                        disabled={aiGenerating}
                        className="w-full py-2 bg-white hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                        title="Re-run coding agent to update microservices codebase in sandbox"
                      >
                        <RotateCw size={13} className={aiGenerating ? "animate-spin" : ""} />
                        <span>Re-Scaffold Microservices in Sandbox</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* PHASE 6: VERCEL MCP & PRODUCTION PROMOTION */}
              {currentStep === 6 && (
                <div className="space-y-4">
                  <div className="bg-black text-white rounded-xl p-3.5">
                    <h3 className="text-xs font-bold text-white flex items-center gap-1.5 uppercase tracking-wider mb-1">
                      <Terminal size={14} className="text-cyan-400" />
                      Phase 6: Vercel Live Preview & Production
                    </h3>
                    <p className="text-xs text-gray-400">
                      The live interactive sandbox application is rendered on the Right Canvas with real-time UI widgets, mock API responses, and database telemetry.
                    </p>
                  </div>

                  {!activeProject.vercel_project?.preview_url ? (
                    <div className="border border-gray-200 rounded-xl p-6 text-center bg-gray-50 space-y-3">
                      <div className="w-12 h-12 rounded-full bg-black text-white flex items-center justify-center mx-auto">
                        <Rocket size={24} className="text-white" />
                      </div>
                      <h4 className="font-bold text-sm text-gray-800">Deploy Preview to Vercel</h4>
                      <p className="text-xs text-gray-500 max-w-sm mx-auto">
                        Build and deploy from branch <span className="font-mono font-bold text-[#063B45]">develop</span> with Neon DB serverless bindings.
                      </p>
                      <button
                        onClick={handleDeployVercelPreview}
                        disabled={aiGenerating}
                        className="px-5 py-2.5 bg-black hover:bg-gray-800 text-white rounded-xl text-xs font-bold shadow-md transition-all inline-flex items-center gap-2 cursor-pointer"
                      >
                        {aiGenerating ? <RotateCw size={14} className="animate-spin" /> : <Rocket size={14} />}
                        <span>Deploy Preview via Vercel MCP</span>
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="border border-emerald-200 bg-emerald-50/50 rounded-xl p-4 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                            Preview Deployment Active
                          </span>
                          <span className="text-[10px] font-mono text-gray-500">
                            {activeProject.vercel_project.deployment_id}
                          </span>
                        </div>

                        <a
                          href={activeProject.vercel_project.preview_url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs font-mono font-bold text-[#087E8B] hover:underline flex items-center gap-1 break-all"
                        >
                          <span>{activeProject.vercel_project.preview_url}</span>
                          <ExternalLink size={12} />
                        </a>
                      </div>

                      {/* Production Status */}
                      {activeProject.vercel_project.production_url ? (
                        <div className="border border-purple-200 bg-purple-50/60 rounded-xl p-4 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-purple-900 flex items-center gap-1.5">
                              <CheckCircle2 size={16} className="text-purple-600" />
                              Live in Production!
                            </span>
                            <span className="text-[10px] bg-purple-200 text-purple-800 px-2 py-0.5 rounded font-bold">
                              SSL Active
                            </span>
                          </div>
                          <a
                            href={activeProject.vercel_project.production_url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs font-mono font-bold text-purple-700 hover:underline flex items-center gap-1 break-all"
                          >
                            <span>{activeProject.vercel_project.production_url}</span>
                            <ExternalLink size={12} />
                          </a>
                        </div>
                      ) : (
                        <div className="border border-gray-200 rounded-xl p-4 bg-white space-y-3">
                          <h4 className="text-xs font-bold text-gray-800">Verification & Promotion:</h4>
                          <p className="text-xs text-gray-500">
                            Inspect your preview in the right console canvas. Once satisfied, promote this build to the live production domain.
                          </p>
                          <button
                            onClick={handlePromoteToProduction}
                            disabled={aiGenerating}
                            className="w-full py-2.5 bg-gradient-to-r from-purple-700 to-indigo-600 hover:from-purple-800 hover:to-indigo-700 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                          >
                            {aiGenerating ? <RotateCw size={14} className="animate-spin" /> : <Rocket size={14} />}
                            <span>Promote Preview to Live Production</span>
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

            </div>
          </div>

          {/* RIGHT CONSOLE: VISUAL PREVIEW CANVAS, MARKDOWN & MCP LOGS (Width: 55%) */}
          <div className="w-full lg:w-[55%] bg-gray-50 flex flex-col h-full overflow-hidden">
            
            {/* Right Console Tabs Bar */}
            <div className="px-4 py-2.5 bg-white border-b border-gray-200 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-lg">
                <button
                  onClick={() => setActiveRightTab('canvas')}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold transition-all ${
                    activeRightTab === 'canvas'
                      ? 'bg-white text-[#063B45] shadow-xs'
                      : 'text-gray-500 hover:text-gray-800'
                  }`}
                >
                  <Eye size={13} />
                  <span>Visual Canvas</span>
                </button>

                <button
                  onClick={() => setActiveRightTab('markdown')}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold transition-all ${
                    activeRightTab === 'markdown'
                      ? 'bg-white text-[#063B45] shadow-xs'
                      : 'text-gray-500 hover:text-gray-800'
                  }`}
                >
                  <FileText size={13} />
                  <span>Gemini Specs</span>
                </button>

                <button
                  onClick={() => setActiveRightTab('logs')}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold transition-all ${
                    activeRightTab === 'logs'
                      ? 'bg-white text-[#063B45] shadow-xs'
                      : 'text-gray-500 hover:text-gray-800'
                  }`}
                >
                  <Terminal size={13} />
                  <span>MCP / DB Logs</span>
                </button>
              </div>

              {/* Device Mode Switcher (When in Canvas mode) */}
              {activeRightTab === 'canvas' && (
                <div className="flex items-center gap-1 bg-gray-100 p-0.5 rounded-lg">
                  <button
                    onClick={() => setDeviceMode('desktop')}
                    className={`p-1.5 rounded text-xs ${deviceMode === 'desktop' ? 'bg-white shadow-xs text-[#087E8B]' : 'text-gray-400'}`}
                    title="Desktop View"
                  >
                    <Laptop size={14} />
                  </button>
                  <button
                    onClick={() => setDeviceMode('tablet')}
                    className={`p-1.5 rounded text-xs ${deviceMode === 'tablet' ? 'bg-white shadow-xs text-[#087E8B]' : 'text-gray-400'}`}
                    title="Tablet View"
                  >
                    <Tablet size={14} />
                  </button>
                  <button
                    onClick={() => setDeviceMode('mobile')}
                    className={`p-1.5 rounded text-xs ${deviceMode === 'mobile' ? 'bg-white shadow-xs text-[#087E8B]' : 'text-gray-400'}`}
                    title="Mobile View"
                  >
                    <Smartphone size={14} />
                  </button>
                </div>
              )}
            </div>

            {/* Right Console Content Panels */}
            <div className="flex-1 p-5 overflow-y-auto">
              
              {/* TAB 1: VISUAL CANVAS */}
              {activeRightTab === 'canvas' && (
                <div className="h-full flex flex-col items-center justify-start">
                  
                  {/* Container with responsive device sizing */}
                  <div
                    className={`transition-all duration-300 bg-white border border-gray-300 rounded-2xl shadow-xl overflow-hidden flex flex-col ${
                      deviceMode === 'desktop'
                        ? 'w-full min-h-[520px]'
                        : deviceMode === 'tablet'
                        ? 'w-[480px] min-h-[520px]'
                        : 'w-[320px] min-h-[520px]'
                    }`}
                  >
                    {/* Simulated Browser URL Bar */}
                    <div className="bg-gray-100 border-b border-gray-200 px-3 py-2 flex items-center gap-2 text-xs">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-red-400"></span>
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
                      </div>
                      <div className="flex-1 bg-white border border-gray-200 rounded px-2.5 py-0.5 text-gray-500 font-mono text-[11px] truncate">
                        https://{activeProject.vercel_project?.preview_url ? activeProject.vercel_project.preview_url.replace('https://', '') : `${activeProject.name.toLowerCase().replace(/\s+/g, '-')}.7sisterslab.app`}
                      </div>
                    </div>

                    {/* Canvas Stage Content depending on current active step */}
                    <div className="p-6 flex-1 flex flex-col items-center justify-center bg-[#FAFAFA]">
                      
                      {/* ================= PHASE 1 CANVAS: LOGO INSPECTOR & APPROVAL GATE ================= */}
                      {currentStep === 1 && currentLogoPreview && (
                        <div className="w-full max-w-md mx-auto text-center space-y-4 animate-in fade-in zoom-in-95 duration-150">
                          <div className="flex items-center justify-between border-b border-gray-200 pb-2">
                            <span className="text-xs font-bold text-gray-700 uppercase tracking-wider">Logo Visual Inspector</span>
                            <span className="text-[11px] font-bold text-[#087E8B] bg-emerald-50 px-2 py-0.5 rounded-full">
                              {currentLogoPreview.style}
                            </span>
                          </div>

                          {/* High-Res Vector Glyph */}
                          <div className="w-48 h-48 mx-auto rounded-3xl overflow-hidden shadow-xl border border-gray-200 bg-white p-3 flex items-center justify-center group hover:scale-105 transition-transform">
                            <div
                              className="w-40 h-40"
                              dangerouslySetInnerHTML={{ __html: currentLogoPreview.svg }}
                            />
                          </div>

                          <div>
                            <h3 className="text-lg font-black text-[#063B45]">{currentLogoPreview.name}</h3>
                            <p className="text-xs text-gray-500 max-w-sm mx-auto mt-1">{currentLogoPreview.concept}</p>
                          </div>

                          {/* Color Palette Swatches */}
                          <div className="p-3 bg-white border border-gray-200 rounded-2xl shadow-2xs space-y-2 text-left">
                            <span className="text-[11px] font-bold text-gray-700 uppercase tracking-wider block">Palette Swatches:</span>
                            <div className="grid grid-cols-3 gap-2">
                              {Object.entries(currentLogoPreview.colors || {}).map(([key, hex]) => (
                                <div
                                  key={key}
                                  onClick={() => copyToClipboard(hex, `${key} color`)}
                                  className="p-2 rounded-xl border border-gray-100 bg-gray-50 flex items-center gap-2 cursor-pointer hover:bg-gray-100 transition-colors"
                                  title="Click to copy hex"
                                >
                                  <div className="w-5 h-5 rounded-lg border border-gray-300 shadow-2xs" style={{ backgroundColor: hex }}></div>
                                  <div>
                                    <span className="block text-[9px] uppercase text-gray-400 font-bold">{key}</span>
                                    <span className="font-mono text-[10px] font-bold text-gray-800">{hex}</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Approval Gate Button */}
                          <button
                            onClick={() => handleApproveLogo(currentLogoPreview)}
                            disabled={aiGenerating}
                            className="w-full py-3 bg-gradient-to-r from-[#063B45] to-[#087E8B] hover:from-[#087E8B] hover:to-[#063B45] text-white rounded-xl text-xs font-black shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
                          >
                            <CheckCircle2 size={16} className="text-[#FFD166]" />
                            <span>Approve Logo & Proceed to Web Design</span>
                          </button>
                        </div>
                      )}

                      {/* ================= PHASE 2 CANVAS: WEB DESIGN & FIGMA INSPECTOR ================= */}
                      {currentStep === 2 && currentCollagePreview && (
                        <div className="w-full space-y-4 animate-in fade-in zoom-in-95 duration-150">
                          <div className="flex items-center justify-between border-b border-gray-200 pb-2">
                            <div>
                              <span className="text-xs font-bold text-gray-700">Selected Layout Theme:</span>
                              <h4 className="text-sm font-black text-[#063B45]">{currentCollagePreview.title}</h4>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-200">
                                {currentCollagePreview.theme}
                              </span>
                            </div>
                          </div>

                          {/* Layout Wireframe Preview */}
                          <div
                            className="w-full rounded-2xl overflow-hidden shadow-md border border-gray-200"
                            dangerouslySetInnerHTML={{ __html: currentCollagePreview.layout_preview_svg }}
                          />

                          {/* Components & Tokens Bar */}
                          <div className="p-3 bg-white border border-gray-200 rounded-xl flex flex-wrap items-center justify-between gap-2 text-xs">
                            <span className="text-gray-500 text-[11px]">{currentCollagePreview.tagline}</span>
                            <div className="flex items-center gap-1.5">
                              {currentCollagePreview.color_palette.map((c, i) => (
                                <span
                                  key={i}
                                  className="w-4 h-4 rounded-full border border-gray-300 shadow-2xs"
                                  style={{ backgroundColor: c }}
                                  title={c}
                                />
                              ))}
                            </div>
                          </div>

                          {/* Approval Gate Button */}
                          <button
                            onClick={() => handleApproveWebDesign(currentCollagePreview)}
                            disabled={aiGenerating}
                            className="w-full py-3 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-black shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
                          >
                            <CheckCircle2 size={16} className="text-[#00F5D4]" />
                            <span>Approve Web Design & Proceed to Google Stitch</span>
                          </button>
                        </div>
                      )}

                      {/* ================= PHASE 3 CANVAS: GOOGLE STITCH MULTI-PAGE SCREENS ================= */}
                      {currentStep === 3 && activeProject.stitch_screens && activeProject.stitch_screens.length > 0 && (
                        <div className="w-full space-y-4 animate-in fade-in zoom-in-95 duration-150">
                          <div className="flex items-center justify-between border-b border-gray-200 pb-2">
                            <span className="text-xs font-bold text-gray-700 uppercase tracking-wider">Google Stitch Screen Inspector</span>
                            <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                              5 Pages Ready
                            </span>
                          </div>

                          {/* Screen Navigation Tabs */}
                          <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl overflow-x-auto">
                            {activeProject.stitch_screens.map((scr, idx) => (
                              <button
                                key={scr.id}
                                onClick={() => setSelectedScreenIndex(idx)}
                                className={`px-2.5 py-1.5 text-xs font-bold rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                                  selectedScreenIndex === idx
                                    ? 'bg-[#063B45] text-white shadow-xs'
                                    : 'text-gray-600 hover:text-gray-900'
                                }`}
                              >
                                {scr.page_name.split('&')[0].trim()}
                              </button>
                            ))}
                          </div>

                          {/* Screen Preview Detail Card */}
                          {activeProject.stitch_screens[selectedScreenIndex] && (
                            <div className="p-5 bg-white border border-gray-200 rounded-2xl shadow-sm space-y-3">
                              <div className="flex items-center justify-between">
                                <h4 className="font-black text-sm text-[#063B45]">
                                  {activeProject.stitch_screens[selectedScreenIndex].page_name}
                                </h4>
                                <span className="text-xs font-mono text-gray-400">
                                  {activeProject.stitch_screens[selectedScreenIndex].id}
                                </span>
                              </div>
                              <p className="text-xs text-gray-600">
                                {activeProject.stitch_screens[selectedScreenIndex].purpose}
                              </p>

                              <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                                <span className="text-[11px] font-bold text-gray-700 uppercase block mb-1">Visual Mockup Architecture:</span>
                                <p className="text-xs text-gray-700 italic">
                                  "{activeProject.stitch_screens[selectedScreenIndex].mockup_preview}"
                                </p>
                              </div>

                              <div className="space-y-1">
                                <span className="text-[11px] font-bold text-gray-700 uppercase block">Feature Enhancements:</span>
                                {activeProject.stitch_screens[selectedScreenIndex].enhancements.map((enh, i) => (
                                  <div key={i} className="text-xs text-gray-700 flex items-center gap-1.5">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#087E8B]"></span>
                                    <span>{enh}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Approval Gate Button */}
                          <button
                            onClick={handleProceedToCodingAgent}
                            className="w-full py-3 bg-[#063B45] hover:bg-[#087E8B] text-white rounded-xl text-xs font-black shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
                          >
                            <span>Approve All 5 Screens & Select Coding Agent</span>
                            <ChevronRight size={16} />
                          </button>
                        </div>
                      )}

                      {/* ================= PHASE 4 CANVAS: CODING AGENT CAPABILITY BREAKDOWN ================= */}
                      {currentStep === 4 && (
                        <div className="w-full max-w-md mx-auto space-y-4 animate-in fade-in zoom-in-95 duration-150">
                          <div className="flex items-center justify-between border-b border-gray-200 pb-2">
                            <span className="text-xs font-bold text-gray-700 uppercase tracking-wider">Agent Architecture Breakdown</span>
                            <span className="text-[11px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full">
                              {selectedAgentOption.model}
                            </span>
                          </div>

                          <div className="p-5 bg-white border border-indigo-200 rounded-2xl shadow-md space-y-3 text-left">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center text-lg font-bold">
                                {selectedAgentOption.avatar}
                              </div>
                              <div>
                                <h4 className="font-black text-sm text-gray-900">{selectedAgentOption.name}</h4>
                                <span className="text-xs text-emerald-600 font-mono font-bold">{selectedAgentOption.token_velocity}</span>
                              </div>
                            </div>

                            <p className="text-xs text-gray-600 leading-relaxed">{selectedAgentOption.description}</p>

                            <div className="p-3 bg-gray-50 rounded-xl border border-gray-100 space-y-1">
                              <span className="text-[10px] font-bold text-gray-500 uppercase">Architecture Focus:</span>
                              <p className="text-xs font-bold text-[#063B45]">{selectedAgentOption.architecture_focus}</p>
                            </div>

                            <div className="p-3 bg-indigo-50/50 rounded-xl border border-indigo-100 space-y-1">
                              <span className="text-[10px] font-bold text-indigo-800 uppercase">Microservices Template:</span>
                              <p className="text-xs font-mono text-indigo-900">{selectedAgentOption.microservices_template}</p>
                            </div>
                          </div>

                          {/* Approval Gate Button */}
                          <button
                            onClick={() => handleSelectCodingAgent(selectedAgentOption)}
                            disabled={aiGenerating}
                            className="w-full py-3 bg-indigo-700 hover:bg-indigo-800 text-white rounded-xl text-xs font-black shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
                          >
                            <GitBranch size={16} />
                            <span>Confirm {selectedAgentOption.name} & Create GitHub Repository</span>
                          </button>
                        </div>
                      )}

                      {/* ================= PHASE 5 CANVAS: MICROSERVICES ARCHITECTURE INSPECTOR ================= */}
                      {currentStep === 5 && (
                        <div className="w-full space-y-4 animate-in fade-in zoom-in-95 duration-150">
                          <div className="flex items-center justify-between border-b border-gray-200 pb-2">
                            <span className="text-xs font-bold text-gray-700 uppercase tracking-wider">Microservices Codebase Inspector</span>
                            <span className="text-[11px] font-mono font-bold text-[#087E8B]">
                              feature/microservices-arch
                            </span>
                          </div>

                          {/* Microservice Tabs */}
                          <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl">
                            {[
                              { id: 'ui', label: 'ui-service (3000)' },
                              { id: 'backend', label: 'backend-service (8001)' },
                              { id: 'api', label: 'api-gateway (8080)' },
                              { id: 'pr', label: 'PR #1 Review' }
                            ].map((tab) => (
                              <button
                                key={tab.id}
                                onClick={() => setSandboxTab(tab.id as any)}
                                className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                                  sandboxTab === tab.id
                                    ? 'bg-[#063B45] text-white shadow-xs'
                                    : 'text-gray-500 hover:text-gray-900'
                                }`}
                              >
                                {tab.label}
                              </button>
                            ))}
                          </div>

                          {/* Service Detail */}
                          {sandboxTab === 'ui' && (
                            <div className="p-4 bg-white border border-gray-200 rounded-2xl shadow-sm text-left space-y-3 font-mono text-xs">
                              <div className="flex items-center justify-between font-sans">
                                <span className="font-bold text-[#063B45]">services/ui-service</span>
                                <span className="text-[10px] bg-blue-100 text-blue-800 font-bold px-2 py-0.5 rounded">Vite React 19</span>
                              </div>
                              <div className="space-y-1.5 text-gray-700">
                                <div>📁 src/components/Navigation.tsx (Responsive brand navbar & Google OAuth session)</div>
                                <div>📁 src/views/DashboardView.tsx (Telemetry telemetry canvas & real-time widgets)</div>
                                <div>📁 src/App.tsx (Client router & React 19 layout shell)</div>
                                <div>📄 package.json (Vite 6, TailwindCSS 4, React 19 standalone runtime)</div>
                              </div>
                            </div>
                          )}

                          {sandboxTab === 'backend' && (
                            <div className="p-4 bg-white border border-gray-200 rounded-2xl shadow-sm text-left space-y-3 font-mono text-xs">
                              <div className="flex items-center justify-between font-sans">
                                <span className="font-bold text-[#063B45]">services/backend-service</span>
                                <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded">FastAPI Async</span>
                              </div>
                              <div className="space-y-1.5 text-gray-700">
                                <div>📄 main.py (FastAPI domain microservice with health & CORS)</div>
                                <div>📄 database.py (Neon Serverless Postgres pooling with asyncpg)</div>
                                <div>📁 routers/data.py (CRUD endpoints for projects, analytics & telemetry)</div>
                                <div>📄 requirements.txt (fastapi, uvicorn, asyncpg, pydantic)</div>
                              </div>
                            </div>
                          )}

                          {sandboxTab === 'api' && (
                            <div className="p-4 bg-white border border-gray-200 rounded-2xl shadow-sm text-left space-y-3 font-mono text-xs">
                              <div className="flex items-center justify-between font-sans">
                                <span className="font-bold text-[#063B45]">services/api-gateway</span>
                                <span className="text-[10px] bg-purple-100 text-purple-800 font-bold px-2 py-0.5 rounded">Reverse Proxy</span>
                              </div>
                              <div className="space-y-1.5 text-gray-700">
                                <div>📄 main.py (Unified Reverse Proxy & routing gateway)</div>
                                <div>📁 middleware/auth.py (Google OAuth JWT token verification middleware)</div>
                                <div>📁 contracts/openapi.json (Decoupled OpenAPI 3.1 REST contracts specifications)</div>
                                <div>📄 requirements.txt (httpx, starlette, pyjwt)</div>
                              </div>
                            </div>
                          )}

                          {sandboxTab === 'pr' && (
                            <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-2xl text-left space-y-2">
                              <span className="font-bold text-xs text-emerald-900 block">PR Comparison: feature/microservices-arch ➔ develop</span>
                              <div className="font-mono text-xs text-gray-700 bg-white p-3 rounded-xl border border-emerald-200 space-y-1">
                                <div className="text-emerald-700 font-bold">+ 12 files created across 3 decoupled services</div>
                                <div className="text-gray-600">• contracts/openapi.json verified without conflicts</div>
                                <div className="text-gray-600">• Neon DB connection pool test passed</div>
                              </div>
                            </div>
                          )}

                          {/* Approval Gate Button */}
                          <button
                            onClick={handleApprovePR}
                            disabled={aiGenerating}
                            className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-black shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
                          >
                            <ShieldCheck size={16} />
                            <span>Approve PR Merge to Develop & Deploy Live</span>
                          </button>
                        </div>
                      )}

                      {/* ================= PHASE 6 CANVAS: INTERACTIVE LIVE SANDBOX WEB APP ================= */}
                      {currentStep === 6 && (
                        <div className="w-full space-y-4 animate-in fade-in zoom-in-95 duration-150">
                          {/* Live App Sandbox Navigation Tabs */}
                          <div className="flex items-center justify-between border-b border-gray-200 pb-2">
                            <div className="flex items-center gap-2">
                              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                              <span className="text-xs font-bold text-gray-900">{activeProject.name} Live Sandbox</span>
                            </div>
                            <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                              SSL Active
                            </span>
                          </div>

                          <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl">
                            {[
                              { id: 'home', label: 'Landing' },
                              { id: 'dashboard', label: 'Dashboard' },
                              { id: 'telemetry', label: 'Neon DB' },
                              { id: 'gateway', label: 'API Gateway' }
                            ].map((tab) => (
                              <button
                                key={tab.id}
                                onClick={() => setSandboxLiveView(tab.id as any)}
                                className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                                  sandboxLiveView === tab.id
                                    ? 'bg-[#063B45] text-white shadow-xs'
                                    : 'text-gray-600 hover:text-gray-900'
                                }`}
                              >
                                {tab.label}
                              </button>
                            ))}
                          </div>

                          {/* Interactive Views */}
                          {sandboxLiveView === 'home' && (
                            <div className="p-6 bg-white border border-gray-200 rounded-2xl shadow-sm text-center space-y-4">
                              <div className="w-16 h-16 mx-auto rounded-2xl overflow-hidden shadow-md">
                                {activeProject.selected_logo && (
                                  <div
                                    className="w-full h-full"
                                    dangerouslySetInnerHTML={{ __html: activeProject.selected_logo.svg }}
                                  />
                                )}
                              </div>
                              <h3 className="text-lg font-black text-[#063B45]">{activeProject.name}</h3>
                              <p className="text-xs text-gray-600 max-w-sm mx-auto">{activeProject.summary_idea}</p>
                              <div className="flex items-center justify-center gap-2">
                                <button className="px-4 py-2 bg-[#063B45] text-white rounded-xl text-xs font-bold shadow-xs">
                                  Get Started Free
                                </button>
                                <button className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-bold">
                                  Live Documentation
                                </button>
                              </div>
                            </div>
                          )}

                          {sandboxLiveView === 'dashboard' && (
                            <div className="p-4 bg-white border border-gray-200 rounded-2xl shadow-sm text-left space-y-3">
                              <h4 className="font-bold text-xs text-[#063B45]">Live Telemetry Console</h4>
                              <div className="grid grid-cols-2 gap-3">
                                <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                                  <span className="text-gray-400 text-[10px] block">Active Services</span>
                                  <span className="text-sm font-black text-[#063B45]">3 Microservices</span>
                                </div>
                                <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                                  <span className="text-gray-400 text-[10px] block">Average Latency</span>
                                  <span className="text-sm font-black text-emerald-600">18 ms</span>
                                </div>
                              </div>
                            </div>
                          )}

                          {sandboxLiveView === 'telemetry' && (
                            <div className="p-4 bg-white border border-gray-200 rounded-2xl shadow-sm text-left space-y-3">
                              <div className="flex items-center justify-between">
                                <span className="font-bold text-xs text-emerald-800 flex items-center gap-1.5">
                                  <Database size={14} className="text-emerald-600" />
                                  Neon Postgres Serverless Sync
                                </span>
                                <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">Healthy</span>
                              </div>
                              <div className="font-mono text-xs text-gray-600 bg-gray-50 p-3 rounded-xl border border-gray-100 space-y-1">
                                <div>• Pool: asyncpg (Max 20 connections)</div>
                                <div>• Tables: users, projects, telemetry, contracts</div>
                                <div>• Replication: Real-time multi-region sync</div>
                              </div>
                            </div>
                          )}

                          {sandboxLiveView === 'gateway' && (
                            <div className="p-4 bg-white border border-gray-200 rounded-2xl shadow-sm text-left space-y-3">
                              <div className="flex items-center justify-between">
                                <span className="font-bold text-xs text-[#063B45]">API Gateway Contracts</span>
                                <span className="text-[10px] font-mono text-purple-700 bg-purple-50 px-2 py-0.5 rounded">OpenAPI 3.1</span>
                              </div>
                              <div className="font-mono text-xs text-gray-700 bg-gray-50 p-3 rounded-xl border border-gray-100 space-y-1.5">
                                <div>GET /api/v1/health (200 OK - 8ms)</div>
                                <div>POST /api/v1/auth/verify (JWT bearer token verified)</div>
                                <div>GET /api/v1/data/telemetry (Neon asyncpg stream)</div>
                              </div>
                            </div>
                          )}

                          {/* Production Promotion Action */}
                          {activeProject.vercel_project?.production_url ? (
                            <div className="p-3 bg-purple-50 border border-purple-200 rounded-xl text-center">
                              <span className="text-xs font-bold text-purple-900 block">Application Live in Production!</span>
                              <a
                                href={activeProject.vercel_project.production_url}
                                target="_blank"
                                rel="noreferrer"
                                className="text-xs font-mono font-bold text-purple-700 hover:underline inline-flex items-center gap-1 mt-1"
                              >
                                <span>{activeProject.vercel_project.production_url}</span>
                                <ExternalLink size={12} />
                              </a>
                            </div>
                          ) : (
                            <button
                              onClick={handlePromoteToProduction}
                              disabled={aiGenerating}
                              className="w-full py-3 bg-gradient-to-r from-purple-700 to-indigo-600 hover:from-purple-800 hover:to-indigo-700 text-white rounded-xl text-xs font-black shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
                            >
                              {aiGenerating ? <RotateCw size={14} className="animate-spin" /> : <Rocket size={14} />}
                              <span>Approve & Promote to Production Domain</span>
                            </button>
                          )}
                        </div>
                      )}

                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: GEMINI 3.6-FLASH MARKDOWN & SYMBOLS */}
              {activeRightTab === 'markdown' && (
                <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-xs space-y-4">
                  <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                    <div className="flex items-center gap-2">
                      <Sparkles size={16} className="text-purple-600" />
                      <span className="font-bold text-xs text-gray-900 uppercase tracking-wider">
                        Architectural Blueprint (Gemini 3.6-Flash)
                      </span>
                    </div>
                    <span className="text-[11px] bg-purple-50 text-purple-700 font-semibold px-2 py-0.5 rounded border border-purple-200">
                      Markdown with Symbols
                    </span>
                  </div>

                  <div className="prose prose-sm max-w-none text-gray-800">
                    {renderFormattedMarkdown(activeProject.detailed_description)}
                  </div>
                </div>
              )}

              {/* TAB 3: MCP TOOLS & NEON DB LIVE AUDIT LOGS */}
              {activeRightTab === 'logs' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-700">MCP Tool Calls & Neon DB Audit Trail:</span>
                    <button
                      onClick={() => loadProjectLogs(activeProject.id)}
                      className="text-xs text-[#087E8B] hover:underline flex items-center gap-1 font-semibold cursor-pointer"
                    >
                      <RotateCw size={12} />
                      <span>Refresh</span>
                    </button>
                  </div>

                  {liveLogs.length === 0 ? (
                    <div className="border border-dashed border-gray-300 rounded-xl p-8 text-center text-gray-400 text-xs">
                      No tool logs yet. Actions taken in the left console will stream here.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {liveLogs.map((log) => (
                        <div key={log.id} className="bg-white border border-gray-200 rounded-xl p-3 font-mono text-xs shadow-2xs space-y-1">
                          <div className="flex items-center justify-between text-gray-500 text-[10px]">
                            <span className="font-bold text-[#063B45]">{log.agent_type}</span>
                            <span>{new Date(log.created_at).toLocaleTimeString()}</span>
                          </div>
                          <div className="font-bold text-gray-800">{log.action}</div>
                          {log.mcp_tool_calls && log.mcp_tool_calls.length > 0 && (
                            <div className="bg-gray-900 text-emerald-400 p-2 rounded text-[11px] overflow-x-auto">
                              {JSON.stringify(log.mcp_tool_calls, null, 2)}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

            </div>
          </div>

        </div>
      )}
    </div>
  );
};

export default WebAppAgentView;
