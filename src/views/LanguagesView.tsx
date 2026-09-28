import React, { useState } from 'react';
import type { LanguageInfo } from '../types';
import { LANGUAGES } from '../data/mockData';
import { useAppContext } from '../hooks/useAppContext';
import { PageBanner } from '../components/layout/PageBanner';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { InputField } from '../components/ui/InputField';
import { useToast } from '../hooks/useToast';
import { Globe, ShieldCheck, Upload } from 'lucide-react';
import { cn } from '../lib/cn';

export interface LanguagesViewProps {
  selectedLanguage?: string;
  setSelectedLanguage?: (lang: string) => void;
}

export const LanguagesView: React.FC<LanguagesViewProps> = () => {
  const { selectedLanguage, setSelectedLanguage } = useAppContext();
  const { showToast } = useToast();

  const [activeLangCode, setActiveLangCode] = useState<string>(selectedLanguage || 'as');
  const [showContributionModal, setShowContributionModal] = useState<boolean>(false);
  const [contributedText, setContributedText] = useState<string>('');

  const activeLang: LanguageInfo = LANGUAGES[activeLangCode] || LANGUAGES.as;

  // Native script letter icons
  const SCRIPT_BOXES = [
    { code: 'as', letter: 'অ', name: 'Assamese', bg: 'bg-(--primary-muted) text-(--primary)' },
    { code: 'brx', letter: 'ल', name: 'Bodo', bg: 'bg-(--secondary-muted) text-(--secondary)' },
    { code: 'mni', letter: 'ꯁ', name: 'Manipuri (Meitei)', bg: 'bg-purple-500/10 text-purple-600 dark:text-purple-400' },
    { code: 'grt', letter: 'ꯒ', name: 'Garo', bg: 'bg-(--success-muted) text-(--success)' },
    { code: 'kha', letter: 'ꯈ', name: 'Khasi', bg: 'bg-orange-500/10 text-orange-600 dark:text-orange-400' },
    { code: 'lus', letter: 'ꯃ', name: 'Mizo', bg: 'bg-pink-500/10 text-pink-600 dark:text-pink-400' },
    { code: 'nag', letter: 'ꯅ', name: 'Nagamese', bg: 'bg-blue-900/10 text-blue-700 dark:text-blue-300' },
    { code: 'trp', letter: 'ꯇ', name: 'Tripuri (Kokborok)', bg: 'bg-(--accent-muted) text-(--accent)' },
  ];

  const handleSelectScript = (code: string) => {
    setActiveLangCode(code);
    setSelectedLanguage(code);
  };

  const handleContributionSubmit = () => {
    showToast({
      type: 'success',
      title: 'Contribution Submitted',
      message: `Thank you for contributing to the ${activeLang.name} language corpus!`,
    });
    setShowContributionModal(false);
    setContributedText('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Header Banner */}
      <PageBanner
        badge="Northeast Language Lab"
        title="Preserve. Research. Innovate. Together."
        description="Building the future of Northeast languages in AI. We work with communities, native speakers, and researchers to create high-quality datasets, open models, and AI agents for all major regional languages."
      />

      {/* Script Boxes Grid */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <h2 className="text-xl font-bold text-(--text-primary) flex items-center gap-2">
            <Globe size={20} className="text-(--secondary)" aria-hidden="true" />
            <span>Sovereign Language Ecosystems & Native Scripts</span>
          </h2>
          <span className="text-xs text-(--text-secondary)">Click a script card to inspect details</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 sm:gap-4">
          {SCRIPT_BOXES.map((item) => {
            const isSelected = activeLangCode === item.code;
            return (
              <button
                key={item.code}
                type="button"
                onClick={() => handleSelectScript(item.code)}
                aria-pressed={isSelected}
                aria-label={`Select ${item.name} language`}
                className={cn(
                  'p-4 sm:p-5 rounded-2xl border text-center transition-all flex flex-col items-center justify-center gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-(--border-focus) select-none',
                  isSelected
                    ? 'bg-(--primary) text-white border-(--primary) shadow-xl scale-105 ring-4 ring-(--primary)/15'
                    : 'bg-(--bg-surface) text-(--text-primary) border-(--border-default) hover:border-(--secondary)/40 hover:shadow-md'
                )}
              >
                <div
                  className={cn(
                    'w-12 h-12 rounded-xl flex items-center justify-center font-serif text-2xl font-black',
                    isSelected ? 'bg-white/20 text-white' : item.bg
                  )}
                >
                  {item.letter}
                </div>
                <span className={cn('text-xs font-bold', isSelected ? 'text-white' : 'text-(--text-primary)')}>
                  {item.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Language Deep Dive Card */}
      <div className="glass-card p-6 sm:p-8 bg-(--bg-surface) space-y-6 border border-(--border-default) shadow-md">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 pb-6 border-b border-(--border-default)">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="w-3.5 h-3.5 rounded-full bg-(--secondary)" aria-hidden="true" />
              <h3 className="text-2xl font-extrabold text-(--text-primary)">
                {activeLang.name} Ecosystem
              </h3>
              <span className="text-lg font-serif text-(--secondary) bg-(--secondary-muted) px-3 py-0.5 rounded-xl font-semibold">
                {activeLang.nativeName}
              </span>
            </div>
            <p className="text-xs text-(--text-secondary) mt-1.5 max-w-2xl leading-relaxed">
              {activeLang.description}
            </p>
          </div>

          <Button
            variant="primary"
            size="sm"
            onClick={() => setShowContributionModal(true)}
            className="whitespace-nowrap inline-flex items-center gap-1.5"
          >
            <Upload size={14} aria-hidden="true" className="shrink-0" />
            <span className="whitespace-nowrap">Contribute Data</span>
          </Button>
        </div>

        {/* 3 Metric Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-(--bg-elevated) p-5 rounded-2xl space-y-2 border border-(--border-subtle)">
            <span className="text-xs font-bold text-(--text-secondary) uppercase tracking-wider block">
              Script & Orthography
            </span>
            <span className="text-base font-bold text-(--text-primary) block">
              {activeLang.script}
            </span>
            <span className="text-xs text-(--text-secondary)">
              State: {activeLang.state} · Speakers: {activeLang.speakers}
            </span>
          </div>

          <div className="bg-(--bg-elevated) p-5 rounded-2xl space-y-2 border border-(--border-subtle)">
            <span className="text-xs font-bold text-(--text-secondary) uppercase tracking-wider block">
              Dataset Corpus Size
            </span>
            <span className="text-base font-bold text-(--success) block">
              {activeLang.datasetSize}
            </span>
            <span className="text-xs text-(--text-secondary)">Open-access research licenses</span>
          </div>

          <div className="bg-(--bg-elevated) p-5 rounded-2xl space-y-2 border border-(--border-subtle)">
            <span className="text-xs font-bold text-(--text-secondary) uppercase tracking-wider block">
              Sample Audio & Phrase
            </span>
            <p className="text-xs font-medium text-(--text-primary) italic">
              "{activeLang.samplePhrase.original}"
            </p>
            <span className="text-[11px] text-(--text-secondary) block">
              "{activeLang.samplePhrase.english}"
            </span>
          </div>
        </div>

        {/* Benchmarks Scorecard */}
        <div className="space-y-3 pt-4">
          <h4 className="text-sm font-bold text-(--text-primary) uppercase tracking-wider">
            7S-Bench Performance Metrics for {activeLang.name}
          </h4>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-(--success-light) border border-(--success)/20">
              <span className="text-[11px] text-(--success) font-bold block">Translation BLEU</span>
              <span className="text-2xl font-extrabold text-(--success)">
                {activeLang.benchmarks.translation}
              </span>
            </div>

            <div className="p-4 rounded-xl bg-(--secondary-muted) border border-(--secondary)/20">
              <span className="text-[11px] text-(--secondary) font-bold block">Speech ASR Accuracy</span>
              <span className="text-2xl font-extrabold text-(--secondary)">
                {activeLang.benchmarks.asr}%
              </span>
            </div>

            <div className="p-4 rounded-xl bg-(--warning-muted) border border-(--warning)/20">
              <span className="text-[11px] text-(--warning) font-bold block">Question Answering</span>
              <span className="text-2xl font-extrabold text-(--warning)">
                {activeLang.benchmarks.qa}%
              </span>
            </div>

            <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/20">
              <span className="text-[11px] text-purple-600 dark:text-purple-400 font-bold block">
                Hallucination Index
              </span>
              <span className="text-2xl font-extrabold text-purple-700 dark:text-purple-300">
                {activeLang.benchmarks.hallucination}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Community Data Contribution Modal using accessible Modal primitive */}
      <Modal
        isOpen={showContributionModal}
        onClose={() => setShowContributionModal(false)}
        title={`Contribute to ${activeLang.name} AI Corpus`}
        description="Help improve open-source sovereign models for Northeast languages. Submit sentences or recorded audio clips with explicit community consent."
        maxWidth="lg"
      >
        <div className="space-y-4">
          <InputField
            label={`Text Sentence in ${activeLang.name} (${activeLang.script})`}
            textareaMode
            rows={3}
            textareaValue={contributedText}
            onTextareaChange={(e) => setContributedText(e.target.value)}
            placeholder={`Write sentence in ${activeLang.nativeName}...`}
          />

          <div className="bg-(--success-light) p-3.5 rounded-xl text-[11px] text-(--text-primary) space-y-1 border border-(--success)/20">
            <div className="font-bold flex items-center gap-1.5 text-(--success)">
              <ShieldCheck size={14} aria-hidden="true" /> Open Science & Consent Protocol
            </div>
            <p className="text-(--text-secondary) leading-relaxed">
              Your contribution will be published under Creative Commons CC-BY 4.0 for non-commercial
              dialect research and LLM fine-tuning.
            </p>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button variant="outline" size="sm" onClick={() => setShowContributionModal(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleContributionSubmit}
              disabled={!contributedText.trim()}
            >
              Submit Contribution
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
