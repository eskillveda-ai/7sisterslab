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
      className={`transition-all duration-300 bg-white text-slate-800 border-l border-slate-200 shadow-xl overflow-hidden flex flex-col h-full ${
        isExpanded ? 'fixed inset-4 z-50 rounded-2xl border' : 'w-full'
      }`}
    >
      {/* Sandbox Window Header (Light Mode) */}
      <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-[#087E8B]/10 border border-[#087E8B]/30 flex items-center justify-center text-[#087E8B] shadow-xs flex-shrink-0">
            <Cpu size={16} className={isExecuting ? 'animate-spin text-[#087E8B]' : ''} />
          </div>
          <div className="truncate">
            <div className="flex items-center gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                <span>Sandbox Pipeline</span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              </h3>
              <span className="text-[10px] bg-slate-200 text-slate-700 px-2 py-0.2 rounded-full font-mono uppercase font-bold">
                {pipeline.taskType}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 truncate">{pipeline.title}</p>
          </div>
        </div>

        <div className="flex items-center gap-1 flex-shrink-0">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            title={isExpanded ? 'Minimize' : 'Expand to Fullscreen'}
          >
            {isExpanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            title="Close Sandbox Panel"
          >
            <X size={15} />
          </button>
        </div>
      </div>

      {/* Real-time Progress Bar */}
      <div className="w-full bg-slate-100 h-1.5 relative overflow-hidden flex-shrink-0">
        <div
          className="h-full bg-gradient-to-r from-[#087E8B] via-cyan-400 to-[#00C2CB] transition-all duration-500"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Stage Quick-Trace Navigator Bar */}
      <div className="bg-slate-50/70 px-3 py-2 border-b border-slate-200 flex items-center justify-between text-xs flex-shrink-0">
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5">
          <span className="text-[10px] font-bold uppercase text-slate-400 mr-1 flex-shrink-0">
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
                    ? 'bg-[#087E8B] text-white shadow-xs'
                    : isStageLive
                    ? 'bg-amber-100 text-amber-900 border border-amber-300 animate-pulse'
                    : isStageDone
                    ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
                title={`Click to trace Stage ${stg.step}: ${stg.name}`}
              >
                <span>{stg.step}</span>
                {isStageDone && <CheckCircle2 size={10} className={isSelected ? 'text-white' : 'text-emerald-600'} />}
              </button>
            );
          })}
        </div>

        {/* Follow Live Button if user is inspecting another stage */}
        {!isFollowingLive && (
          <button
            onClick={() => setTracedStageIndex(null)}
            className="flex items-center gap-1 text-[10px] font-bold text-[#087E8B] bg-[#087E8B]/10 hover:bg-[#087E8B]/20 px-2 py-1 rounded transition-colors cursor-pointer flex-shrink-0 ml-2"
            title="Return to tracking live stage"
          >
            <Radio size={10} className="animate-pulse" />
            <span>Follow Live</span>
          </button>
        )}
      </div>

      {/* Navigation Tabs (Pipeline / Terminal / AST Schema) */}
      <div className="bg-white px-3 py-1.5 border-b border-slate-200 flex items-center justify-between text-xs flex-shrink-0">
        <div className="flex items-center gap-1">
          <button
            onClick={() => setActiveTab('pipeline')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md font-semibold transition-colors cursor-pointer text-xs ${
              activeTab === 'pipeline'
                ? 'bg-slate-100 text-slate-900 border border-slate-300/80 shadow-xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <Layers size={12} />
            <span>Stages</span>
          </button>

          <button
            onClick={() => setActiveTab('terminal')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md font-semibold transition-colors cursor-pointer text-xs ${
              activeTab === 'terminal'
                ? 'bg-slate-100 text-slate-900 border border-slate-300/80 shadow-xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <Terminal size={12} />
            <span>Stdout ({logs.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('schema')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md font-semibold transition-colors cursor-pointer text-xs ${
              activeTab === 'schema'
                ? 'bg-slate-100 text-slate-900 border border-slate-300/80 shadow-xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <Code2 size={12} />
            <span>AST Schema</span>
          </button>
        </div>

        <span className="text-[10px] text-slate-400 font-mono">
          Traced: {inspectedStage.step}/{totalSteps}
        </span>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        
        {/* Tab 1: Interactive Stepper & Tracing Inspector */}
        {activeTab === 'pipeline' && (
          <div className="space-y-3">
            
            {/* Traced Stage Detailed Inspection Card */}
            <div className="bg-cyan-50/70 border border-cyan-300 rounded-xl p-3.5 space-y-2.5 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] bg-[#087E8B] text-white px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                    Stage {inspectedStage.step} Tracing
                  </span>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                      inspectedStage.step < currentStep
                        ? 'bg-emerald-100 text-emerald-800'
                        : inspectedStage.step === currentStep && isExecuting
                        ? 'bg-amber-100 text-amber-800 animate-pulse'
                        : 'bg-slate-200 text-slate-600'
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
                    className="p-1 rounded bg-white hover:bg-slate-100 border border-slate-200 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                    title="Previous Stage"
                  >
                    <ChevronLeft size={13} />
                  </button>
                  <button
                    disabled={effectiveStageIndex >= totalSteps - 1}
                    onClick={() => setTracedStageIndex(Math.min(totalSteps - 1, effectiveStageIndex + 1))}
                    className="p-1 rounded bg-white hover:bg-slate-100 border border-slate-200 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                    title="Next Stage"
                  >
                    <ChevronRight size={13} />
                  </button>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <Sparkles size={13} className="text-[#087E8B]" />
                  <span>{inspectedStage.name}</span>
                </h4>
                <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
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
                      <ArrowRight size={10} className="text-cyan-400 flex-shrink-0 mt-0.5" />
                      <span className="truncate">{log}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Stepper Pipeline Stage Cards (Click any stage to trace) */}
            <div className="space-y-2 pt-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1">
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
                        ? 'bg-cyan-50/90 border-cyan-400 shadow-sm ring-1 ring-cyan-400'
                        : isCurrent
                        ? 'bg-amber-50/70 border-amber-300'
                        : isDone
                        ? 'bg-slate-50/90 border-slate-200 hover:bg-slate-100'
                        : 'bg-white border-slate-200 opacity-60 hover:opacity-100 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="flex items-start gap-2.5">
                        {/* Step Node */}
                        <div
                          className={`w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5 ${
                            isSelected
                              ? 'bg-[#087E8B] text-white shadow-xs'
                              : isDone
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              : isCurrent
                              ? 'bg-amber-200 text-amber-900 border border-amber-400 animate-pulse'
                              : 'bg-slate-100 text-slate-500 border border-slate-300'
                          }`}
                        >
                          {isDone ? <CheckCircle2 size={13} /> : stage.step}
                        </div>

                        <div>
                          <div className="flex items-center gap-1.5">
                            <h5 className={`text-xs font-bold ${isSelected ? 'text-cyan-950 font-extrabold' : 'text-slate-800'}`}>
                              {stage.name}
                            </h5>
                            {isSelected && (
                              <span className="text-[9px] bg-cyan-200 text-cyan-900 px-1.5 py-0.2 rounded font-bold uppercase">
                                Tracing
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">{stage.shortDesc}</p>
                        </div>
                      </div>

                      <span className="text-[10px] text-slate-400 font-mono whitespace-nowrap">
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

      {/* Sandbox Footer (Light Mode) */}
      <div className="bg-slate-50 px-4 py-2 border-t border-slate-200 text-[11px] text-slate-500 flex justify-between items-center flex-shrink-0">
        <span className="truncate">Sovereign Agent Pipeline</span>
        <span className="font-semibold text-slate-700">
          Stage {Math.min(currentStep, totalSteps)} of {totalSteps}
        </span>
      </div>
    </div>
  );
};
