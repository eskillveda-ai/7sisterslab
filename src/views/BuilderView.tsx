import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { TabType } from '../types';
import { LANGUAGES } from '../data/mockData';
import { PageBanner } from '../components/layout/PageBanner';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { InputField } from '../components/ui/InputField';
import { useToast } from '../hooks/useToast';
import {
  PlusCircle,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Upload,
  FileText,
  Check,
  Sparkles,
  Rocket,
  Compass,
  Video,
  Share2,
} from 'lucide-react';
import { cn } from '../lib/cn';

export interface BuilderViewProps {
  setActiveTab?: (tab: TabType) => void;
}

export const BuilderView: React.FC<BuilderViewProps> = ({ setActiveTab: propSetActiveTab }) => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [currentStep, setCurrentStep] = useState<number>(1);
  const [isPublished, setIsPublished] = useState<boolean>(false);

  // Form State
  const [agentName, setAgentName] = useState('Meghalaya Tourism & Eco Guide');
  const [description, setDescription] = useState(
    'AI guide for exploring Sohra, Nokrek Biosphere, and Khasi-Garo eco-tourism trails.'
  );
  const [supportedLangs, setSupportedLangs] = useState<string[]>(['kha', 'grt', 'as']);
  const [systemRole, setSystemRole] = useState(
    'Friendly, knowledgeable cultural guide and ecotourism expert for Meghalaya.'
  );
  const [systemBoundaries, setSystemBoundaries] = useState(
    'Never give unauthorized travel permits. Recommend certified local guides.'
  );
  const [knowledgeFiles, setKnowledgeFiles] = useState<string[]>([
    'Meghalaya_Ecotourism_Gazette_2026.pdf',
    'Sohra_Homestays_Verified.csv',
  ]);
  const [selectedTools, setSelectedTools] = useState<string[]>(['search', 'voice', 'translate']);

  const steps = [
    { num: 1, title: 'Identity', desc: 'Name, icon & languages' },
    { num: 2, title: 'Instructions', desc: 'Role, tone & boundaries' },
    { num: 3, title: 'Knowledge', desc: 'PDFs, web & datasets' },
    { num: 4, title: 'Tools', desc: 'Search, speech & API' },
    { num: 5, title: 'Language Lab', desc: 'Multi-lingual prompt test' },
    { num: 6, title: 'Evaluate', desc: 'Accuracy & latency check' },
    { num: 7, title: 'Publish', desc: 'Deploy & embed snippet' },
  ];

  const handleToggleLang = (code: string) => {
    if (supportedLangs.includes(code)) {
      setSupportedLangs(supportedLangs.filter((c) => c !== code));
    } else {
      setSupportedLangs([...supportedLangs, code]);
    }
  };

  const handleToggleTool = (toolId: string) => {
    if (selectedTools.includes(toolId)) {
      setSelectedTools(selectedTools.filter((t) => t !== toolId));
    } else {
      setSelectedTools([...selectedTools, toolId]);
    }
  };

  const handleCopyLink = () => {
    const url = `https://7sisterslab.org/agents/${agentName.toLowerCase().replace(/\s+/g, '-')}`;
    navigator.clipboard?.writeText?.(url);
    showToast({
      type: 'success',
      title: 'Link Copied',
      message: 'Direct agent link copied to clipboard!',
    });
  };

  const handleFinish = () => {
    if (propSetActiveTab) {
      propSetActiveTab('explore');
    } else {
      navigate('/explore');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Studio Header */}
      <PageBanner
        badge="7S Studio -No-Code Agent Builder"
        title="Create Your Custom Northeast AI Agent"
        description="Turn sovereign domain knowledge and local datasets into deployable multi-lingual AI agents. Zero programming required."
      />

      {/* Switch to Studio Agents Banner */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-gradient-to-r from-(--secondary-muted) via-amber-500/10 to-(--secondary-muted) border border-(--secondary)/25 p-4 rounded-2xl flex flex-col justify-between gap-3 shadow-2xs">
          <div className="flex items-center gap-3 text-left">
            <div className="w-10 h-10 rounded-xl bg-(--primary) text-(--accent) flex items-center justify-center shrink-0 shadow-md">
              <Rocket size={20} />
            </div>
            <div>
              <div className="text-xs font-extrabold text-(--text-primary) flex items-center gap-2">
                <span>Web Builder AI Agent</span>
                <span className="text-[9px] bg-(--accent) text-black px-1.5 py-0.2 rounded-full font-bold uppercase">New</span>
              </div>
              <p className="text-[11px] text-(--text-secondary) mt-0.5">
                Full-stack web applications with Neon DB, Gemini 3.8-Flash, GitHub MCP & Vercel.
              </p>
            </div>
          </div>
          <button
            onClick={() => navigate('/web-app-agent')}
            className="btn-primary text-xs whitespace-nowrap flex items-center justify-center gap-1.5 py-2 px-4 shadow-2xs cursor-pointer self-start"
          >
            <Sparkles size={13} className="text-(--accent)" />
            <span>Launch Web Builder</span>
            <ArrowRight size={14} />
          </button>
        </div>

        <div className="bg-gradient-to-r from-amber-500/10 via-(--secondary-muted) to-amber-500/10 border border-amber-500/30 p-4 rounded-2xl flex flex-col justify-between gap-3 shadow-2xs">
          <div className="flex items-center gap-3 text-left">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-(--secondary) text-white flex items-center justify-center shrink-0 shadow-md">
              <Compass size={20} />
            </div>
            <div>
              <div className="text-xs font-extrabold text-(--text-primary) flex items-center gap-2">
                <span>Interior Designer AI Agent</span>
                <span className="text-[9px] bg-amber-400 text-amber-950 px-1.5 py-0.2 rounded-full font-black uppercase">SpatialCraft</span>
              </div>
              <p className="text-[11px] text-(--text-secondary) mt-0.5">
                Design dream homes with 2.5D spatial canvas, 36″ ADA clearance, Vastu compliance & Gemini Multimodal.
              </p>
            </div>
          </div>
          <button
            onClick={() => navigate('/interior-designer')}
            className="btn-primary text-xs whitespace-nowrap flex items-center justify-center gap-1.5 py-2 px-4 shadow-2xs cursor-pointer self-start"
          >
            <Sparkles size={13} className="text-amber-400" />
            <span>Launch Interior Designer</span>
            <ArrowRight size={14} />
          </button>
        </div>

        <div className="bg-gradient-to-r from-red-500/10 via-rose-500/10 to-amber-500/10 border border-red-500/30 p-4 rounded-2xl flex flex-col justify-between gap-3 shadow-2xs">
          <div className="flex items-center gap-3 text-left">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-red-600 to-amber-500 text-white flex items-center justify-center shrink-0 shadow-md">
              <Video size={20} />
            </div>
            <div>
              <div className="text-xs font-extrabold text-(--text-primary) flex items-center gap-2">
                <span>AI YouTube Studio Agent</span>
                <span className="text-[9px] bg-red-500 text-white px-1.5 py-0.2 rounded-full font-black uppercase">Studio v2.4</span>
              </div>
              <p className="text-[11px] text-(--text-secondary) mt-0.5">
                Video deconstruction, LivePortrait avatar compositing, Gemini 3.8 Flash & Sarvam Indic TTS.
              </p>
            </div>
          </div>
          <button
            onClick={() => navigate('/youtube-studio')}
            className="btn-primary text-xs whitespace-nowrap flex items-center justify-center gap-1.5 py-2 px-4 shadow-2xs cursor-pointer self-start bg-red-600 hover:bg-red-700 text-white"
          >
            <Sparkles size={13} className="text-amber-300" />
            <span>Launch YouTube Studio</span>
            <ArrowRight size={14} />
          </button>
        </div>

        <div className="bg-gradient-to-r from-purple-500/10 via-indigo-500/10 to-purple-500/10 border border-purple-500/30 p-4 rounded-2xl flex flex-col justify-between gap-3 shadow-2xs">
          <div className="flex items-center gap-3 text-left">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-md">
              <Share2 size={20} />
            </div>
            <div>
              <div className="text-xs font-extrabold text-(--text-primary) flex items-center gap-2">
                <span>Social AI Agent Studio</span>
                <span className="text-[9px] bg-purple-500 text-white px-1.5 py-0.2 rounded-full font-black uppercase">Gemini 2.5 Flash</span>
              </div>
              <p className="text-[11px] text-(--text-secondary) mt-0.5">
                Multi-agent reel creation, 9:16 video editor, captions, YouTube & multi-platform publishing.
              </p>
            </div>
          </div>
          <button
            onClick={() => navigate('/social-agent')}
            className="btn-primary text-xs whitespace-nowrap flex items-center justify-center gap-1.5 py-2 px-4 shadow-2xs cursor-pointer self-start bg-purple-600 hover:bg-purple-700 text-white"
          >
            <Sparkles size={13} className="text-amber-300" />
            <span>Launch Social Agent</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>

      {/* Stepper Navigation */}
      <div className="bg-(--bg-surface) p-4 rounded-2xl border border-(--border-default) shadow-sm overflow-x-auto">
        <nav aria-label="Builder steps" className="flex items-center justify-between min-w-162.5 px-2">
          {steps.map((step, idx) => {
            const isActive = currentStep === step.num;
            const isDone = currentStep > step.num;

            return (
              <React.Fragment key={step.num}>
                <button
                  type="button"
                  onClick={() => setCurrentStep(step.num)}
                  aria-current={isActive ? 'step' : undefined}
                  className="flex items-center gap-3 cursor-pointer group text-left focus-visible:outline-2 focus-visible:outline-(--border-focus) rounded-xl p-1"
                >
                  <div
                    className={cn(
                      'w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs transition-all shrink-0',
                      isDone
                        ? 'bg-(--success) text-white'
                        : isActive
                        ? 'bg-(--primary) text-white ring-4 ring-(--primary)/15 shadow-sm'
                        : 'bg-(--bg-elevated) text-(--text-secondary) group-hover:bg-(--primary-muted)'
                    )}
                  >
                    {isDone ? <Check size={16} aria-hidden="true" /> : step.num}
                  </div>
                  <div>
                    <span
                      className={cn(
                        'text-xs font-bold block',
                        isActive ? 'text-(--text-primary)' : 'text-(--text-secondary)'
                      )}
                    >
                      {step.title}
                    </span>
                    <span className="text-[10px] text-(--text-muted) hidden xl:block">
                      {step.desc}
                    </span>
                  </div>
                </button>
                {idx < steps.length - 1 && (
                  <div
                    className={cn(
                      'h-0.5 w-6 sm:w-10 transition-colors shrink-0',
                      isDone ? 'bg-(--success)' : 'bg-(--border-default)'
                    )}
                    aria-hidden="true"
                  />
                )}
              </React.Fragment>
            );
          })}
        </nav>
      </div>

      {/* Main Builder Step Card Content */}
      <div className="glass-card p-6 sm:p-8 bg-(--bg-surface) space-y-6 min-h-105 border border-(--border-default)">
        {/* STEP 1: IDENTITY */}
        {currentStep === 1 && (
          <div className="space-y-6 max-w-2xl">
            <h2 className="text-xl font-bold text-(--text-primary)">
              Step 1: Agent Identity & Scope
            </h2>

            <div className="space-y-4">
              <InputField
                label="Agent Name"
                type="text"
                value={agentName}
                onChange={(e) => setAgentName(e.target.value)}
                placeholder="e.g. Assamese Crop Advisor"
              />

              <InputField
                label="One-line Outcome / Description"
                textareaMode
                rows={3}
                textareaValue={description}
                onTextareaChange={(e) => setDescription(e.target.value)}
              />

              <div className="space-y-2">
                <label className="block text-xs font-bold text-(--text-primary) uppercase">
                  Supported Language Ecosystems
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {Object.values(LANGUAGES).map((lang) => {
                    const isSelected = supportedLangs.includes(lang.code);
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => handleToggleLang(lang.code)}
                        className={cn(
                          'p-3 rounded-xl text-left border transition-all cursor-pointer select-none',
                          isSelected
                            ? 'bg-(--secondary-muted) border-(--secondary) text-(--text-primary) font-bold shadow-sm'
                            : 'bg-(--bg-elevated) border-transparent text-(--text-secondary) hover:border-(--border-default)'
                        )}
                      >
                        <div className="text-xs font-semibold">{lang.name}</div>
                        <div className="text-[10px] text-(--text-muted) font-serif">
                          {lang.nativeName}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: INSTRUCTIONS */}
        {currentStep === 2 && (
          <div className="space-y-6 max-w-2xl">
            <h2 className="text-xl font-bold text-(--text-primary)">
              Step 2: System Instructions & Tone
            </h2>

            <div className="space-y-4">
              <InputField
                label="Agent Role & Persona"
                textareaMode
                rows={3}
                textareaValue={systemRole}
                onTextareaChange={(e) => setSystemRole(e.target.value)}
              />

              <InputField
                label="Safety Boundaries & Escalation Rules"
                textareaMode
                rows={3}
                textareaValue={systemBoundaries}
                onTextareaChange={(e) => setSystemBoundaries(e.target.value)}
              />
            </div>
          </div>
        )}

        {/* STEP 3: KNOWLEDGE */}
        {currentStep === 3 && (
          <div className="space-y-6 max-w-2xl">
            <h2 className="text-xl font-bold text-(--text-primary)">
              Step 3: Knowledge Base Indexing
            </h2>

            <div className="border-2 border-dashed border-(--secondary)/40 rounded-2xl p-8 text-center bg-(--secondary-muted)/30 space-y-3">
              <div className="w-12 h-12 mx-auto rounded-full bg-(--secondary-muted) text-(--secondary) flex items-center justify-center">
                <Upload size={24} aria-hidden="true" />
              </div>
              <h3 className="font-bold text-(--text-primary) text-sm">
                Upload Local Knowledge (PDF, CSV, TXT, Website URLs)
              </h3>
              <p className="text-xs text-(--text-secondary) max-w-md mx-auto">
                Drag and drop verified datasets grounded in Northeast India regional topics.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const newName = `New_Curated_Corpus_${Date.now().toString().slice(-4)}.pdf`;
                  setKnowledgeFiles((prev) => [...prev, newName]);
                  showToast({
                    type: 'success',
                    title: 'Document Uploaded',
                    message: `${newName} queued for neural vector embedding.`,
                  });
                }}
              >
                + Add Document
              </Button>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold text-(--text-primary) uppercase">
                Indexed Knowledge Files ({knowledgeFiles.length})
              </span>
              {knowledgeFiles.map((file, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 rounded-xl bg-(--bg-elevated) text-xs font-semibold text-(--text-primary) border border-(--border-subtle)"
                >
                  <div className="flex items-center gap-2">
                    <FileText size={16} className="text-(--secondary)" aria-hidden="true" />
                    <span>{file}</span>
                  </div>
                  <Badge variant="green" size="sm">
                    <CheckCircle2 size={12} aria-hidden="true" /> Vector Indexed
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STEP 4: TOOLS */}
        {currentStep === 4 && (
          <div className="space-y-6 max-w-2xl">
            <h2 className="text-xl font-bold text-(--text-primary)">
              Step 4: Enable Capabilities & Tools
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                {
                  id: 'search',
                  title: 'Web Search Engine',
                  desc: 'Real-time grounding for Northeast news & weather',
                },
                {
                  id: 'voice',
                  title: 'Aeneas Speech ASR',
                  desc: 'Speech-to-Text for 8 regional languages',
                },
                {
                  id: 'translate',
                  title: 'Script Normalizer',
                  desc: 'Dual-script conversion (e.g. Meitei Mayek)',
                },
                {
                  id: 'calc',
                  title: 'Agronomic Calculator',
                  desc: 'Crop seed & rainfall calculation tool',
                },
              ].map((tool) => {
                const isSelected = selectedTools.includes(tool.id);
                return (
                  <div
                    key={tool.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => handleToggleTool(tool.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleToggleTool(tool.id);
                      }
                    }}
                    className={cn(
                      'p-4 rounded-2xl border cursor-pointer transition-all select-none focus-visible:outline-2 focus-visible:outline-(--border-focus)',
                      isSelected
                        ? 'bg-(--primary) text-white border-(--primary) shadow-md'
                        : 'bg-(--bg-elevated) text-(--text-primary) border-transparent hover:border-(--border-default)'
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-sm">{tool.title}</h3>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        readOnly
                        aria-label={`Enable ${tool.title}`}
                        className="accent-(--accent) pointer-events-none"
                      />
                    </div>
                    <p
                      className={cn(
                        'text-xs mt-1 leading-relaxed',
                        isSelected ? 'text-gray-200' : 'text-(--text-secondary)'
                      )}
                    >
                      {tool.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 5: LANGUAGE LAB TEST */}
        {currentStep === 5 && (
          <div className="space-y-6 max-w-3xl">
            <h2 className="text-xl font-bold text-(--text-primary)">
              Step 5: Multi-lingual Test Suite
            </h2>

            <div className="bg-(--bg-elevated) p-5 rounded-2xl space-y-4 border border-(--border-default)">
              <div className="text-xs font-bold text-(--text-primary)">
                Side-by-Side Prompt Test across Enabled Languages
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="bg-(--bg-surface) p-4 rounded-xl space-y-2 border border-(--border-default)">
                  <span className="font-bold text-(--secondary)">Khasi Output (Latin Script):</span>
                  <p className="text-(--text-secondary) italic">
                    "Khublei! Ha ka ri Meghalaya, Sohra leh Nokrek ki dei ki jaka ba phin sngewtynnad bha..."
                  </p>
                </div>
                <div className="bg-(--bg-surface) p-4 rounded-xl space-y-2 border border-(--border-default)">
                  <span className="font-bold text-(--success)">Garo Output (A·chik Kku):</span>
                  <p className="text-(--text-secondary) italic">
                    "Nambegipa sal! Tura Peak aro Nokrek Biosphere-o re·anina dakchakani..."
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 6: EVALUATE */}
        {currentStep === 6 && (
          <div className="space-y-6 max-w-2xl">
            <h2 className="text-xl font-bold text-(--text-primary)">
              Step 6: Evaluation & Accuracy Metrics
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
              <div className="bg-(--bg-elevated) p-4 rounded-2xl border border-(--border-subtle)">
                <span className="text-2xl font-extrabold text-(--success) block">94.8%</span>
                <span className="text-[10px] text-(--text-secondary) uppercase font-bold">
                  Domain Accuracy
                </span>
              </div>
              <div className="bg-(--bg-elevated) p-4 rounded-2xl border border-(--border-subtle)">
                <span className="text-2xl font-extrabold text-(--secondary) block">210ms</span>
                <span className="text-[10px] text-(--text-secondary) uppercase font-bold">
                  Avg Latency
                </span>
              </div>
              <div className="bg-(--bg-elevated) p-4 rounded-2xl border border-(--border-subtle)">
                <span className="text-2xl font-extrabold text-(--text-primary) block">1.8%</span>
                <span className="text-[10px] text-(--text-secondary) uppercase font-bold">
                  Hallucination
                </span>
              </div>
              <div className="bg-(--bg-elevated) p-4 rounded-2xl border border-(--border-subtle)">
                <span className="text-2xl font-extrabold text-(--accent) block">98.2%</span>
                <span className="text-[10px] text-(--text-secondary) uppercase font-bold">
                  Citation Score
                </span>
              </div>
            </div>
          </div>
        )}

        {/* STEP 7: PUBLISH */}
        {currentStep === 7 && (
          <div className="space-y-6 max-w-2xl">
            <h2 className="text-xl font-bold text-(--text-primary)">
              Step 7: Deployment & Publishing
            </h2>

            {isPublished ? (
              <div className="bg-(--success-light) border border-(--success)/30 p-6 rounded-2xl text-center space-y-4">
                <div className="w-12 h-12 mx-auto rounded-full bg-(--success) text-white flex items-center justify-center shadow-lg">
                  <CheckCircle2 size={24} aria-hidden="true" />
                </div>
                <h3 className="text-lg font-bold text-(--text-primary)">
                  Agent Successfully Published to 7S Platform!
                </h3>
                <p className="text-xs text-(--text-secondary) max-w-md mx-auto">
                  Your agent is now live in the marketplace and accessible via share link or API endpoint.
                </p>

                <div className="bg-(--bg-surface) p-3 rounded-xl border border-(--border-default) text-xs font-mono flex items-center justify-between text-(--text-primary) gap-2">
                  <span className="truncate">
                    https://7sisterslab.org/agents/{agentName.toLowerCase().replace(/\s+/g, '-')}
                  </span>
                  <Button variant="outline" size="sm" onClick={handleCopyLink} className="shrink-0 text-[11px] py-1">
                    Copy Link
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-xs text-(--text-secondary)">
                  Select visibility for <strong>{agentName}</strong>:
                </p>

                <div className="p-4 rounded-2xl bg-(--bg-elevated) border border-(--border-default) flex items-center justify-between text-xs font-bold text-(--text-primary)">
                  <div>
                    <div>Public Marketplace</div>
                    <span className="text-[10px] text-(--text-secondary) font-normal">
                      Available for all users across 7 Sisters Lab
                    </span>
                  </div>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      setIsPublished(true);
                      showToast({
                        type: 'success',
                        title: 'Agent Deployed',
                        message: `${agentName} published to live registry.`,
                      });
                    }}
                  >
                    <Sparkles size={14} aria-hidden="true" />
                    <span>Publish Publicly</span>
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Wizard Footer Navigation Controls */}
        <div className="pt-6 border-t border-(--border-default) flex items-center justify-between gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
            disabled={currentStep === 1}
            className="whitespace-nowrap inline-flex items-center gap-1.5"
          >
            <ArrowLeft size={14} aria-hidden="true" className="shrink-0" />
            <span className="whitespace-nowrap">Previous Step</span>
          </Button>

          {currentStep < 7 ? (
            <Button
              variant="primary"
              size="sm"
              onClick={() => setCurrentStep(Math.min(7, currentStep + 1))}
              className="whitespace-nowrap inline-flex items-center gap-1.5"
            >
              <span className="whitespace-nowrap">Next Step</span>
              <ArrowRight size={14} aria-hidden="true" className="shrink-0" />
            </Button>
          ) : (
            <Button
              variant="secondary"
              size="sm"
              onClick={handleFinish}
              className="whitespace-nowrap inline-flex items-center gap-1.5"
            >
              <PlusCircle size={14} aria-hidden="true" className="shrink-0" />
              <span className="whitespace-nowrap">View in Marketplace</span>
              <ArrowRight size={14} aria-hidden="true" className="shrink-0" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
