import React from 'react';
import { RESEARCH_PAPERS, BENCHMARKS } from '../data/mockData';
import { BookOpen, Award, Download, Cpu } from 'lucide-react';
import { translate } from '../utils/translations';

interface ResearchViewProps {
  selectedLanguage?: string;
}

export const ResearchView: React.FC<ResearchViewProps> = ({ selectedLanguage = 'as' }) => {
  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8 space-y-10">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#063B45] via-[#087E8B] to-[#2E7D4F] text-white p-8 lg:p-10 rounded-3xl shadow-xl relative overflow-hidden">
        <div className="max-w-2xl space-y-3 relative z-10">
          <span className="badge-orange text-white bg-[#F28C28]/20 border border-[#F28C28]/40">
            {translate('research.badge', selectedLanguage)}
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white">
            {translate('research.title', selectedLanguage)}
          </h1>
          <p className="text-sm text-gray-200 leading-relaxed">
            {translate('research.subtitle', selectedLanguage)}
          </p>
        </div>
      </div>

      {/* Benchmark Dashboard Snapshot */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-[#063B45] flex items-center gap-2">
          <Award size={20} className="text-[#087E8B]" />
          <span>7S-Bench Leaderboard Snapshot</span>
        </h2>

        <div className="glass-card p-6 bg-white border border-[#063B45]/15 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E1E9EC] text-[#526B74] uppercase font-bold text-[11px]">
                <th className="py-3 px-4">Model Architecture</th>
                <th className="py-3 px-4">Target Language</th>
                <th className="py-3 px-4">Evaluation Task</th>
                <th className="py-3 px-4">7S Benchmark Score</th>
                <th className="py-3 px-4">Baseline Comparison</th>
                <th className="py-3 px-4">Test Set</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E1E9EC]">
              {BENCHMARKS.map((b) => (
                <tr key={b.id} className="hover:bg-[#F0F4F8] transition-colors">
                  <td className="py-3.5 px-4 font-bold text-[#063B45] flex items-center gap-2">
                    <Cpu size={14} className="text-[#087E8B]" />
                    <span>{b.modelName}</span>
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-[#087E8B]">{b.language}</td>
                  <td className="py-3.5 px-4 text-[#526B74]">{b.task}</td>
                  <td className="py-3.5 px-4">
                    <span className="bg-[#2E7D4F]/10 text-[#2E7D4F] font-extrabold px-2.5 py-1 rounded-md text-xs">
                      {b.score}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-gray-500 line-through">{b.baselineScore}</td>
                  <td className="py-3.5 px-4 text-[#526B74] font-mono text-[11px]">{b.testSetSize}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Publications Repository */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-[#063B45] flex items-center gap-2">
          <BookOpen size={20} className="text-[#087E8B]" />
          <span>Publications & Preprints</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {RESEARCH_PAPERS.map((paper) => (
            <div 
              key={paper.id}
              className="glass-card p-6 flex flex-col justify-between hover:border-[#087E8B]/40 bg-white"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="badge-teal">{paper.category}</span>
                  <span className="text-[#526B74] font-mono text-[11px]">{paper.doi}</span>
                </div>

                <h3 className="font-bold text-base text-[#063B45] hover:text-[#087E8B] transition-colors leading-snug">
                  {paper.title}
                </h3>

                <p className="text-xs text-[#526B74] leading-relaxed line-clamp-3">
                  {paper.abstract}
                </p>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {paper.tags.map((t, idx) => (
                    <span key={idx} className="bg-gray-100 text-[#526B74] text-[10px] px-2 py-0.5 rounded">
                      #{t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 mt-5 border-t border-[#E1E9EC] flex items-center justify-between">
                <span className="text-[11px] text-[#526B74]">Citations: <strong>{paper.citations}</strong></span>
                <button 
                  onClick={() => alert(`Downloading PDF metadata for DOI: ${paper.doi}`)}
                  className="btn-outline text-[11px] py-1 px-3"
                >
                  <Download size={12} />
                  <span>PDF Paper</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
