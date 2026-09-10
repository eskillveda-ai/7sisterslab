import React, { useState } from 'react';
import type { ApiKey } from '../types';
import { MOCK_API_KEYS } from '../data/mockData';
import { Key, Copy, Check, Terminal } from 'lucide-react';
import { translate } from '../utils/translations';

interface DevelopersViewProps {
  selectedLanguage?: string;
}

export const DevelopersView: React.FC<DevelopersViewProps> = ({ selectedLanguage = 'as' }) => {
  const [activeLangSdk, setActiveLangSdk] = useState<'python' | 'ts' | 'curl'>('python');
  const [copiedSdk, setCopiedSdk] = useState(false);
  const [apiKeys, setApiKeys] = useState<ApiKey[]>(MOCK_API_KEYS);
  const [newKeyName, setNewKeyName] = useState('');
  const [showNewKeyModal, setShowNewKeyModal] = useState(false);

  const pythonSnippet = `from sevensisters import SevenSistersClient

client = SevenSistersClient(api_key="7s_live_9f8a3b...7c1d")

response = client.chat.completions.create(
    model="7s-ne-llama-3-8b-v2",
    language="as", # Assamese
    messages=[
        {"role": "user", "content": "নমস্কাৰ! Kaziranga National Park-অৰ বিষয়ে কওঁক।"}
    ],
    temperature=0.3
)

print(response.choices[0].message.content)`;

  const tsSnippet = `import { SevenSisters } from '@7sisters/sdk';

const client = new SevenSisters({
  apiKey: process.env.SEVEN_SISTERS_API_KEY
});

async function main() {
  const completion = await client.chat.completions.create({
    model: '7s-mizo-mistral-7b',
    language: 'lus', // Mizo
    messages: [{ role: 'user', content: 'Chibai! Engtin nge Aizawl ah tlawh tur tha a awm?' }]
  });

  console.log(completion.choices[0].message.content);
}

main();`;

  const curlSnippet = `curl -X POST https://api.7sisterslab.org/v1/chat/completions \\
  -H "Authorization: Bearer 7s_live_9f8a3b...7c1d" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "7s-meitei-llama-8b",
    "language": "mni",
    "messages": [
      {"role": "user", "content": "ꯈꯨꯔꯨꯝꯖꯔꯤ! ꯑꯩꯅꯥ ꯃꯇꯦꯡ ꯄꯥꯡꯕꯥ ꯌꯥꯒꯅꯤ?"}
    ]
  }'`;

  const getActiveCodeSnippet = () => {
    if (activeLangSdk === 'python') return pythonSnippet;
    if (activeLangSdk === 'ts') return tsSnippet;
    return curlSnippet;
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(getActiveCodeSnippet());
    setCopiedSdk(true);
    setTimeout(() => setCopiedSdk(false), 2000);
  };

  const handleGenerateKey = () => {
    if (!newKeyName.trim()) return;
    const newKey: ApiKey = {
      id: `key-${Date.now()}`,
      name: newKeyName,
      keySnippet: `7s_live_${Math.random().toString(36).substring(2, 8)}...${Math.random().toString(36).substring(2, 6)}`,
      createdDate: 'Just now',
      lastUsed: 'Never',
      status: 'Active'
    };
    setApiKeys([...apiKeys, newKey]);
    setNewKeyName('');
    setShowNewKeyModal(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8 space-y-10">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#063B45] via-[#04262E] to-[#087E8B] text-white p-8 lg:p-10 rounded-3xl shadow-xl relative overflow-hidden">
        <div className="max-w-2xl space-y-3 relative z-10">
          <span className="badge-orange text-white bg-[#F28C28]/20 border border-[#F28C28]/40">
            7S API & Developer Console
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white">Integrate Northeast AI Models</h1>
          <p className="text-sm text-gray-200 leading-relaxed">
            REST Endpoints, Python & TypeScript SDKs, token usage analytics, and fine-tuning API access for 8 Northeast languages.
          </p>
        </div>
      </div>

      {/* Metrics Dashboard */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="glass-card p-5 bg-white border border-[#063B45]/15 space-y-1">
          <span className="text-[11px] font-bold text-[#526B74] uppercase">API Tokens Used</span>
          <span className="text-2xl font-extrabold text-[#063B45] block">1.42M</span>
          <span className="text-[10px] text-emerald-600 font-semibold">+18.4% this week</span>
        </div>

        <div className="glass-card p-5 bg-white border border-[#063B45]/15 space-y-1">
          <span className="text-[11px] font-bold text-[#526B74] uppercase">Average Latency</span>
          <span className="text-2xl font-extrabold text-[#087E8B] block">184 ms</span>
          <span className="text-[10px] text-emerald-600 font-semibold">Sub-200ms target</span>
        </div>

        <div className="glass-card p-5 bg-white border border-[#063B45]/15 space-y-1">
          <span className="text-[11px] font-bold text-[#526B74] uppercase">Active Agents</span>
          <span className="text-2xl font-extrabold text-[#2E7D4F] block">12 Endpoints</span>
          <span className="text-[10px] text-gray-500 font-semibold">Production Ready</span>
        </div>

        <div className="glass-card p-5 bg-white border border-[#063B45]/15 space-y-1">
          <span className="text-[11px] font-bold text-[#526B74] uppercase">API Error Rate</span>
          <span className="text-2xl font-extrabold text-[#F28C28] block">0.02%</span>
          <span className="text-[10px] text-emerald-600 font-semibold">99.98% Uptime</span>
        </div>
      </div>

      {/* SDK Code Snippets Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-[#063B45] flex items-center gap-2">
            <Terminal size={20} className="text-[#087E8B]" />
            <span>Multi-lingual SDK Integration</span>
          </h2>

          <div className="flex items-center gap-2 bg-[#F0F4F8] p-1 rounded-full border border-[#063B45]/10">
            <button
              onClick={() => setActiveLangSdk('python')}
              className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
                activeLangSdk === 'python' ? 'bg-[#063B45] text-white shadow-sm' : 'text-[#526B74]'
              }`}
            >
              Python
            </button>
            <button
              onClick={() => setActiveLangSdk('ts')}
              className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
                activeLangSdk === 'ts' ? 'bg-[#063B45] text-white shadow-sm' : 'text-[#526B74]'
              }`}
            >
              TypeScript / JS
            </button>
            <button
              onClick={() => setActiveLangSdk('curl')}
              className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
                activeLangSdk === 'curl' ? 'bg-[#063B45] text-white shadow-sm' : 'text-[#526B74]'
              }`}
            >
              cURL
            </button>
          </div>
        </div>

        {/* Code Snippet Box */}
        <div className="glass-card-dark p-6 relative font-mono text-xs overflow-x-auto shadow-2xl rounded-2xl">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/10 text-gray-300">
            <span>{activeLangSdk === 'python' ? 'main.py' : activeLangSdk === 'ts' ? 'index.ts' : 'request.sh'}</span>
            <button
              onClick={handleCopyCode}
              className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-sans transition-all"
            >
              {copiedSdk ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
              <span>{copiedSdk ? 'Copied!' : 'Copy Code'}</span>
            </button>
          </div>

          <pre className="text-emerald-300 leading-relaxed">
            {getActiveCodeSnippet()}
          </pre>
        </div>
      </div>

      {/* API Keys Table Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-[#063B45] flex items-center gap-2">
            <Key size={20} className="text-[#087E8B]" />
            <span>API Secret Keys</span>
          </h2>

          <button 
            onClick={() => setShowNewKeyModal(true)}
            className="btn-primary text-xs"
          >
            + Create New API Key
          </button>
        </div>

        <div className="glass-card p-6 bg-white border border-[#063B45]/15 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E1E9EC] text-[#526B74] uppercase font-bold text-[11px]">
                <th className="py-3 px-4">Key Name</th>
                <th className="py-3 px-4">Key Secret Snippet</th>
                <th className="py-3 px-4">Created Date</th>
                <th className="py-3 px-4">Last Used</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E1E9EC]">
              {apiKeys.map((key) => (
                <tr key={key.id} className="hover:bg-[#F0F4F8] transition-colors">
                  <td className="py-3.5 px-4 font-bold text-[#063B45]">{key.name}</td>
                  <td className="py-3.5 px-4 font-mono text-[#087E8B]">{key.keySnippet}</td>
                  <td className="py-3.5 px-4 text-[#526B74]">{key.createdDate}</td>
                  <td className="py-3.5 px-4 text-[#526B74]">{key.lastUsed}</td>
                  <td className="py-3.5 px-4">
                    <span className="badge-green text-[10px]">{key.status}</span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button 
                      onClick={() => alert(`Revoked API Key: ${key.name}`)}
                      className="text-red-600 hover:underline text-xs font-semibold"
                    >
                      Revoke Key
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Key Modal */}
      {showNewKeyModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full space-y-4 border border-[#063B45]/20 shadow-2xl">
            <h3 className="text-xl font-bold text-[#063B45]">Create New API Key</h3>
            <p className="text-xs text-[#526B74]">
              Give your API key a descriptive name to identify its project environment.
            </p>

            <div>
              <label className="block text-xs font-bold text-[#063B45] uppercase mb-1">Key Label Name</label>
              <input
                type="text"
                value={newKeyName}
                onChange={(e) => setNewKeyName(e.target.value)}
                placeholder="e.g. Production Mobile App"
                className="w-full p-3 rounded-xl bg-[#F0F4F8] border border-[#063B45]/15 text-xs font-medium text-[#063B45] outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowNewKeyModal(false)}
                className="btn-outline text-xs"
              >
                Cancel
              </button>
              <button
                onClick={handleGenerateKey}
                disabled={!newKeyName.trim()}
                className="btn-primary text-xs disabled:opacity-50"
              >
                Generate Secret Key
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
