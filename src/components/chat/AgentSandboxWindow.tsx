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
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Radio,
  Clock,
  Sparkles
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
  const [tracedStageIndex, setTracedStageIndex] = useState<number | null>(null);

  const totalSteps = pipeline.stages.length;
  const progressPercent = Math.min(
    100,
    Math.round(((currentStep - 1 + (isExecuting ? 0.5 : 1)) / totalSteps) * 100)
  );

  // Live active stage based on progress
  const liveStageIndex = Math.min(Math.max(0, currentStep - 1), totalSteps - 1);
  
  // Inspected stage (traced stage if selected by user, otherwise live stage)
  const effectiveStageIndex = tracedStageIndex !== null ? tracedStageIndex : liveStageIndex;
  const inspectedStage = pipeline.stages[effectiveStageIndex] || pipeline.stages[0];

  const isFollowingLive = tracedStageIndex === null || tracedStageIndex === liveStageIndex;

  return (
    <div
      className={`transition-all duration-300 bg-(--bg-surface) text-(--text-primary) border-l border-(--border-default) shadow-xl overflow-hidden flex flex-col h-full ${
        isExpanded ? 'fixed inset-4 z-50 rounded-2xl border' : 'w-full'
      }`}
    >
      {/* Sandbox Window Header */}
      <div className="bg-(--bg-elevated)/60 px-4 py-3 border-b border-(--border-default) flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-(--secondary-muted) border border-(--secondary)/30 flex items-center justify-center text-(--secondary) shadow-xs shrink-0">
            <Cpu size={16} className={isExecuting ? 'animate-spin text-(--secondary)' : ''} />
          </div>
          <div className="truncate">
            <div className="flex items-center gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-(--text-primary) flex items-center gap-1.5">
                <span>Sandbox Pipeline</span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              </h3>
              <span className="text-[10px] bg-(--bg-elevated) text-(--text-secondary) px-2 py-0.2 rounded-full font-mono uppercase font-bold border border-(--border-subtle)">
                {pipeline.taskType}
              </span>
            </div>
            <p className="text-[11px] text-(--text-muted) truncate">{pipeline.title}</p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1.5 text-(--text-muted) hover:text-(--text-primary) hover:bg-(--bg-elevated) rounded-lg transition-colors cursor-pointer"
            title={isExpanded ? 'Minimize' : 'Expand to Fullscreen'}
          >
            {isExpanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>

          <button
            onClick={onClose}
            className="p-1.5 text-(--text-muted) hover:text-(--text-primary) hover:bg-(--bg-elevated) rounded-lg transition-colors cursor-pointer"
            title="Close Sandbox Panel"
          >
            <X size={15} />
          </button>
        </div>
      </div>

      {/* Real-time Progress Bar */}
      <div className="w-full bg-(--bg-elevated) h-1.5 relative overflow-hidden shrink-0">
        <div
          className="h-full bg-linear-to-r from-(--secondary) via-cyan-400 to-(--secondary) transition-all duration-500"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Stage Quick-Trace Navigator Bar */}
      <div className="bg-(--bg-surface) px-3 py-2 border-b border-(--border-default) flex items-center justify-between text-xs shrink-0">
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5">
          <span className="text-[10px] font-bold uppercase text-(--text-muted) mr-1 shrink-0">
            Stages:
          </span>
          {pipeline.stages.map((stg, sIdx) => {
            const isStageDone = stg.step < currentStep;
            const isStageLive = stg.step === currentStep && isExecuting;
            const isSelected = effectiveStageIndex === sIdx;

            return (
              <button
                key={stg.step}
                onClick={() => setTracedStageIndex(sIdx)}
                className={`flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold whitespace-nowrap transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-(--secondary) text-white shadow-xs'
                    : isStageLive
                    ? 'bg-amber-500/20 text-amber-500 border border-amber-500/40 animate-pulse'
                    : isStageDone
                    ? 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/30'
                    : 'bg-(--bg-elevated) text-(--text-secondary) hover:bg-(--bg-surface) border border-(--border-subtle)'
                }`}
                title={`Click to trace Stage ${stg.step}: ${stg.name}`}
              >
                <span>{stg.step}</span>
                {isStageDone && <CheckCircle2 size={10} className={isSelected ? 'text-white' : 'text-emerald-500'} />}
              </button>
            );
          })}
        </div>

        {/* Follow Live Button if user is inspecting another stage */}
        {!isFollowingLive && (
          <button
            onClick={() => setTracedStageIndex(null)}
            className="flex items-center gap-1 text-[10px] font-bold text-(--secondary) bg-(--secondary-muted) hover:bg-(--secondary)/20 px-2 py-1 rounded transition-colors cursor-pointer shrink-0 ml-2 border border-(--secondary)/30"
            title="Return to tracking live stage"
          >
            <Radio size={10} className="animate-pulse" />
            <span>Follow Live</span>
          </button>
        )}
      </div>

      {/* Navigation Tabs (Pipeline / Terminal / AST Schema) */}
      <div className="bg-(--bg-surface) px-3 py-1.5 border-b border-(--border-default) flex items-center justify-between text-xs shrink-0">
        <div className="flex items-center gap-1">
          <button
            onClick={() => setActiveTab('pipeline')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md font-semibold transition-colors cursor-pointer text-xs ${
              activeTab === 'pipeline'
                ? 'bg-(--bg-elevated) text-(--text-primary) border border-(--border-default) shadow-xs'
                : 'text-(--text-muted) hover:text-(--text-primary)'
            }`}
          >
            <Layers size={12} />
            <span>Stages</span>
          </button>

          <button
            onClick={() => setActiveTab('terminal')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md font-semibold transition-colors cursor-pointer text-xs ${
              activeTab === 'terminal'
                ? 'bg-(--bg-elevated) text-(--text-primary) border border-(--border-default) shadow-xs'
                : 'text-(--text-muted) hover:text-(--text-primary)'
            }`}
          >
            <Terminal size={12} />
            <span>Stdout ({logs.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('schema')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md font-semibold transition-colors cursor-pointer text-xs ${
              activeTab === 'schema'
                ? 'bg-(--bg-elevated) text-(--text-primary) border border-(--border-default) shadow-xs'
                : 'text-(--text-muted) hover:text-(--text-primary)'
            }`}
          >
            <Code2 size={12} />
            <span>AST Schema</span>
          </button>
        </div>

        <span className="text-[10px] text-(--text-muted) font-mono">
          Traced: {inspectedStage.step}/{totalSteps}
        </span>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        
        {/* Tab 1: Interactive Stepper & Tracing Inspector */}
        {activeTab === 'pipeline' && (
          <div className="space-y-3">
            
            {/* Traced Stage Detailed Inspection Card */}
            <div className="bg-(--secondary-muted) border border-(--secondary)/30 rounded-xl p-3.5 space-y-2.5 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] bg-(--secondary) text-white px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                    Stage {inspectedStage.step} Tracing
                  </span>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                      inspectedStage.step < currentStep
                        ? 'bg-emerald-500/15 text-emerald-500'
                        : inspectedStage.step === currentStep && isExecuting
                        ? 'bg-amber-500/20 text-amber-500 animate-pulse'
                        : 'bg-(--bg-elevated) text-(--text-muted)'
                    }`}
                  >
                    {inspectedStage.step < currentStep
                      ? 'Status: Completed'
                      : inspectedStage.step === currentStep && isExecuting
                      ? 'Status: Live Executing'
                      : 'Status: Pending'}
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    disabled={effectiveStageIndex <= 0}
                    onClick={() => setTracedStageIndex(Math.max(0, effectiveStageIndex - 1))}
                    className="p-1 rounded bg-(--bg-surface) hover:bg-(--bg-elevated) border border-(--border-default) text-(--text-primary) disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                    title="Previous Stage"
                  >
                    <ChevronLeft size={13} />
                  </button>
                  <button
                    disabled={effectiveStageIndex >= totalSteps - 1}
                    onClick={() => setTracedStageIndex(Math.min(totalSteps - 1, effectiveStageIndex + 1))}
                    className="p-1 rounded bg-(--bg-surface) hover:bg-(--bg-elevated) border border-(--border-default) text-(--text-primary) disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                    title="Next Stage"
                  >
                    <ChevronRight size={13} />
                  </button>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold text-(--text-primary) flex items-center gap-1.5">
                  <Sparkles size={13} className="text-(--secondary)" />
                  <span>{inspectedStage.name}</span>
                </h4>
                <p className="text-[11px] text-(--text-secondary) mt-1 leading-relaxed">
                  {inspectedStage.details}
                </p>
              </div>

              {/* Stage Specific Sub-tasks / Logs */}
              {inspectedStage.logs && inspectedStage.logs.length > 0 && (
                <div className="bg-slate-900 text-slate-100 p-2.5 rounded-lg font-mono text-[10px] space-y-1 overflow-x-auto shadow-inner">
                  <div className="text-slate-400 text-[9px] uppercase tracking-wider pb-1 border-b border-slate-800 flex justify-between">
                    <span>Stage Worker Logs</span>
                    <span className="text-cyan-400 flex items-center gap-1">
                      <Clock size={10} />
                      ~{inspectedStage.estimatedDurationMs}ms
                    </span>
                  </div>
                  {inspectedStage.logs.map((log, lIdx) => (
                    <div key={lIdx} className="text-cyan-200 flex items-start gap-1.5 leading-normal">
                      <ArrowRight size={10} className="text-cyan-400 shrink-0 mt-0.5" />
                      <span className="truncate">{log}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Stepper Pipeline Stage Cards (Click any stage to trace) */}
            <div className="space-y-2 pt-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-(--text-muted) px-1">
                All Pipeline Stages (Click any stage to trace)
              </div>

              {pipeline.stages.map((stage, idx) => {
                const isDone = stage.step < currentStep;
                const isCurrent = stage.step === currentStep && isExecuting;
                const isSelected = effectiveStageIndex === idx;

                return (
                  <div
                    key={stage.step}
                    onClick={() => setTracedStageIndex(idx)}
                    className={`p-3 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-(--secondary-muted) border-(--secondary) shadow-sm ring-1 ring-(--secondary)'
                        : isCurrent
                        ? 'bg-amber-500/10 border-amber-400/60'
                        : isDone
                        ? 'bg-(--bg-surface) border-(--border-default) hover:bg-(--bg-elevated)'
                        : 'bg-(--bg-surface) border-(--border-default) opacity-60 hover:opacity-100 hover:bg-(--bg-elevated)'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="flex items-start gap-2.5">
                        {/* Step Node */}
                        <div
                          className={`w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                            isSelected
                              ? 'bg-(--secondary) text-white shadow-xs'
                              : isDone
                              ? 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/30'
                              : isCurrent
                              ? 'bg-amber-500/20 text-amber-500 border border-amber-500/40 animate-pulse'
                              : 'bg-(--bg-elevated) text-(--text-muted) border border-(--border-subtle)'
                          }`}
                        >
                          {isDone ? <CheckCircle2 size={13} /> : stage.step}
                        </div>

                        <div>
                          <div className="flex items-center gap-1.5">
                            <h5 className={`text-xs font-bold ${isSelected ? 'text-(--secondary) font-extrabold' : 'text-(--text-primary)'}`}>
                              {stage.name}
                            </h5>
                            {isSelected && (
                              <span className="text-[9px] bg-(--secondary) text-white px-1.5 py-0.2 rounded font-bold uppercase">
                                Tracing
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-(--text-secondary) mt-0.5 line-clamp-1">{stage.shortDesc}</p>
                        </div>
                      </div>

                      <span className="text-[10px] text-(--text-muted) font-mono whitespace-nowrap">
                        ~{stage.estimatedDurationMs}ms
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 2: Live Terminal Logs */}
        {activeTab === 'terminal' && (
          <div className="bg-slate-950 rounded-xl p-3.5 font-mono text-xs text-slate-200 border border-slate-800 space-y-1.5 min-h-[260px] shadow-inner">
            <div className="text-[10px] text-slate-400 pb-2 border-b border-slate-800 flex justify-between items-center">
              <span>AGENT_RUNTIME // SANDBOX STDOUT</span>
              <span className={isExecuting ? 'text-amber-400 animate-pulse' : 'text-emerald-400'}>
                {isExecuting ? 'EXECUTING LIVE' : 'STATUS: FINISHED'}
              </span>
            </div>

            {logs.length === 0 ? (
              <p className="text-slate-600 italic py-4">Waiting for pipeline stdout events...</p>
            ) : (
              logs.map((line, idx) => (
                <div key={idx} className="flex items-start gap-1.5 leading-relaxed">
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
              <div className="flex items-center gap-1.5 text-cyan-400 animate-pulse pt-2 text-[10px]">
                <span>_</span>
                <span>Streaming sandbox worker thread progress...</span>
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Sandbox Schema / AST */}
        {activeTab === 'schema' && (
          <div className="bg-slate-950 rounded-xl p-3.5 font-mono text-xs text-cyan-300 border border-slate-800 overflow-x-auto shadow-inner">
            <div className="text-[10px] text-slate-400 pb-2 mb-2 border-b border-slate-800 flex justify-between items-center">
              <span>STAGE {inspectedStage.step} COMPILER AST</span>
              <span className="text-[9px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-mono">
                {pipeline.taskType}
              </span>
            </div>
            <pre className="text-[11px] leading-relaxed text-emerald-400 whitespace-pre-wrap">
              {inspectedStage?.samplePayloadPreview || '{\n  "pipelineStatus": "COMPLETED"\n}'}
            </pre>
          </div>
        )}
      </div>

      {/* Sandbox Footer */}
      <div className="bg-(--bg-elevated)/60 px-4 py-2 border-t border-(--border-default) text-[11px] text-(--text-muted) flex justify-between items-center shrink-0">
        <span className="truncate">Sovereign Agent Pipeline</span>
        <span className="font-semibold text-(--text-primary)">
          Stage {Math.min(currentStep, totalSteps)} of {totalSteps}
        </span>
      </div>
    </div>
  );
};
