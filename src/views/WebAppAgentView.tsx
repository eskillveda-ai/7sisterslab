import React, { useState, useEffect } from 'react';
import type { UserProfile, WebAppProject, WebAppLogo, WebAppCollage } from '../types';
import { webAppAgentService } from '../services/webAppAgentService';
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
  X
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

  // Active step in left console
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [liveLogs, setLiveLogs] = useState<any[]>([]);

  // Real MCP Cloud Credentials & Tool Authentication
  const [mcpStatus, setMcpStatus] = useState<any>(null);
  const [isCredentialsModalOpen, setIsCredentialsModalOpen] = useState<boolean>(false);
  const [githubTokenInput, setGithubTokenInput] = useState<string>(authService.getGitHubToken());
  const [vercelTokenInput, setVercelTokenInput] = useState<string>(authService.getVercelToken());
  const [isTestingCredentials, setIsTestingCredentials] = useState<boolean>(false);
  const [credentialFeedback, setCredentialFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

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
    if (list.length > 0 && !activeProject) {
      // Keep dashboard as landing if multiple, or pick latest
    }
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

  // Step 1: Create Project with AI Guidance (Gemini 3.6-Flash)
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

  // Step 1: Select Logo -> Advances to Step 2
  const handleSelectLogo = async (logo: WebAppLogo) => {
    if (!activeProject) return;
    setAiGenerating(true);
    try {
      const updated = await webAppAgentService.selectLogo(activeProject.id, logo);
      setActiveProject({ ...updated });
      setCurrentStep(2);
      loadProjectLogs(activeProject.id);
    } finally {
      setAiGenerating(false);
    }
  };

  // Step 2: Select Collage Design -> Advances to Step 3
  const handleSelectCollage = async (collage: WebAppCollage) => {
    if (!activeProject) return;
    setAiGenerating(true);
    try {
      const updated = await webAppAgentService.selectCollage(activeProject.id, collage);
      setActiveProject({ ...updated });
      setCurrentStep(3);
      loadProjectLogs(activeProject.id);
    } finally {
      setAiGenerating(false);
    }
  };

  // Step 3: Trigger Google Stitch Enhancement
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

  // Step 3: Approve Final Screens -> Advances to Step 4
  const handleSelectFinalScreens = async () => {
    if (!activeProject || !activeProject.stitch_screens) return;
    setAiGenerating(true);
    try {
      const updated = await webAppAgentService.selectFinalScreens(activeProject.id, activeProject.stitch_screens);
      setActiveProject({ ...updated });
      setCurrentStep(4);
      loadProjectLogs(activeProject.id);
    } finally {
      setAiGenerating(false);
    }
  };

  // Step 4: GitHub MCP Repository & Feature Branches
  const handleCreateGitHubRepo = async () => {
    if (!activeProject) return;
    setAiGenerating(true);
    try {
      const updated = await webAppAgentService.connectGitHubAndCreateRepo(
        activeProject.id,
        activeProject.name,
        authService.getGitHubToken()
      );
      setActiveProject({ ...updated });
      loadProjectLogs(activeProject.id);
    } finally {
      setAiGenerating(false);
    }
  };

  // Step 4: Human-in-the-loop Branch Merge
  const handleMergeBranch = async (branchName: string) => {
    if (!activeProject) return;
    setAiGenerating(true);
    try {
      const updated = await webAppAgentService.mergeBranchToDevelop(
        activeProject.id,
        branchName,
        true,
        authService.getGitHubToken()
      );
      setActiveProject({ ...updated });
      loadProjectLogs(activeProject.id);
    } finally {
      setAiGenerating(false);
    }
  };

  // Step 5: Vercel MCP Deploy Preview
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

  // Step 5: Vercel Promote to Production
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
                /web-app-agent
              </span>
            </div>
            <p className="text-xs text-gray-500">
              End-to-End Autonomous Web App Builder powered by Gemini 3.6-Flash & Neon DB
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
              title="Sign In with Google for Social Auth"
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

      {/* Configure MCP Cloud Credentials Modal */}
      {isCredentialsModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-gray-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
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

            {/* Modal Body */}
            <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
              {/* Google Status */}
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

              {/* GitHub PAT */}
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

              {/* Vercel Token */}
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

              {/* Feedback Message */}
              {credentialFeedback && (
                <div className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                  credentialFeedback.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-800 border border-red-200'
                }`}>
                  <CheckCircle2 size={15} />
                  <span>{credentialFeedback.message}</span>
                </div>
              )}
            </div>

            {/* Modal Footer */}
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
          {/* Dashboard Header Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl font-bold text-[#063B45]">
                {currentUser ? `Welcome back, ${(currentUser.name || (currentUser as any).fullName || 'Builder').split(' ')[0]}` : 'Your Web Applications'}
              </h2>
              <p className="text-sm text-gray-500">
                Manage, design, and deploy your full-stack applications to Vercel with Neon DB.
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

          {/* New Project Modal / Expansion */}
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
                    placeholder="e.g., AnamCara Health, PulseLogix, BioNortheast AI"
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

                {/* Quick Templates */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="text-xs text-gray-500 font-medium">Quick Starters:</span>
                  {[
                    { name: 'Dr. Agarwal Telehealth', idea: 'Online doctor booking portal with real-time slot calendar and WhatsApp notifications' },
                    { name: 'Northeast CraftHub', idea: 'Direct-to-consumer marketplace for artisan handlooms from Assam and Manipur' },
                    { name: 'SaaS Metrics Hub', idea: 'Live financial analytics platform with Neon DB serverless sync and automated reporting' }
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

          {/* Project List */}
          {isLoading ? (
            <div className="py-20 flex flex-col items-center justify-center text-gray-400">
              <RotateCw size={32} className="animate-spin text-[#087E8B] mb-3" />
              <p className="text-sm font-medium">Querying Neon DB for your web applications...</p>
            </div>
          ) : projects.length === 0 ? (
            /* Empty State */
            <div className="border-2 border-dashed border-gray-300 rounded-3xl p-12 text-center bg-white shadow-xs">
              <div className="w-16 h-16 rounded-full bg-emerald-50 text-[#087E8B] flex items-center justify-center mx-auto mb-4">
                <Rocket size={32} />
              </div>
              <h3 className="text-xl font-bold text-[#063B45] mb-2">
                No Web App Projects Found
              </h3>
              <p className="text-gray-500 text-sm max-w-md mx-auto mb-6">
                Start your first project! The Gemini 3.6-Flash agent will help you conceptualize your idea, design 5 logos, build web page collages, and deploy to Vercel.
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
            /* Projects Grid */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map((p) => {
                const stepNames = [
                  '1. Ideation & Logo',
                  '2. Collage Designs',
                  '3. Google Stitch',
                  '4. GitHub MCP',
                  '5. Vercel Production'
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
                        <span className="text-gray-400 font-medium">Stage:</span>
                        <span className="font-semibold text-[#087E8B] bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                          {stepNames[(p.current_step || 1) - 1]}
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
                            <span>Live Preview</span>
                            <ExternalLink size={10} />
                          </a>
                        </div>
                      )}

                      <div className="mt-2 flex items-center justify-end text-xs font-bold text-[#063B45] group-hover:translate-x-1 transition-transform">
                        <span>Continue Building</span>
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
        /* ==================== DUAL CONSOLE WORKSPACE ==================== */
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

                <div className="text-xs font-bold text-[#087E8B]">
                  Phase {currentStep} of 5
                </div>
              </div>

              {/* 5-Step Progress Pills */}
              <div className="grid grid-cols-5 gap-1 text-center">
                {[
                  { step: 1, label: 'Ideation' },
                  { step: 2, label: 'Collages' },
                  { step: 3, label: 'Stitch' },
                  { step: 4, label: 'GitHub' },
                  { step: 5, label: 'Vercel' }
                ].map((s) => {
                  const isDone = (activeProject.current_step || 1) > s.step;
                  const isCurrent = currentStep === s.step;
                  return (
                    <button
                      key={s.step}
                      onClick={() => setCurrentStep(s.step)}
                      className={`py-1 px-1 rounded text-[11px] font-semibold transition-all ${
                        isCurrent
                          ? 'bg-[#063B45] text-white shadow-xs'
                          : isDone
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-gray-200 text-gray-500'
                      }`}
                    >
                      {s.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Left Console Dynamic Step Content */}
            <div className="p-5 flex-1 overflow-y-auto space-y-6">
              
              {/* STEP 1: IDEATION & 5 LOGO VARIATIONS */}
              {currentStep === 1 && (
                <div className="space-y-4">
                  <div className="bg-emerald-50/50 border border-emerald-200 rounded-xl p-3.5">
                    <h3 className="text-xs font-bold text-[#063B45] flex items-center gap-1.5 uppercase tracking-wider mb-1">
                      <Sparkles size={14} className="text-[#087E8B]" />
                      Idea Architecture & 5 Logo Options
                    </h3>
                    <p className="text-xs text-gray-600">
                      Gemini 3.6-Flash has analyzed your idea and formulated 5 distinct brand logos. Select your favorite logo to proceed to Web Application Collage Design.
                    </p>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-gray-700 mb-2">Select 1 of 5 Generated Logos:</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {(activeProject.logos || []).map((logo) => {
                        const isSelected = activeProject.selected_logo?.id === logo.id;
                        return (
                          <div
                            key={logo.id}
                            onClick={() => handleSelectLogo(logo)}
                            className={`border-2 rounded-xl p-3 cursor-pointer transition-all flex flex-col justify-between ${
                              isSelected
                                ? 'border-[#087E8B] bg-emerald-50/50 shadow-md ring-2 ring-[#087E8B]/20'
                                : 'border-gray-200 hover:border-gray-300 bg-white hover:shadow-sm'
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
                                {isSelected && <CheckCircle2 size={16} className="text-[#087E8B]" />}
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

              {/* STEP 2: 5 COLLAGE DESIGNS */}
              {currentStep === 2 && (
                <div className="space-y-4">
                  <div className="bg-purple-50/50 border border-purple-200 rounded-xl p-3.5">
                    <h3 className="text-xs font-bold text-purple-900 flex items-center gap-1.5 uppercase tracking-wider mb-1">
                      <Layers size={14} className="text-purple-600" />
                      Web Application Design Collages
                    </h3>
                    <p className="text-xs text-gray-600">
                      Our design agent paired your selected logo with your technical specifications to render 5 distinct collage layout themes. Choose one to send to Google Stitch.
                    </p>
                  </div>

                  <div className="space-y-3">
                    {(activeProject.collages || []).map((col) => {
                      const isSelected = activeProject.selected_collage?.id === col.id;
                      return (
                        <div
                          key={col.id}
                          onClick={() => handleSelectCollage(col)}
                          className={`border-2 rounded-xl p-4 cursor-pointer transition-all ${
                            isSelected
                              ? 'border-[#087E8B] bg-emerald-50/30 shadow-md ring-2 ring-[#087E8B]/20'
                              : 'border-gray-200 hover:border-gray-300 bg-white'
                          }`}
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <h4 className="font-bold text-sm text-[#063B45]">{col.title}</h4>
                              <p className="text-xs text-gray-500">{col.tagline}</p>
                            </div>
                            {isSelected && <CheckCircle2 size={18} className="text-[#087E8B]" />}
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
                </div>
              )}

              {/* STEP 3: GOOGLE STITCH ENHANCEMENT */}
              {currentStep === 3 && (
                <div className="space-y-4">
                  <div className="bg-cyan-50/50 border border-cyan-200 rounded-xl p-3.5">
                    <h3 className="text-xs font-bold text-cyan-900 flex items-center gap-1.5 uppercase tracking-wider mb-1">
                      <Globe size={14} className="text-cyan-600" />
                      Google Stitch Authorization & Enhancement
                    </h3>
                    <p className="text-xs text-gray-600">
                      Connect to Google Stitch with social login authorization. Stitch generates multi-page wireframes and applies design enhancements.
                    </p>
                  </div>

                  {activeProject.stitch_status !== 'enhanced' ? (
                    <div className="border border-gray-200 rounded-xl p-6 text-center bg-gray-50 space-y-3">
                      <div className="w-12 h-12 rounded-full bg-cyan-100 text-cyan-700 flex items-center justify-center mx-auto">
                        <Globe size={24} />
                      </div>
                      <h4 className="font-bold text-sm text-gray-800">Authorize Google Stitch Engine</h4>
                      <p className="text-xs text-gray-500 max-w-sm mx-auto">
                        Authorize with social login to generate individual page screens (Landing, Dashboard, Studio, Analytics, Settings).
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
                            <span>Authorize & Generate Enhanced Screens</span>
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

                      {(activeProject.stitch_screens || []).map((scr) => (
                        <div key={scr.id} className="border border-gray-200 rounded-xl p-3.5 bg-white shadow-2xs">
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
                        onClick={handleSelectFinalScreens}
                        disabled={aiGenerating}
                        className="w-full mt-4 py-2.5 bg-[#063B45] hover:bg-[#087E8B] text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <span>Approve Final Screens & Open GitHub MCP</span>
                        <ChevronRight size={14} />
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* STEP 4: GITHUB MCP & HUMAN-IN-THE-LOOP */}
              {currentStep === 4 && (
                <div className="space-y-4">
                  <div className="bg-slate-900 text-white rounded-xl p-3.5">
                    <h3 className="text-xs font-bold text-[#FFD166] flex items-center gap-1.5 uppercase tracking-wider mb-1">
                      <Code2 size={14} />
                      GitHub MCP Integration & Human-in-the-Loop
                    </h3>
                    <p className="text-xs text-gray-300">
                      The GitHub MCP tool links your repository, organizes modular feature branches, and waits for your human review before merging into the develop branch.
                    </p>
                  </div>

                  {!activeProject.github_repo ? (
                    <div className="border border-gray-200 rounded-xl p-6 text-center bg-gray-50 space-y-3">
                      <GitBranch size={28} className="mx-auto text-gray-600" />
                      <h4 className="font-bold text-sm text-gray-800">Initialize GitHub Repository</h4>
                      <p className="text-xs text-gray-500 max-w-sm mx-auto">
                        Create repository <span className="font-mono font-bold text-[#063B45]">{activeProject.name.toLowerCase().replace(/\s+/g, '-')}</span> and establish feature branch hierarchy.
                      </p>
                      <button
                        onClick={handleCreateGitHubRepo}
                        disabled={aiGenerating}
                        className="px-5 py-2.5 bg-[#063B45] hover:bg-[#087E8B] text-white rounded-xl text-xs font-bold shadow-md transition-all inline-flex items-center gap-2 cursor-pointer"
                      >
                        {aiGenerating ? <RotateCw size={14} className="animate-spin" /> : <GitPullRequest size={14} />}
                        <span>Create Repo & Feature Branches via MCP</span>
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 bg-gray-50 border border-gray-200 rounded-xl">
                        <div className="flex items-center gap-2">
                          <Code2 size={16} className="text-gray-700" />
                          <span className="text-xs font-mono font-bold text-gray-800">
                            {activeProject.github_repo.full_name}
                          </span>
                        </div>
                        <a
                          href={activeProject.github_repo.html_url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs text-purple-600 hover:underline flex items-center gap-1 font-semibold"
                        >
                          <span>Open Git</span>
                          <ExternalLink size={12} />
                        </a>
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <h4 className="text-xs font-bold text-gray-700">Feature Branches (Human-in-the-Loop):</h4>
                        <span className="text-[10px] text-gray-400 font-mono">Target: develop</span>
                      </div>

                      {(activeProject.github_branches || []).map((branch) => {
                        const isMerged = branch.status === 'merged_to_develop';
                        return (
                          <div key={branch.name} className="border border-gray-200 rounded-xl p-3 bg-white space-y-2">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-1.5">
                                <GitBranch size={14} className="text-[#087E8B]" />
                                <span className="font-mono font-bold text-xs text-gray-900">{branch.name}</span>
                              </div>
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                  isMerged
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-amber-100 text-amber-800'
                                }`}
                              >
                                {isMerged ? 'Merged to develop' : 'Pending Approval'}
                              </span>
                            </div>

                            <p className="text-xs text-gray-500">{branch.description}</p>

                            <div className="flex items-center justify-between pt-1 text-[11px] border-t border-gray-100">
                              <span className="text-gray-400 font-mono">{branch.changes_summary}</span>
                              {!isMerged ? (
                                <button
                                  onClick={() => handleMergeBranch(branch.name)}
                                  disabled={aiGenerating}
                                  className="px-3 py-1 bg-[#087E8B] hover:bg-[#063B45] text-white rounded-lg font-bold text-[10px] transition-all flex items-center gap-1 cursor-pointer"
                                >
                                  <ShieldCheck size={12} />
                                  <span>Approve & Merge</span>
                                </button>
                              ) : (
                                <span className="text-emerald-600 font-semibold flex items-center gap-1">
                                  <Check size={12} />
                                  <span>Merged</span>
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}

                      <button
                        onClick={() => setCurrentStep(5)}
                        className="w-full mt-4 py-2.5 bg-[#063B45] hover:bg-[#087E8B] text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <span>Proceed to Vercel Deployment Tab</span>
                        <ChevronRight size={14} />
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* STEP 5: VERCEL MCP & PRODUCTION PROMOTION */}
              {currentStep === 5 && (
                <div className="space-y-4">
                  <div className="bg-black text-white rounded-xl p-3.5">
                    <h3 className="text-xs font-bold text-white flex items-center gap-1.5 uppercase tracking-wider mb-1">
                      <Terminal size={14} className="text-cyan-400" />
                      Vercel Deployment & Production Promotion
                    </h3>
                    <p className="text-xs text-gray-400">
                      The Vercel MCP tool syncs with your <span className="text-cyan-400 font-mono">develop</span> branch, deploys a preview version, and allows one-click promotion to production.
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
                        ? 'w-full min-h-[500px]'
                        : deviceMode === 'tablet'
                        ? 'w-[480px] min-h-[500px]'
                        : 'w-[320px] min-h-[500px]'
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
                      
                      {/* If Vercel Live or Preview exists, show preview card */}
                      {activeProject.vercel_project?.preview_url ? (
                        <div className="w-full text-center space-y-4">
                          <div className="w-20 h-20 mx-auto rounded-2xl overflow-hidden shadow-md">
                            {activeProject.selected_logo && (
                              <div
                                className="w-full h-full"
                                dangerouslySetInnerHTML={{ __html: activeProject.selected_logo.svg }}
                              />
                            )}
                          </div>
                          <h3 className="text-lg font-black text-[#063B45]">{activeProject.name}</h3>
                          <p className="text-xs text-gray-500 max-w-sm mx-auto">{activeProject.summary_idea}</p>

                          <div className="p-4 bg-white border border-emerald-200 rounded-xl shadow-xs max-w-sm mx-auto text-left space-y-2">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-semibold text-gray-700">Deployment Status:</span>
                              <span className="text-emerald-600 font-bold">READY (Vercel)</span>
                            </div>
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-semibold text-gray-700">Database:</span>
                              <span className="text-[#087E8B] font-bold">Neon Serverless Postgres</span>
                            </div>
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-semibold text-gray-700">AI Model:</span>
                              <span className="text-purple-600 font-bold">Gemini 3.6-Flash</span>
                            </div>
                          </div>

                          <a
                            href={activeProject.vercel_project.preview_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#063B45] text-white text-xs font-bold rounded-xl hover:bg-[#087E8B] shadow-md transition-all"
                          >
                            <span>Launch Live Web Application</span>
                            <ExternalLink size={14} />
                          </a>
                        </div>
                      ) : activeProject.selected_collage ? (
                        /* Selected Collage Preview */
                        <div className="w-full space-y-4">
                          <div className="flex items-center justify-between border-b border-gray-200 pb-2">
                            <span className="text-xs font-bold text-gray-700">Selected Layout:</span>
                            <span className="text-xs font-bold text-[#087E8B]">{activeProject.selected_collage.title}</span>
                          </div>
                          <div
                            className="w-full rounded-xl overflow-hidden shadow-md"
                            dangerouslySetInnerHTML={{ __html: activeProject.selected_collage.layout_preview_svg }}
                          />
                        </div>
                      ) : activeProject.selected_logo ? (
                        /* Selected Logo Preview */
                        <div className="text-center space-y-3">
                          <span className="text-xs text-gray-400 font-medium">Selected Logo Design</span>
                          <div className="w-40 h-40 mx-auto rounded-2xl overflow-hidden shadow-lg border border-gray-200">
                            <div
                              className="w-full h-full"
                              dangerouslySetInnerHTML={{ __html: activeProject.selected_logo.svg }}
                            />
                          </div>
                          <h4 className="font-bold text-sm text-[#063B45]">{activeProject.selected_logo.name}</h4>
                          <span className="text-xs text-gray-500">{activeProject.selected_logo.style}</span>
                        </div>
                      ) : (
                        /* Default Ideation Hero Preview */
                        <div className="text-center space-y-3 py-10">
                          <Palette size={48} className="mx-auto text-gray-300" />
                          <h4 className="font-bold text-sm text-gray-700">Visual Stage Ready</h4>
                          <p className="text-xs text-gray-500 max-w-xs mx-auto">
                            Choose a logo in the Left Console to watch the real-time visual canvas update.
                          </p>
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
