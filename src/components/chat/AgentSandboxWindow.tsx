import React, { useState } from 'react';
import {
  Terminal,
  Cpu,
  CheckCircle2,
  Code2,
  Minimize2,
  Maximize2,
  X,
  Layers,
  ArrowRight
} from 'lucide-react';
import type { TaskPipeline } from '../../data/taskSandboxPipelines';

interface AgentSandboxWindowProps {
  pipeline: TaskPipeline;
  currentStep: number; // 1-indexed, or total+1 if completed
  isExecuting: boolean;
  onClose: () => void;
  logs: string[];
}

export const AgentSandboxWindow: React.FC<AgentSandboxWindowProps> = ({
  pipeline,
  currentStep,
  isExecuting,
  onClose,
  logs
}) => {
  const [activeTab, setActiveTab] = useState<'pipeline' | 'terminal' | 'schema'>('pipeline');
  const [isExpanded, setIsExpanded] = useState<boolean>(false);

  const totalSteps = pipeline.stages.length;
  const progressPercent = Math.min(
    100,
    Math.round(((currentStep - 1 + (isExecuting ? 0.5 : 1)) / totalSteps) * 100)
  );

  const activeStage = pipeline.stages[Math.min(currentStep - 1, totalSteps - 1)];

  return (
    <div
      className={`transition-all duration-300 bg-slate-900 text-slate-100 rounded-2xl border border-cyan-500/30 shadow-2xl overflow-hidden flex flex-col my-4 ${
        isExpanded ? 'fixed inset-4 z-50 my-0 max-w-none' : 'w-full max-w-3xl mx-auto'
      }`}
    >
      {/* Sandbox Window Header */}
      <div className="bg-gradient-to-r from-[#063B45] via-slate-900 to-[#0B252C] px-5 py-3 border-b border-cyan-500/20 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-300 shadow-sm">
            <Cpu size={18} className={isExecuting ? 'animate-spin' : ''} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
                <span>Agent Sandbox Window</span>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              </h3>
              <span className="text-[10px] bg-cyan-900/60 text-cyan-300 border border-cyan-500/30 px-2 py-0.2 rounded-full font-mono uppercase">
                {pipeline.taskType}
              </span>
            </div>
            <p className="text-[11px] text-slate-400">{pipeline.title}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-400 font-mono mr-2">
            <span className="text-[10px] uppercase tracking-wider">Status:</span>
            <span
              className={`font-semibold px-2 py-0.5 rounded text-[10px] ${
                isExecuting
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                  : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
              }`}
            >
              {isExecuting ? 'Executing In Sandbox...' : 'Pipeline Completed'}
            </span>
          </div>

          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            title={isExpanded ? 'Minimize' : 'Expand'}
          >
            {isExpanded ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
          </button>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            title="Close Sandbox"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-slate-800 h-1 relative overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-[#087E8B] via-cyan-400 to-[#00F2FE] transition-all duration-500"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Nav Tabs */}
      <div className="bg-slate-900/90 px-4 py-2 border-b border-slate-800 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('pipeline')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
              activeTab === 'pipeline'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers size={13} />
            <span>Pipeline Breakdown ({currentStep > totalSteps ? totalSteps : currentStep}/{totalSteps})</span>
          </button>

          <button
            onClick={() => setActiveTab('terminal')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
              activeTab === 'terminal'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Terminal size={13} />
            <span>Execution Terminal ({logs.length} events)</span>
          </button>

          <button
            onClick={() => setActiveTab('schema')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
              activeTab === 'schema'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Code2 size={13} />
            <span>Sandbox Schema / AST</span>
          </button>
        </div>

        <span className="text-[10px] text-cyan-400/80 font-mono hidden md:inline">
          Stage: {activeStage ? activeStage.name : 'Completed'}
        </span>
      </div>

      {/* Content Area */}
      <div className="p-5 overflow-y-auto max-h-[380px] space-y-4">
        
        {/* Tab 1: Pipeline Breakdown Stepper */}
        {activeTab === 'pipeline' && (
          <div className="space-y-3">
            {pipeline.stages.map((stage) => {
              const isDone = stage.step < currentStep;
              const isCurrent = stage.step === currentStep && isExecuting;

              return (
                <div
                  key={stage.step}
                  className={`p-3.5 rounded-xl border transition-all ${
                    isCurrent
                      ? 'bg-cyan-950/40 border-cyan-500/60 shadow-lg shadow-cyan-950/50 ring-1 ring-cyan-500/30'
                      : isDone
                      ? 'bg-slate-800/60 border-slate-700/60'
                      : 'bg-slate-900/40 border-slate-800/40 opacity-60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      {/* Step Indicator Node */}
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5 ${
                          isDone
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                            : isCurrent
                            ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400 animate-pulse'
                            : 'bg-slate-800 text-slate-500 border border-slate-700'
                        }`}
                      >
                        {isDone ? <CheckCircle2 size={15} /> : stage.step}
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <h4
                            className={`text-xs font-bold ${
                              isCurrent ? 'text-cyan-300' : isDone ? 'text-slate-200' : 'text-slate-400'
                            }`}
                          >
                            {stage.name}
                          </h4>
                          {isCurrent && (
                            <span className="text-[9px] bg-amber-500/20 text-amber-300 border border-amber-500/30 px-1.5 py-0.2 rounded font-mono uppercase animate-pulse">
                              Active Processing
                            </span>
                          )}
                        </div>

                        <p className="text-[11px] text-slate-300 mt-0.5">{stage.shortDesc}</p>
                        <p className="text-[10px] text-slate-400 mt-1 font-mono">{stage.details}</p>

                        {/* Recent stage logs */}
                        {stage.logs && (
                          <div className="mt-2 space-y-1 bg-black/40 p-2 rounded-lg border border-slate-800">
                            {stage.logs.map((log, lIdx) => (
                              <div key={lIdx} className="text-[10px] font-mono text-cyan-200/80 flex items-center gap-1.5">
                                <ArrowRight size={10} className="text-cyan-400 flex-shrink-0" />
                                <span>{log}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="text-[10px] text-slate-500 font-mono whitespace-nowrap">
                      ~{stage.estimatedDurationMs}ms
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Tab 2: Live Terminal Logs */}
        {activeTab === 'terminal' && (
          <div className="bg-black/80 rounded-xl p-4 font-mono text-xs text-slate-300 border border-slate-800 space-y-1.5 min-h-[220px]">
            <div className="text-[10px] text-slate-500 pb-2 border-b border-slate-800 flex justify-between items-center">
              <span>7SISTERS_AGENT_RUNTIME // SANDBOX STDOUT</span>
              <span className="text-emerald-400">STATUS: LIVE STREAMING</span>
            </div>

            {logs.length === 0 ? (
              <p className="text-slate-600 italic py-4">Waiting for pipeline events...</p>
            ) : (
              logs.map((line, idx) => (
                <div key={idx} className="flex items-start gap-2 leading-relaxed">
                  <span className="text-slate-600 select-none text-[10px]">{`[${idx + 1}]`}</span>
                  <span
                    className={
                      line.includes('OPTIMIZER')
                        ? 'text-cyan-300'
                        : line.includes('BUILDER') || line.includes('SYNTHESIZER')
                        ? 'text-emerald-300'
                        : line.includes('SARVAM') || line.includes('INDIC')
                        ? 'text-amber-300'
                        : line.includes('COMPLETE')
                        ? 'text-purple-300 font-bold'
                        : 'text-slate-300'
                    }
                  >
                    {line}
                  </span>
                </div>
              ))
            )}

            {isExecuting && (
              <div className="flex items-center gap-1.5 text-cyan-400 animate-pulse pt-2 text-[11px]">
                <span>_</span>
                <span>Executing sandbox worker threads...</span>
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Sandbox Schema / AST */}
        {activeTab === 'schema' && (
          <div className="bg-black/80 rounded-xl p-4 font-mono text-xs text-cyan-300 border border-slate-800 overflow-x-auto">
            <div className="text-[10px] text-slate-500 pb-2 mb-2 border-b border-slate-800">
              INTERMEDIATE COMPILER ABSTRACT SYNTAX TREE (AST)
            </div>
            <pre className="text-[11px] leading-relaxed text-emerald-400">
              {activeStage?.samplePayloadPreview || '{\n  "pipelineStatus": "COMPLETED"\n}'}
            </pre>
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="bg-slate-950 px-5 py-2.5 border-t border-slate-800 text-[11px] text-slate-500 flex justify-between items-center">
        <span>7SistersLabs Sovereign Agent Sandbox Environment</span>
        <span>Stage {Math.min(currentStep, totalSteps)} of {totalSteps}</span>
      </div>
    </div>
  );
};
