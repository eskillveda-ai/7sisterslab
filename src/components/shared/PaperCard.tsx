import type { ResearchPaper } from '../../types';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Download } from 'lucide-react';
import { cn } from '../../lib/cn';

export interface PaperCardProps {
  paper: ResearchPaper;
  showDoi?: boolean;
  onDownload?: (paper: ResearchPaper) => void;
  className?: string;
}

export function PaperCard({
  paper,
  showDoi = false,
  onDownload,
  className,
}: PaperCardProps) {
  return (
    <div
      className={cn(
        'glass-card p-6 flex flex-col justify-between bg-(--bg-surface) hover:border-(--secondary)/40 transition-all duration-200',
        className
      )}
    >
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs">
          <Badge variant="teal">{paper.category}</Badge>
          <span className="text-(--text-secondary) font-mono text-[11px]">
            {showDoi ? paper.doi : paper.date}
          </span>
        </div>

        <h3 className="font-bold text-base text-(--text-primary) hover:text-(--secondary) transition-colors leading-snug">
          {paper.title}
        </h3>

        <p className="text-xs text-(--text-secondary) line-clamp-3 leading-relaxed">
          {paper.abstract}
        </p>

        {showDoi && paper.tags && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {paper.tags.map((t, idx) => (
              <span
                key={idx}
                className="bg-(--bg-elevated) text-(--text-secondary) text-[10px] px-2 py-0.5 rounded-md"
              >
                #{t}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="pt-4 mt-5 border-t border-(--border-default) flex items-center justify-between text-xs text-(--text-secondary)">
        <span className="text-[11px] truncate max-w-[180px]">
          {showDoi ? (
            <>
              Citations: <strong className="text-(--text-primary)">{paper.citations}</strong>
            </>
          ) : (
            <>
              By {paper.authors[0]} et al. —{' '}
              <strong className="text-(--text-primary)">{paper.citations} Citations</strong>
            </>
          )}
        </span>

        {showDoi && (
          <Button
            variant="outline"
            size="sm"
            className="text-[11px] py-1 px-3 whitespace-nowrap inline-flex items-center gap-1.5"
            onClick={() => onDownload?.(paper)}
          >
            <Download size={12} aria-hidden="true" className="shrink-0" />
            <span className="whitespace-nowrap">PDF Paper</span>
          </Button>
        )}
      </div>
    </div>
  );
}
