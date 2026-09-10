import React, { useState } from 'react';
import type { LanguageInfo } from '../types';
import { LANGUAGES } from '../data/mockData';
import { Globe, ShieldCheck, Upload } from 'lucide-react';

interface LanguagesViewProps {
  selectedLanguage: string;
  setSelectedLanguage: (lang: string) => void;
}

export const LanguagesView: React.FC<LanguagesViewProps> = ({
  selectedLanguage,
  setSelectedLanguage
}) => {
  const [activeLangCode, setActiveLangCode] = useState<string>(selectedLanguage || 'as');
  const [showContributionModal, setShowContributionModal] = useState<boolean>(false);
  const [contributedText, setContributedText] = useState<string>('');

  const activeLang: LanguageInfo = LANGUAGES[activeLangCode] || LANGUAGES.as;

  // Native script letter icons matching reference mockup
  const SCRIPT_BOXES = [
    { code: 'as', letter: 'অ', name: 'Assamese', bg: 'bg-[#063B45]/10 text-[#063B45]' },
    { code: 'brx', letter: 'ल', name: 'Bodo', bg: 'bg-[#087E8B]/10 text-[#087E8B]' },
    { code: 'mni', letter: 'ꯁ', name: 'Manipuri (Meitei)', bg: 'bg-[#9C27B0]/10 text-[#9C27B0]' },
    { code: 'grt', letter: 'ꯒ', name: 'Garo', bg: 'bg-[#2E7D4F]/10 text-[#2E7D4F]' },
    { code: 'kha', letter: 'ꯈ', name: 'Khasi', bg: 'bg-[#E06D12]/10 text-[#E06D12]' },
    { code: 'lus', letter: 'ꯃ', name: 'Mizo', bg: 'bg-[#D81B60]/10 text-[#D81B60]' },
    { code: 'nag', letter: 'ꯅ', name: 'Nagamese', bg: 'bg-[#1A365D]/10 text-[#1A365D]' },
    { code: 'trp', letter: 'ꯇ', name: 'Tripuri (Kokborok)', bg: 'bg-[#F28C28]/10 text-[#F28C28]' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8 space-y-10">
      
      {/* Header Banner matching mockup: Northeast Language Lab - Preserve. Research. Innovate. Together. */}
      <div className="bg-gradient-to-r from-[#063B45] via-[#087E8B] to-[#2E7D4F] text-white p-8 lg:p-10 rounded-3xl shadow-xl relative overflow-hidden">
        <div className="max-w-2xl space-y-3 relative z-10">
          <span className="badge-orange text-white bg-[#F28C28]/20 border border-[#F28C28]/40">
            Northeast Language Lab
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white">Preserve. Research. Innovate. Together.</h1>
          <p className="text-sm text-gray-200 leading-relaxed">
            Building the future of Northeast languages in AI. We work with communities, researchers, and developers to create high-quality datasets, open models, and AI agents for all major Northeast Indian languages.
          </p>
        </div>
      </div>

      {/* Script Boxes Grid matching reference mockup */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-[#063B45] flex items-center gap-2">
            <Globe size={20} className="text-[#087E8B]" />
            <span>Sovereign Language Ecosystems & Native Scripts</span>
          </h2>
          <span className="text-xs text-[#526B74]">Click a script card to inspect language model details</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
          {SCRIPT_BOXES.map((item) => {
            const isSelected = activeLangCode === item.code;
            return (
              <button
                key={item.code}
                onClick={() => {
                  setActiveLangCode(item.code);
                  setSelectedLanguage(item.code);
                }}
                className={`p-5 rounded-2xl border text-center transition-all flex flex-col items-center justify-center gap-2 ${
                  isSelected
                    ? 'bg-[#063B45] text-white border-[#063B45] shadow-xl scale-105 ring-4 ring-[#063B45]/15'
                    : 'bg-white text-[#063B45] border-[#063B45]/10 hover:border-[#087E8B]/40 hover:shadow-md'
                }`}
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-serif text-2xl font-black ${isSelected ? 'bg-white/20 text-white' : item.bg}`}>
                  {item.letter}
                </div>
                <span className={`text-xs font-bold ${isSelected ? 'text-white' : 'text-[#063B45]'}`}>
                  {item.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Language Deep Dive Card */}
      <div className="glass-card p-8 bg-white space-y-6 border border-[#063B45]/15 shadow-md">
        
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 pb-6 border-b border-[#E1E9EC]">
          <div>
            <div className="flex items-center gap-3">
              <span className="w-4 h-4 rounded-full bg-[#087E8B]" />
              <h3 className="text-2xl font-extrabold text-[#063B45]">{activeLang.name} Ecosystem</h3>
              <span className="text-lg font-serif text-[#087E8B] bg-[#087E8B]/10 px-3 py-0.5 rounded-xl font-semibold">
                {activeLang.nativeName}
              </span>
            </div>
            <p className="text-xs text-[#526B74] mt-1">{activeLang.description}</p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowContributionModal(true)}
              className="btn-primary text-xs"
            >
              <Upload size={14} />
              <span>Contribute Data</span>
            </button>
          </div>
        </div>

        {/* 3 Metric Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-[#F0F4F8] p-5 rounded-2xl space-y-2">
            <span className="text-xs font-bold text-[#526B74] uppercase tracking-wider block">Script & Orthography</span>
            <span className="text-base font-bold text-[#063B45] block">{activeLang.script}</span>
            <span className="text-xs text-[#526B74]">State: {activeLang.state} · Speakers: {activeLang.speakers}</span>
          </div>

          <div className="bg-[#F0F4F8] p-5 rounded-2xl space-y-2">
            <span className="text-xs font-bold text-[#526B74] uppercase tracking-wider block">Dataset Corpus Size</span>
            <span className="text-base font-bold text-[#2E7D4F] block">{activeLang.datasetSize}</span>
            <span className="text-xs text-[#526B74]">Open-access research licenses</span>
          </div>

          <div className="bg-[#F0F4F8] p-5 rounded-2xl space-y-2">
            <span className="text-xs font-bold text-[#526B74] uppercase tracking-wider block">Sample Audio & Script</span>
            <p className="text-xs font-medium text-[#063B45] italic">"{activeLang.samplePhrase.original}"</p>
            <span className="text-[11px] text-[#526B74] block">"{activeLang.samplePhrase.english}"</span>
          </div>
        </div>

        {/* Model Benchmarks Scorecard */}
        <div className="space-y-3 pt-4">
          <h4 className="text-sm font-bold text-[#063B45] uppercase tracking-wider">
            7S-Bench Performance Metrics for {activeLang.name}
          </h4>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
              <span className="text-[11px] text-emerald-800 font-bold block">Translation BLEU</span>
              <span className="text-2xl font-extrabold text-emerald-700">{activeLang.benchmarks.translation}</span>
            </div>

            <div className="p-4 rounded-xl bg-sky-50 border border-sky-200">
              <span className="text-[11px] text-sky-800 font-bold block">Speech ASR Accuracy</span>
              <span className="text-2xl font-extrabold text-sky-700">{activeLang.benchmarks.asr}%</span>
            </div>

            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
              <span className="text-[11px] text-amber-800 font-bold block">Question Answering</span>
              <span className="text-2xl font-extrabold text-amber-700">{activeLang.benchmarks.qa}%</span>
            </div>

            <div className="p-4 rounded-xl bg-purple-50 border border-purple-200">
              <span className="text-[11px] text-purple-800 font-bold block">Hallucination Index</span>
              <span className="text-2xl font-extrabold text-purple-700">{activeLang.benchmarks.hallucination}%</span>
            </div>
          </div>
        </div>

      </div>

      {/* Community Data Contribution Modal */}
      {showContributionModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 max-w-lg w-full space-y-5 border border-[#063B45]/20 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-[#063B45]">Contribute to {activeLang.name} AI Corpus</h3>
              <button 
                onClick={() => setShowContributionModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-[#526B74]">
              Help improve open-source LLMs for Northeast languages. Submit sentences or recorded audio clips with explicit attribution consent.
            </p>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-[#063B45] uppercase mb-1">
                  Text Sentence in {activeLang.name} ({activeLang.script})
                </label>
                <textarea
                  rows={3}
                  value={contributedText}
                  onChange={(e) => setContributedText(e.target.value)}
                  placeholder={`Write sentence in ${activeLang.nativeName}...`}
                  className="w-full p-3 rounded-xl bg-[#F0F4F8] border border-[#063B45]/15 text-xs font-medium text-[#063B45] outline-none"
                />
              </div>

              <div className="bg-emerald-50 p-3 rounded-xl text-[11px] text-emerald-800 space-y-1">
                <div className="font-bold flex items-center gap-1">
                  <ShieldCheck size={13} /> Open Science & Consent Protocol
                </div>
                <p>Your contribution will be published under Creative Commons CC-BY 4.0 for non-commercial research.</p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowContributionModal(false)}
                className="btn-outline text-xs"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  alert(`Thank you for contributing to the ${activeLang.name} Language Corpus!`);
                  setShowContributionModal(false);
                  setContributedText('');
                }}
                disabled={!contributedText.trim()}
                className="btn-primary text-xs disabled:opacity-50"
              >
                Submit Contribution
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
