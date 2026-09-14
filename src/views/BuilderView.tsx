import React, { useState } from 'react';
import type { TabType } from '../types';
import { LANGUAGES } from '../data/mockData';
import { PlusCircle, CheckCircle2, ArrowRight, ArrowLeft, Upload, FileText, Check, Rocket, Sparkles } from 'lucide-react';
import { translate } from '../utils/translations';

interface BuilderViewProps {
  setActiveTab: (tab: TabType) => void;
  selectedLanguage?: string;
}

export const BuilderView: React.FC<BuilderViewProps> = ({ setActiveTab, selectedLanguage = 'as' }) => {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [isPublished, setIsPublished] = useState<boolean>(false);

  // Form State
  const [agentName, setAgentName] = useState('Meghalaya Tourism & Eco Guide');
  const [description, setDescription] = useState('AI guide for exploring Sohra, Nokrek Biosphere, and Khasi-Garo eco-tourism trails.');
  const [supportedLangs, setSupportedLangs] = useState<string[]>(['kha', 'grt', 'as']);
  const [systemRole, setSystemRole] = useState('Friendly, knowledgeable cultural guide and ecotourism expert for Meghalaya.');
  const [systemBoundaries, setSystemBoundaries] = useState('Never give unauthorized travel permits. Recommend certified local guides.');
  const [knowledgeFiles, setKnowledgeFiles] = useState<string[]>(['Meghalaya_Ecotourism_Gazette_2026.pdf', 'Sohra_Homestays_Verified.csv']);
  const [selectedTools, setSelectedTools] = useState<string[]>(['search', 'voice', 'translate']);

  const steps = [
    { num: 1, title: 'Identity', desc: 'Name, icon & language' },
    { num: 2, title: 'Instructions', desc: 'Role, tone & boundaries' },
    { num: 3, title: 'Knowledge', desc: 'PDFs, web & datasets' },
    { num: 4, title: 'Tools', desc: 'Search, speech & API' },
    { num: 5, title: 'Language Lab', desc: 'Multi-lingual prompt test' },
    { num: 6, title: 'Evaluate', desc: 'Accuracy & latency check' },
    { num: 7, title: 'Publish', desc: 'Deploy & embed snippet' },
  ];

  const handleToggleLang = (code: string) => {
    if (supportedLangs.includes(code)) {
      setSupportedLangs(supportedLangs.filter(c => c !== code));
    } else {
      setSupportedLangs([...supportedLangs, code]);
    }
  };

  const handleToggleTool = (toolId: string) => {
    if (selectedTools.includes(toolId)) {
      setSelectedTools(selectedTools.filter(t => t !== toolId));
    } else {
      setSelectedTools([...selectedTools, toolId]);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8 space-y-8">
      
      {/* Studio Header */}
      <div className="bg-gradient-to-r from-[#063B45] to-[#04262E] text-white p-8 rounded-3xl shadow-lg relative overflow-hidden">
        <div className="max-w-2xl space-y-2 relative z-10">
          <span className="badge-orange text-white bg-[#F28C28]/20 border border-[#F28C28]/40">
            {translate('builder.badge', selectedLanguage)}
          </span>
          <h1 className="text-3xl font-extrabold text-white">
            {translate('builder.title', selectedLanguage)}
          </h1>
          <p className="text-sm text-gray-300">
            {translate('builder.subtitle', selectedLanguage)}
          </p>
        </div>
      </div>

      {/* Switch to Web App Agent Platform Banner */}
      <div className="bg-gradient-to-r from-[#087E8B]/10 via-[#FFD166]/15 to-[#087E8B]/10 border border-[#087E8B]/25 p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-3 text-left">
          <div className="w-10 h-10 rounded-xl bg-[#063B45] text-[#FFD166] flex items-center justify-center flex-shrink-0 shadow-md">
            <Rocket size={20} />
          </div>
          <div>
            <div className="text-xs font-extrabold text-[#063B45] flex items-center gap-2">
              <span>Web App Agent Platform (Full-Stack Creator)</span>
              <span className="text-[9px] bg-[#FFD166] text-black px-1.5 py-0.2 rounded-full font-bold uppercase">New</span>
            </div>
            <p className="text-[11px] text-slate-600">
              Build complete web applications with Neon DB, Gemini 3.6-Flash, GitHub MCP repository & Vercel deployments.
            </p>
          </div>
        </div>
        <button
          onClick={() => setActiveTab('web-app-agent')}
          className="btn-primary text-xs whitespace-nowrap flex items-center gap-1.5 py-2 px-4 shadow-xs cursor-pointer"
        >
          <Sparkles size={13} className="text-[#FFD166]" />
          <span>Launch Web App Agent</span>
          <ArrowRight size={14} />
        </button>
      </div>

      {/* Stepper Navigation */}
      <div className="bg-white p-4 rounded-2xl border border-[#063B45]/10 shadow-sm overflow-x-auto">
        <div className="flex items-center justify-between min-w-[700px]">
          {steps.map((step, idx) => {
            const isActive = currentStep === step.num;
            const isDone = currentStep > step.num;

            return (
              <React.Fragment key={step.num}>
                <div 
                  onClick={() => setCurrentStep(step.num)}
                  className="flex items-center gap-3 cursor-pointer group"
                >
                  <div 
                    className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs transition-all ${
                      isDone 
                        ? 'bg-[#2E7D4F] text-white' 
                        : isActive 
                          ? 'bg-[#063B45] text-white ring-4 ring-[#063B45]/15' 
                          : 'bg-[#F0F4F8] text-[#526B74] group-hover:bg-[#063B45]/10'
                    }`}
                  >
                    {isDone ? <Check size={16} /> : step.num}
                  </div>
                  <div>
                    <span className={`text-xs font-bold block ${isActive ? 'text-[#063B45]' : 'text-[#526B74]'}`}>
                      {step.title}
                    </span>
                    <span className="text-[10px] text-[#526B74] hidden xl:block">{step.desc}</span>
                  </div>
                </div>
                {idx < steps.length - 1 && (
                  <div className={`h-0.5 w-8 transition-colors ${isDone ? 'bg-[#2E7D4F]' : 'bg-[#E1E9EC]'}`} />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Main Builder Step Card Content */}
      <div className="glass-card p-8 bg-white space-y-6 min-h-[420px]">
        
        {/* STEP 1: IDENTITY */}
        {currentStep === 1 && (
          <div className="space-y-6 max-w-2xl">
            <h2 className="text-xl font-bold text-[#063B45]">Step 1: Agent Identity & Scope</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#063B45] uppercase mb-1">Agent Name</label>
                <input
                  type="text"
                  value={agentName}
                  onChange={(e) => setAgentName(e.target.value)}
                  className="w-full p-3 rounded-xl bg-[#F0F4F8] border border-[#063B45]/15 text-sm font-medium text-[#063B45] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#063B45] uppercase mb-1">One-line Outcome / Description</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-3 rounded-xl bg-[#F0F4F8] border border-[#063B45]/15 text-sm font-medium text-[#063B45] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#063B45] uppercase mb-2">Supported Language Ecosystems</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {Object.values(LANGUAGES).map((lang) => {
                    const isSelected = supportedLangs.includes(lang.code);
                    return (
                      <button
                        key={lang.code}
                        onClick={() => handleToggleLang(lang.code)}
                        className={`p-3 rounded-xl text-left border transition-all ${
                          isSelected 
                            ? 'bg-[#087E8B]/10 border-[#087E8B] text-[#063B45] font-bold' 
                            : 'bg-[#F0F4F8] border-transparent text-[#526B74] hover:bg-gray-100'
                        }`}
                      >
                        <div className="text-xs">{lang.name}</div>
                        <div className="text-[10px] text-gray-500 font-serif">{lang.nativeName}</div>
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
            <h2 className="text-xl font-bold text-[#063B45]">Step 2: System Instructions & Tone</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#063B45] uppercase mb-1">Agent Role & Persona</label>
                <textarea
                  rows={3}
                  value={systemRole}
                  onChange={(e) => setSystemRole(e.target.value)}
                  className="w-full p-3 rounded-xl bg-[#F0F4F8] border border-[#063B45]/15 text-sm font-medium text-[#063B45] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#063B45] uppercase mb-1">Safety Boundaries & Escalation Rules</label>
                <textarea
                  rows={3}
                  value={systemBoundaries}
                  onChange={(e) => setSystemBoundaries(e.target.value)}
                  className="w-full p-3 rounded-xl bg-[#F0F4F8] border border-[#063B45]/15 text-sm font-medium text-[#063B45] outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: KNOWLEDGE */}
        {currentStep === 3 && (
          <div className="space-y-6 max-w-2xl">
            <h2 className="text-xl font-bold text-[#063B45]">Step 3: Knowledge Base Indexing</h2>

            <div className="border-2 border-dashed border-[#087E8B]/40 rounded-2xl p-8 text-center bg-[#087E8B]/5 space-y-3">
              <div className="w-12 h-12 mx-auto rounded-full bg-[#087E8B]/10 text-[#087E8B] flex items-center justify-center">
                <Upload size={24} />
              </div>
              <h4 className="font-bold text-[#063B45] text-sm">Upload Local Knowledge (PDF, CSV, TXT, Website URLs)</h4>
              <p className="text-xs text-[#526B74]">Drag and drop verified datasets grounded in Northeast India regional topics.</p>
              <button 
                onClick={() => setKnowledgeFiles(prev => [...prev, `New_Dataset_${Date.now()}.pdf`])}
                className="btn-outline text-xs"
              >
                + Add Document
              </button>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold text-[#063B45] uppercase">Indexed Knowledge Files ({knowledgeFiles.length})</span>
              {knowledgeFiles.map((file, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-[#F0F4F8] text-xs font-semibold text-[#063B45]">
                  <div className="flex items-center gap-2">
                    <FileText size={16} className="text-[#087E8B]" />
                    <span>{file}</span>
                  </div>
                  <span className="badge-green text-[10px]">
                    <CheckCircle2 size={12} /> Vector Indexed
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STEP 4: TOOLS */}
        {currentStep === 4 && (
          <div className="space-y-6 max-w-2xl">
            <h2 className="text-xl font-bold text-[#063B45]">Step 4: Enable Capabilities & Tools</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { id: 'search', title: 'Web Search Engine', desc: 'Real-time grounding for Northeast news & weather' },
                { id: 'voice', title: 'Aeneas Speech ASR', desc: 'Speech-to-Text for 8 regional languages' },
                { id: 'translate', title: 'Script Normalizer', desc: 'Dual-script conversion (e.g. Meitei Mayek)' },
                { id: 'calc', title: 'Agronomic Calculator', desc: 'Crop seed & rainfall calculation tool' },
              ].map((tool) => {
                const isSelected = selectedTools.includes(tool.id);
                return (
                  <div
                    key={tool.id}
                    onClick={() => handleToggleTool(tool.id)}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-[#063B45] text-white border-[#063B45] shadow-md'
                        : 'bg-[#F0F4F8] text-[#063B45] border-transparent hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-sm">{tool.title}</h4>
                      <input type="checkbox" checked={isSelected} readOnly className="accent-[#F28C28]" />
                    </div>
                    <p className={`text-xs mt-1 ${isSelected ? 'text-gray-200' : 'text-[#526B74]'}`}>{tool.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 5: LANGUAGE LAB TEST */}
        {currentStep === 5 && (
          <div className="space-y-6 max-w-3xl">
            <h2 className="text-xl font-bold text-[#063B45]">Step 5: Multi-lingual Test Suite</h2>

            <div className="bg-[#F0F4F8] p-5 rounded-2xl space-y-4">
              <div className="text-xs font-bold text-[#063B45]">Side-by-Side Prompt Test across Enabled Languages</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="bg-white p-4 rounded-xl space-y-2 border border-[#063B45]/10">
                  <span className="font-bold text-[#087E8B]">Khasi Output (Latin Script):</span>
                  <p className="text-gray-700 italic">"Khublei! Ha ka ri Meghalaya, Sohra leh Nokrek ki dei ki jaka ba phin sngewtynnad bha..."</p>
                </div>
                <div className="bg-white p-4 rounded-xl space-y-2 border border-[#063B45]/10">
                  <span className="font-bold text-[#2E7D4F]">Garo Output (A·chik Kku):</span>
                  <p className="text-gray-700 italic">"Nambegipa sal! Tura Peak aro Nokrek Biosphere-o re·anina dakchakani..."</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 6: EVALUATE */}
        {currentStep === 6 && (
          <div className="space-y-6 max-w-2xl">
            <h2 className="text-xl font-bold text-[#063B45]">Step 6: Evaluation & Accuracy Metrics</h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
              <div className="bg-[#F0F4F8] p-4 rounded-2xl">
                <span className="text-2xl font-extrabold text-[#2E7D4F] block">94.8%</span>
                <span className="text-[10px] text-[#526B74] uppercase font-bold">Domain Accuracy</span>
              </div>
              <div className="bg-[#F0F4F8] p-4 rounded-2xl">
                <span className="text-2xl font-extrabold text-[#087E8B] block">210ms</span>
                <span className="text-[10px] text-[#526B74] uppercase font-bold">Avg Latency</span>
              </div>
              <div className="bg-[#F0F4F8] p-4 rounded-2xl">
                <span className="text-2xl font-extrabold text-[#063B45] block">1.8%</span>
                <span className="text-[10px] text-[#526B74] uppercase font-bold">Hallucination Rate</span>
              </div>
              <div className="bg-[#F0F4F8] p-4 rounded-2xl">
                <span className="text-2xl font-extrabold text-[#F28C28] block">98.2%</span>
                <span className="text-[10px] text-[#526B74] uppercase font-bold">Citation Score</span>
              </div>
            </div>
          </div>
        )}

        {/* STEP 7: PUBLISH */}
        {currentStep === 7 && (
          <div className="space-y-6 max-w-2xl">
            <h2 className="text-xl font-bold text-[#063B45]">Step 7: Deployment & Publishing</h2>

            {isPublished ? (
              <div className="bg-emerald-50 border border-emerald-300 p-6 rounded-2xl text-center space-y-4">
                <div className="w-12 h-12 mx-auto rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-lg">
                  <CheckCircle2 size={24} />
                </div>
                <h3 className="text-lg font-bold text-emerald-900">Agent Successfully Published to 7S Platform!</h3>
                <p className="text-xs text-emerald-700 max-w-md mx-auto">
                  Your agent is now live in the marketplace and accessible via share link or API endpoint.
                </p>

                <div className="bg-white p-3 rounded-xl border text-xs font-mono flex items-center justify-between text-[#063B45]">
                  <span>https://7sisterslabs.org/agents/{agentName.toLowerCase().replace(/\s+/g, '-')}</span>
                  <button 
                    onClick={() => alert("Copied share URL!")}
                    className="btn-outline text-[11px] py-1 px-3"
                  >
                    Copy Link
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-xs text-[#526B74]">
                  Select visibility for <strong>{agentName}</strong>:
                </p>

                <div className="space-y-3">
                  <div className="p-4 rounded-2xl bg-[#F0F4F8] border border-[#063B45]/10 flex items-center justify-between text-xs font-bold text-[#063B45]">
                    <div>
                      <div>Public Marketplace</div>
                      <span className="text-[10px] text-gray-500 font-normal">Available for all users across 7 Sisters Labs</span>
                    </div>
                    <button 
                      onClick={() => setIsPublished(true)}
                      className="btn-primary text-xs"
                    >
                      Publish Publicly
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Wizard Footer Navigation Controls */}
        <div className="pt-6 border-t border-[#E1E9EC] flex items-center justify-between">
          <button
            onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
            disabled={currentStep === 1}
            className="btn-outline text-xs disabled:opacity-40"
          >
            <ArrowLeft size={14} />
            <span>Previous Step</span>
          </button>

          {currentStep < 7 ? (
            <button
              onClick={() => setCurrentStep(Math.min(7, currentStep + 1))}
              className="btn-primary text-xs"
            >
              <span>Next Step</span>
              <ArrowRight size={14} />
            </button>
          ) : (
            <button
              onClick={() => setActiveTab('explore')}
              className="btn-secondary text-xs"
            >
              <PlusCircle size={14} />
              <span>View in Marketplace</span>
              <ArrowRight size={14} />
            </button>
          )}
        </div>

      </div>

    </div>
  );
};
