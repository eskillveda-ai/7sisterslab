import React from 'react';
import { RESEARCH_PAPERS, BENCHMARKS } from '../data/mockData';
import { PageBanner } from '../components/layout/PageBanner';
import { PaperCard } from '../components/shared/PaperCard';
import { useToast } from '../hooks/useToast';
import { Award, BookOpen, Cpu } from 'lucide-react';

export const ResearchView: React.FC = () => {
  const { showToast } = useToast();

  const handleDownloadPaper = (paper: (typeof RESEARCH_PAPERS)[0]) => {
    showToast({
      type: 'success',
      title: 'PDF Preprint Downloaded',
      message: `${paper.title} (DOI: ${paper.doi})`,
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Header Banner */}
      <PageBanner
        badge="7S Academic & Research Portal"
        title="Measure What Matters"
        description="Peer-reviewed papers, open evaluation benchmarks, field datasets, and technical lab notes for multilingual Northeast AI systems."
      />

      {/* Benchmark Dashboard Snapshot */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-(--text-primary) flex items-center gap-2">
          <Award size={20} className="text-(--secondary)" aria-hidden="true" />
          <span>7S-Bench Leaderboard Snapshot</span>
        </h2>

        <div className="glass-card p-6 bg-(--bg-surface) border border-(--border-default) overflow-x-auto rounded-2xl shadow-sm">
          <table className="w-full text-left text-xs min-w-150" aria-label="7S-Bench Model Leaderboard">
            <thead>
              <tr className="border-b border-(--border-default) text-(--text-secondary) uppercase font-bold text-[11px]">
                <th scope="col" className="py-3 px-4">
                  Model Architecture
                </th>
                <th scope="col" className="py-3 px-4">
                  Target Language
                </th>
                <th scope="col" className="py-3 px-4">
                  Evaluation Task
                </th>
                <th scope="col" className="py-3 px-4">
                  7S Benchmark Score
                </th>
                <th scope="col" className="py-3 px-4">
                  Baseline Comparison
                </th>
                <th scope="col" className="py-3 px-4">
                  Test Set
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-(--border-default)">
              {BENCHMARKS.map((b) => (
                <tr key={b.id} className="hover:bg-(--bg-elevated) transition-colors">
                  <td className="py-3.5 px-4 font-bold text-(--text-primary) flex items-center gap-2">
                    <Cpu size={14} className="text-(--secondary) shrink-0" aria-hidden="true" />
                    <span>{b.modelName}</span>
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-(--secondary)">{b.language}</td>
                  <td className="py-3.5 px-4 text-(--text-secondary)">{b.task}</td>
                  <td className="py-3.5 px-4">
                    <span className="bg-(--success-light) text-(--success) font-extrabold px-2.5 py-1 rounded-md text-xs border border-(--success)/20">
                      {b.score}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-(--text-muted) line-through">{b.baselineScore}</td>
                  <td className="py-3.5 px-4 text-(--text-secondary) font-mono text-[11px]">
                    {b.testSetSize}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Publications Repository */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-(--text-primary) flex items-center gap-2">
          <BookOpen size={20} className="text-(--secondary)" aria-hidden="true" />
          <span>Publications & Preprints</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {RESEARCH_PAPERS.map((paper) => (
            <PaperCard
              key={paper.id}
              paper={paper}
              showDoi={true}
              onDownload={handleDownloadPaper}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
