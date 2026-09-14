import React, { useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Calendar,
  Clock,
  User,
  Building2,
  Phone,
  Mail,
  CheckCircle2,
  Code,
  Globe,
  Stethoscope,
  ChevronRight,
  Bookmark,
  Info
} from 'lucide-react';

interface FormattedChatMessageProps {
  content: string;
  isUser?: boolean;
  className?: string;
  isAnamCara?: boolean;
}

/**
 * Returns contextual icon and badge color for key-value labels commonly
 * found in clinic bookings, AI agent specs, and metadata summaries.
 */
function getLabelContext(label: string): { icon: React.ReactNode; colorClass: string } | null {
  const l = label.toLowerCase();
  if (l.includes('doctor') || l.includes('dr.') || l.includes('clinic') || l.includes('physician')) {
    return { icon: <Stethoscope size={13} className="text-teal-600 flex-shrink-0" />, colorClass: 'text-teal-900 bg-teal-50 border-teal-200' };
  }
  if (l.includes('date') || l.includes('calendar') || l.includes('day') || l.includes('schedule')) {
    return { icon: <Calendar size={13} className="text-blue-600 flex-shrink-0" />, colorClass: 'text-blue-900 bg-blue-50 border-blue-200' };
  }
  if (l.includes('time') || l.includes('slot') || l.includes('hour') || l.includes('duration')) {
    return { icon: <Clock size={13} className="text-amber-600 flex-shrink-0" />, colorClass: 'text-amber-900 bg-amber-50 border-amber-200' };
  }
  if (l.includes('patient') || l.includes('name') || l.includes('attendee') || l.includes('user') || l.includes('age') || l.includes('gender')) {
    return { icon: <User size={13} className="text-indigo-600 flex-shrink-0" />, colorClass: 'text-indigo-900 bg-indigo-50 border-indigo-200' };
  }
  if (l.includes('company') || l.includes('organization') || l.includes('affiliation') || l.includes('pharma')) {
    return { icon: <Building2 size={13} className="text-slate-600 flex-shrink-0" />, colorClass: 'text-slate-900 bg-slate-100 border-slate-200' };
  }
  if (l.includes('phone') || l.includes('contact') || l.includes('mobile')) {
    return { icon: <Phone size={13} className="text-emerald-600 flex-shrink-0" />, colorClass: 'text-emerald-900 bg-emerald-50 border-emerald-200' };
  }
  if (l.includes('email') || l.includes('mail')) {
    return { icon: <Mail size={13} className="text-cyan-600 flex-shrink-0" />, colorClass: 'text-cyan-900 bg-cyan-50 border-cyan-200' };
  }
  if (l.includes('status') || l.includes('confirmed') || l.includes('verified')) {
    return { icon: <CheckCircle2 size={13} className="text-emerald-600 flex-shrink-0" />, colorClass: 'text-emerald-900 bg-emerald-50 border-emerald-200' };
  }
  if (l.includes('language') || l.includes('locale')) {
    return { icon: <Globe size={13} className="text-purple-600 flex-shrink-0" />, colorClass: 'text-purple-900 bg-purple-50 border-purple-200' };
  }
  if (l.includes('ref') || l.includes('id') || l.includes('token') || l.includes('booking')) {
    return { icon: <Bookmark size={13} className="text-slate-600 flex-shrink-0" />, colorClass: 'text-slate-900 bg-slate-50 border-slate-200' };
  }
  return null;
}

/**
 * Format inline markdown: bold, italic, code, and links.
 */
function renderInlineText(text: string, isUser: boolean): React.ReactNode[] {
  const pattern = /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|__[^_]+__|`[^`]+`|\*[^*]+\*|_[^_]+_|https?:\/\/[^\s]+)/g;
  const parts = text.split(pattern);

  return parts.map((part, index) => {
    if (!part) return null;

    // Markdown link: [text](url)
    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const linkText = linkMatch[1];
      const linkUrl = linkMatch[2];
      const isCalendarLink = linkUrl.includes('calendar.google.com') || linkText.toLowerCase().includes('calendar');

      if (isCalendarLink) {
        return (
          <a
            key={index}
            href={linkUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 my-1 bg-[#1a73e8] hover:bg-[#1557b0] text-white font-bold text-xs rounded-xl shadow-xs transition-all hover:scale-[1.02] cursor-pointer"
          >
            <Calendar size={13} className="text-white" />
            <span>{linkText}</span>
            <ExternalLink size={11} className="opacity-80" />
          </a>
        );
      }

      return (
        <a
          key={index}
          href={linkUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center gap-0.5 underline font-semibold transition-colors ${
            isUser ? 'text-cyan-200 hover:text-white' : 'text-[#087E8B] hover:text-[#063B45]'
          }`}
        >
          <span>{linkText}</span>
          <ExternalLink size={11} className="inline opacity-70 ml-0.5" />
        </a>
      );
    }

    // Bold: **text** or __text__
    if ((part.startsWith('**') && part.endsWith('**')) || (part.startsWith('__') && part.endsWith('__'))) {
      const boldText = part.slice(2, -2);
      return (
        <strong key={index} className={isUser ? 'font-bold text-white' : 'font-bold text-gray-900'}>
          {boldText}
        </strong>
      );
    }

    // Inline code: `text`
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      const codeText = part.slice(1, -1);
      return (
        <code
          key={index}
          className={`px-1.5 py-0.5 rounded-md font-mono text-[11px] sm:text-xs font-semibold ${
            isUser ? 'bg-white/20 text-white' : 'bg-slate-100 text-teal-800 border border-slate-200'
          }`}
        >
          {codeText}
        </code>
      );
    }

    // Italic: *text* or _text_
    if ((part.startsWith('*') && part.endsWith('*')) || (part.startsWith('_') && part.endsWith('_'))) {
      const italicText = part.slice(1, -1);
      return (
        <em key={index} className="italic opacity-90">
          {italicText}
        </em>
      );
    }

    // Raw URL: https://...
    if (part.startsWith('http://') || part.startsWith('https://')) {
      return (
        <a
          key={index}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className={`underline break-all font-semibold ${
            isUser ? 'text-cyan-200 hover:text-white' : 'text-[#087E8B] hover:text-[#063B45]'
          }`}
        >
          {part}
        </a>
      );
    }

    return <span key={index}>{part}</span>;
  });
}

/**
 * Code Block Component with Copy-to-Clipboard action
 */
const CodeBlock: React.FC<{ language: string; code: string }> = ({ language, code }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="my-3 rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 text-slate-100 shadow-md">
      <div className="flex items-center justify-between px-4 py-2 bg-slate-900 border-b border-slate-800 text-[11px] font-mono text-slate-400">
        <div className="flex items-center gap-2">
          <Code size={13} className="text-teal-400" />
          <span className="uppercase font-bold tracking-wider">{language || 'code'}</span>
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold transition-colors cursor-pointer"
          title="Copy code to clipboard"
        >
          {copied ? (
            <>
              <Check size={12} className="text-emerald-400" />
              <span className="text-emerald-400">Copied</span>
            </>
          ) : (
            <>
              <Copy size={12} />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto text-xs sm:text-[13px] leading-relaxed font-mono text-slate-200 selection:bg-teal-700">
        <code>{code}</code>
      </pre>
    </div>
  );
};

/**
 * Table Component for markdown table parsing
 */
const MarkdownTable: React.FC<{ rows: string[][] }> = ({ rows }) => {
  if (rows.length === 0) return null;
  const header = rows[0];
  const body = rows.slice(1);

  return (
    <div className="my-3 overflow-x-auto rounded-xl border border-gray-200 shadow-2xs">
      <table className="min-w-full divide-y divide-gray-200 text-xs text-left">
        <thead className="bg-gray-50 text-[#063B45] font-bold">
          <tr>
            {header.map((col, idx) => (
              <th key={idx} className="px-3.5 py-2.5 tracking-wider border-r last:border-r-0 border-gray-200">
                {renderInlineText(col.trim(), false)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 bg-white">
          {body.map((row, rIdx) => (
            <tr key={rIdx} className={rIdx % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}>
              {row.map((cell, cIdx) => (
                <td key={cIdx} className="px-3.5 py-2 text-gray-700 border-r last:border-r-0 border-gray-100">
                  {renderInlineText(cell.trim(), false)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export const FormattedChatMessage: React.FC<FormattedChatMessageProps> = ({
  content,
  isUser = false,
  className = '',
  isAnamCara = false
}) => {
  if (!content) return null;

  // Simple rendering for user messages: clean text with inline formatting
  if (isUser) {
    const lines = content.split('\n');
    return (
      <div className={`space-y-1 text-sm leading-relaxed text-left break-words ${className}`}>
        {lines.map((line, idx) => (
          <p key={idx} className="min-h-[1.25rem]">
            {renderInlineText(line, true)}
          </p>
        ))}
      </div>
    );
  }

  // Multi-pass parsing for AI / Agent messages
  const blocks: Array<
    | { type: 'code'; language: string; code: string }
    | { type: 'table'; rows: string[][] }
    | { type: 'heading'; level: number; text: string }
    | { type: 'blockquote'; text: string }
    | { type: 'keyValue'; label: string; value: string }
    | { type: 'bullet'; text: string; symbol?: string }
    | { type: 'numbered'; number: string; text: string }
    | { type: 'paragraph'; text: string }
    | { type: 'hr' }
  > = [];

  const rawLines = content.split('\n');
  let inCodeBlock = false;
  let codeLang = '';
  let codeLines: string[] = [];

  let inTable = false;
  let tableRows: string[][] = [];

  for (let i = 0; i < rawLines.length; i++) {
    const line = rawLines[i];
    const trimmed = line.trim();

    // Check code fence
    if (trimmed.startsWith('```')) {
      if (!inCodeBlock) {
        if (inTable) {
          blocks.push({ type: 'table', rows: tableRows });
          inTable = false;
          tableRows = [];
        }
        inCodeBlock = true;
        codeLang = trimmed.replace(/^```/, '').trim();
        codeLines = [];
        continue;
      } else {
        inCodeBlock = false;
        blocks.push({ type: 'code', language: codeLang, code: codeLines.join('\n') });
        codeLang = '';
        codeLines = [];
        continue;
      }
    }

    if (inCodeBlock) {
      codeLines.push(line);
      continue;
    }

    // Check table row: | cell | cell |
    if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
      if (/^\|[\s\-:|]+\|$/.test(trimmed)) {
        continue;
      }
      const cells = trimmed
        .slice(1, -1)
        .split('|')
        .map((c) => c.trim());
      if (!inTable) {
        inTable = true;
        tableRows = [cells];
      } else {
        tableRows.push(cells);
      }
      continue;
    } else if (inTable) {
      blocks.push({ type: 'table', rows: tableRows });
      inTable = false;
      tableRows = [];
    }

    // Blank line
    if (!trimmed) {
      continue;
    }

    // Horizontal Rule: --- or ***
    if (/^(\-{3,}|\*{3,})$/.test(trimmed)) {
      blocks.push({ type: 'hr' });
      continue;
    }

    // Headings: #, ##, ###, ####
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      blocks.push({
        type: 'heading',
        level: headingMatch[1].length,
        text: headingMatch[2]
      });
      continue;
    }

    // Blockquote: > text
    if (trimmed.startsWith('>')) {
      blocks.push({
        type: 'blockquote',
        text: trimmed.replace(/^>\s*/, '')
      });
      continue;
    }

    // Key-Value Attribute line: e.g. "• **Doctor / Clinic:** Dr. Dinesh..." or "**Selected Time Slot:** 10:30 AM"
    const kvMatch = trimmed.match(/^(?:[•\-\*]\s+)?\*\*([^*:]+):\*\*\s*(.*)$/);
    if (kvMatch) {
      blocks.push({
        type: 'keyValue',
        label: kvMatch[1].trim(),
        value: kvMatch[2].trim()
      });
      continue;
    }

    // Numbered list item: e.g. "1. Item" or "1) Item" or "**1**. Item"
    const numMatch = trimmed.match(/^(?:\*\*(\d+)\*\*|(\d+))[\.\)]\s+(.+)$/);
    if (numMatch) {
      const num = numMatch[1] || numMatch[2];
      blocks.push({
        type: 'numbered',
        number: num,
        text: numMatch[3].trim()
      });
      continue;
    }

    // Bullet list item: e.g. "• Item", "- Item", "* Item"
    const bulletMatch = trimmed.match(/^[•\-\*]\s+(.+)$/);
    if (bulletMatch) {
      blocks.push({
        type: 'bullet',
        text: bulletMatch[1].trim()
      });
      continue;
    }

    // Fallback normal paragraph
    blocks.push({
      type: 'paragraph',
      text: trimmed
    });
  }

  // Flush trailing table
  if (inTable && tableRows.length > 0) {
    blocks.push({ type: 'table', rows: tableRows });
  }

  return (
    <div className={`space-y-2.5 text-left text-sm leading-relaxed text-gray-800 ${className}`}>
      {blocks.map((block, idx) => {
        switch (block.type) {
          case 'code':
            return <CodeBlock key={idx} language={block.language} code={block.code} />;

          case 'table':
            return <MarkdownTable key={idx} rows={block.rows} />;

          case 'heading': {
            if (block.level === 1) {
              return (
                <div key={idx} className="pt-2 pb-1 border-b border-gray-200">
                  <h3 className="text-base sm:text-lg font-extrabold text-[#063B45] flex items-center gap-2">
                    <span className="text-[#087E8B]">✦</span>
                    <span>{renderInlineText(block.text, false)}</span>
                  </h3>
                </div>
              );
            }
            if (block.level === 2) {
              return (
                <h4 key={idx} className="pt-1.5 text-sm sm:text-base font-bold text-[#063B45] flex items-center gap-2">
                  <span className="w-2 h-2 rounded-xs bg-[#087E8B] rotate-45 flex-shrink-0"></span>
                  <span>{renderInlineText(block.text, false)}</span>
                </h4>
              );
            }
            return (
              <h5 key={idx} className="pt-1 text-xs sm:text-sm font-bold text-gray-900 flex items-center gap-1.5">
                <span className="text-[#087E8B] font-bold">▸</span>
                <span>{renderInlineText(block.text, false)}</span>
              </h5>
            );
          }

          case 'blockquote':
            return (
              <div
                key={idx}
                className="p-3 my-1.5 rounded-xl bg-amber-50/80 border-l-4 border-amber-500 text-amber-950 text-xs sm:text-sm flex items-start gap-2 shadow-2xs"
              >
                <Info size={15} className="text-amber-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1 font-medium">{renderInlineText(block.text, false)}</div>
              </div>
            );

          case 'keyValue': {
            const context = getLabelContext(block.label);
            return (
              <div
                key={idx}
                className={`p-2.5 sm:p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-3 transition-all ${
                  context ? context.colorClass : 'bg-gray-50 border-gray-200 text-gray-900'
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider opacity-90">
                  {context ? context.icon : <ChevronRight size={13} className="text-gray-500" />}
                  <span>{block.label}</span>
                </div>
                <div className="text-xs sm:text-sm font-semibold sm:text-right break-words">
                  {renderInlineText(block.value, false)}
                </div>
              </div>
            );
          }

          case 'numbered':
            return (
              <div key={idx} className="flex items-start gap-2.5 py-0.5">
                <span className="w-5 h-5 rounded-full bg-teal-100 text-teal-800 font-bold text-[11px] flex items-center justify-center flex-shrink-0 mt-0.5 border border-teal-200 shadow-2xs">
                  {block.number}
                </span>
                <div className="flex-1 text-xs sm:text-sm text-gray-800 leading-snug">
                  {renderInlineText(block.text, false)}
                </div>
              </div>
            );

          case 'bullet':
            return (
              <div key={idx} className="flex items-start gap-2 py-0.5">
                <span className="text-[#087E8B] text-sm font-black flex-shrink-0 mt-0.5 leading-none">
                  •
                </span>
                <div className="flex-1 text-xs sm:text-sm text-gray-800 leading-snug">
                  {renderInlineText(block.text, false)}
                </div>
              </div>
            );

          case 'hr':
            return <hr key={idx} className="border-t border-gray-200 my-2" />;

          case 'paragraph':
          default: {
            const isConfirmed = block.text.toLowerCase().includes('confirmed') || block.text.includes('🎉');
            if (isConfirmed && isAnamCara) {
              return (
                <div
                  key={idx}
                  className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl text-emerald-950 font-bold flex items-center gap-2 shadow-2xs"
                >
                  <CheckCircle2 size={18} className="text-emerald-600 flex-shrink-0" />
                  <span className="text-sm">{renderInlineText(block.text, false)}</span>
                </div>
              );
            }

            return (
              <p key={idx} className="text-xs sm:text-sm text-gray-800 leading-relaxed">
                {renderInlineText(block.text, false)}
              </p>
            );
          }
        }
      })}
    </div>
  );
};
export default FormattedChatMessage;
