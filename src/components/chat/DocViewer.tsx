import React, { useState } from 'react';
import {
  FileText,
  FileCode,
  Presentation,
  CheckCircle2,
  Sparkles,
  HelpCircle,
  Copy,
  Check,
  ShieldCheck
} from 'lucide-react';

export interface DocViewerData {
  fileName: string;
  fileType: 'pdf' | 'ppt' | 'pptx' | 'doc' | 'docx' | 'json' | string;
  fileSizeBytes?: number;
  fileSizeFormatted?: string;
  pageCount?: number;
  wordCount?: number;
  slideCount?: number;
  nodeCount?: number;
  status?: string;
  modelUsed?: string;
  summary: string;
  keyTakeaways?: string[];
  suggestedQuestions?: string[];
}

interface DocViewerProps {
  data: DocViewerData;
  onAskQuestion?: (question: string) => void;
}

export const DocViewer: React.FC<DocViewerProps> = ({ data, onAskQuestion }) => {
  const [copied, setCopied] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'summary' | 'takeaways' | 'qa'>('summary');

  const getFileIcon = () => {
    const t = data.fileType?.toLowerCase() || '';
    if (t.includes('pdf')) return <FileText className="text-red-500" size={24} />;
    if (t.includes('ppt')) return <Presentation className="text-orange-500" size={24} />;
    if (t.includes('doc')) return <FileText className="text-blue-500" size={24} />;
    if (t.includes('json')) return <FileCode className="text-emerald-500" size={24} />;
    return <FileText className="text-purple-500" size={24} />;
  };

  const getTypeBadgeColor = () => {
    const t = data.fileType?.toLowerCase() || '';
    if (t.includes('pdf')) return 'bg-red-50 text-red-700 border-red-200';
    if (t.includes('ppt')) return 'bg-orange-50 text-orange-700 border-orange-200';
    if (t.includes('doc')) return 'bg-blue-50 text-blue-700 border-blue-200';
    if (t.includes('json')) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    return 'bg-purple-50 text-purple-700 border-purple-200';
  };

  const handleCopySummary = () => {
    const textToCopy = `${data.fileName}\n\nSummary:\n${data.summary}\n\nKey Takeaways:\n${(data.keyTakeaways || []).join('\n• ')}`;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="mt-3 bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-all">
      {/* 1. Header Bar with File Details */}
      <div className="bg-gradient-to-r from-[#063B45] to-[#087E8B] p-4 text-white">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2.5 bg-white rounded-xl shadow-xs flex-shrink-0">
              {getFileIcon()}
            </div>
            <div className="truncate">
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-bold text-white truncate">{data.fileName}</h4>
                <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border ${getTypeBadgeColor()}`}>
                  {data.fileType?.toUpperCase()}
                </span>
              </div>
              <div className="flex items-center gap-2 mt-0.5 text-xs text-cyan-100">
                <span>{data.fileSizeFormatted || 'Under 5MB'}</span>
                {data.pageCount && <span>• {data.pageCount} Pages</span>}
                {data.slideCount && <span>• {data.slideCount} Slides</span>}
                {data.wordCount && <span>• {data.wordCount.toLocaleString()} Words</span>}
                {data.nodeCount && <span>• {data.nodeCount} JSON Nodes</span>}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            <span className="hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 text-cyan-200 text-[10px] font-semibold border border-white/15">
              <ShieldCheck size={12} className="text-emerald-300" />
              <span>&lt; 5MB Verified</span>
            </span>
            <button
              onClick={handleCopySummary}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              title="Copy Summary"
            >
              {copied ? <Check size={14} className="text-emerald-300" /> : <Copy size={14} />}
            </button>
          </div>
        </div>

        {/* Engine Attribution & Tabs */}
        <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 text-cyan-200 text-[11px]">
            <Sparkles size={12} className="text-yellow-300" />
            <span>Analyzed by {data.modelUsed || 'DeepSeek-V3 Reasoning'}</span>
          </div>

          <div className="flex items-center gap-1 bg-black/20 p-0.5 rounded-lg">
            <button
              onClick={() => setActiveTab('summary')}
              className={`px-2.5 py-0.5 rounded-md text-[11px] font-medium transition-all cursor-pointer ${
                activeTab === 'summary' ? 'bg-white text-[#063B45] font-bold shadow-xs' : 'text-white/80 hover:text-white'
              }`}
            >
              Executive Summary
            </button>
            <button
              onClick={() => setActiveTab('takeaways')}
              className={`px-2.5 py-0.5 rounded-md text-[11px] font-medium transition-all cursor-pointer ${
                activeTab === 'takeaways' ? 'bg-white text-[#063B45] font-bold shadow-xs' : 'text-white/80 hover:text-white'
              }`}
            >
              Key Takeaways
            </button>
            {data.suggestedQuestions && data.suggestedQuestions.length > 0 && (
              <button
                onClick={() => setActiveTab('qa')}
                className={`px-2.5 py-0.5 rounded-md text-[11px] font-medium transition-all cursor-pointer ${
                  activeTab === 'qa' ? 'bg-white text-[#063B45] font-bold shadow-xs' : 'text-white/80 hover:text-white'
                }`}
              >
                DeepSeek QA
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 2. Main Content Body */}
      <div className="p-4 space-y-3 text-gray-800 text-xs leading-relaxed">
        {activeTab === 'summary' && (
          <div className="space-y-2 animate-fade-in">
            <div className="flex items-center gap-1.5 font-bold text-gray-900 text-xs">
              <Sparkles size={14} className="text-[#087E8B]" />
              <span>DeepSeek Executive Abstract</span>
            </div>
            <p className="text-gray-700 bg-gray-50 p-3 rounded-xl border border-gray-200 leading-relaxed font-sans">
              {data.summary}
            </p>
          </div>
        )}

        {activeTab === 'takeaways' && (
          <div className="space-y-2 animate-fade-in">
            <div className="flex items-center gap-1.5 font-bold text-gray-900 text-xs">
              <CheckCircle2 size={14} className="text-emerald-600" />
              <span>Critical Insights & Metrics</span>
            </div>
            <ul className="space-y-1.5">
              {(data.keyTakeaways || []).map((point, i) => (
                <li key={i} className="flex items-start gap-2 bg-emerald-50/50 p-2 rounded-lg border border-emerald-100 text-gray-800">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 mt-1.5 flex-shrink-0"></span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {activeTab === 'qa' && data.suggestedQuestions && (
          <div className="space-y-2 animate-fade-in">
            <div className="flex items-center gap-1.5 font-bold text-gray-900 text-xs">
              <HelpCircle size={14} className="text-purple-600" />
              <span>Suggested DeepSeek Follow-up Queries</span>
            </div>
            <div className="grid grid-cols-1 gap-1.5 pt-1">
              {data.suggestedQuestions.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => onAskQuestion && onAskQuestion(q)}
                  className="w-full text-left p-2.5 rounded-xl border border-gray-200 bg-gray-50 hover:bg-purple-50 hover:border-purple-300 hover:text-purple-900 transition-all text-xs font-medium cursor-pointer flex items-center justify-between group"
                >
                  <span className="truncate pr-2">"{q}"</span>
                  <span className="text-[10px] text-gray-400 group-hover:text-purple-600 uppercase font-bold flex-shrink-0">
                    Ask DeepSeek →
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 3. Footer info */}
      <div className="px-4 py-2 bg-gray-50 border-t border-gray-200 text-[11px] text-gray-500 flex items-center justify-between">
        <span>File integrity & 5MB ceiling verified by 7Sisters Studio</span>
        <span className="font-semibold text-[#087E8B]">DeepSeek Doc Processing Engine</span>
      </div>
    </div>
  );
};
