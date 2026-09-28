import React, { useState } from 'react';
import type { ApiKey } from '../types';
import { MOCK_API_KEYS } from '../data/mockData';
import { PageBanner } from '../components/layout/PageBanner';
import { MetricCard } from '../components/layout/MetricCard';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { InputField } from '../components/ui/InputField';
import { useToast } from '../hooks/useToast';
import { Key, Copy, Check, Terminal } from 'lucide-react';
import { cn } from '../lib/cn';

export const DevelopersView: React.FC = () => {
  const { showToast } = useToast();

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
    navigator.clipboard?.writeText?.(getActiveCodeSnippet());
    setCopiedSdk(true);
    showToast({
      type: 'success',
      title: 'Code Copied',
      message: `${activeLangSdk.toUpperCase()} SDK snippet copied to clipboard!`,
    });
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
      status: 'Active',
    };
    setApiKeys([...apiKeys, newKey]);
    setNewKeyName('');
    setShowNewKeyModal(false);
    showToast({
      type: 'success',
      title: 'API Key Created',
      message: `Key "${newKey.name}" generated with full model inference permissions.`,
    });
  };

  const handleRevokeKey = (key: ApiKey) => {
    setApiKeys((prev) => prev.filter((k) => k.id !== key.id));
    showToast({
      type: 'warning',
      title: 'API Key Revoked',
      message: `Revoked key: ${key.name}`,
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Header Banner */}
      <PageBanner
        badge="7S API & Developer Console"
        title="Integrate Northeast AI Models"
        description="REST Endpoints, Python & TypeScript SDKs, token usage telemetry, and fine-tuning API access for 8 Northeast regional languages."
      />

      {/* Metrics Dashboard */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <MetricCard label="API Tokens Used" value="1.42M" subtext="+18.4% this week" />
        <MetricCard label="Average Latency" value="184 ms" subtext="Sub-200ms target" color="text-(--secondary)" />
        <MetricCard label="Active Agents" value="12 Endpoints" subtext="Production Ready" color="text-(--success)" />
        <MetricCard label="API Error Rate" value="0.02%" subtext="99.98% Uptime" color="text-(--accent)" />
      </div>

      {/* SDK Code Snippets Section */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-(--text-primary) flex items-center gap-2">
            <Terminal size={20} className="text-(--secondary)" aria-hidden="true" />
            <span>Multi-lingual SDK Integration</span>
          </h2>

          <div className="flex items-center gap-1.5 bg-(--bg-elevated) p-1 rounded-full border border-(--border-default) self-start sm:self-auto">
            {(['python', 'ts', 'curl'] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setActiveLangSdk(lang)}
                className={cn(
                  'px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer',
                  activeLangSdk === lang
                    ? 'bg-(--primary) text-white shadow-sm'
                    : 'text-(--text-secondary) hover:text-(--text-primary)'
                )}
              >
                {lang === 'python' ? 'Python' : lang === 'ts' ? 'TypeScript / JS' : 'cURL'}
              </button>
            ))}
          </div>
        </div>

        {/* Code Snippet Box */}
        <div className="glass-card-dark p-5 sm:p-6 relative font-mono text-xs overflow-x-auto shadow-2xl rounded-2xl border border-white/10 bg-(--primary-active)">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/10 text-gray-300">
            <span>{activeLangSdk === 'python' ? 'main.py' : activeLangSdk === 'ts' ? 'index.ts' : 'request.sh'}</span>
            <button
              onClick={handleCopyCode}
              type="button"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-sans transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              {copiedSdk ? <Check size={14} className="text-emerald-400 shrink-0" /> : <Copy size={14} className="shrink-0" />}
              <span className="whitespace-nowrap">{copiedSdk ? 'Copied!' : 'Copy Code'}</span>
            </button>
          </div>

          <pre className="text-emerald-300 dark:text-emerald-400 leading-relaxed font-mono">
            {getActiveCodeSnippet()}
          </pre>
        </div>
      </div>

      {/* API Keys Table Section */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-(--text-primary) flex items-center gap-2">
            <Key size={20} className="text-(--secondary)" aria-hidden="true" />
            <span>API Secret Keys</span>
          </h2>

          <Button
            variant="primary"
            size="sm"
            onClick={() => setShowNewKeyModal(true)}
            className="whitespace-nowrap inline-flex items-center gap-1.5"
          >
            + Create New API Key
          </Button>
        </div>

        <div className="glass-card p-6 bg-(--bg-surface) border border-(--border-default) overflow-x-auto rounded-2xl shadow-sm">
          <table className="w-full text-left text-xs min-w-162.5" aria-label="API secret keys list">
            <thead>
              <tr className="border-b border-(--border-default) text-(--text-secondary) uppercase font-bold text-[11px]">
                <th scope="col" className="py-3 px-4">
                  Key Name
                </th>
                <th scope="col" className="py-3 px-4">
                  Key Secret Snippet
                </th>
                <th scope="col" className="py-3 px-4">
                  Created Date
                </th>
                <th scope="col" className="py-3 px-4">
                  Last Used
                </th>
                <th scope="col" className="py-3 px-4">
                  Status
                </th>
                <th scope="col" className="py-3 px-4 text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-(--border-default)">
              {apiKeys.map((key) => (
                <tr key={key.id} className="hover:bg-(--bg-elevated) transition-colors">
                  <td className="py-3.5 px-4 font-bold text-(--text-primary)">{key.name}</td>
                  <td className="py-3.5 px-4 font-mono text-(--secondary)">{key.keySnippet}</td>
                  <td className="py-3.5 px-4 text-(--text-secondary)">{key.createdDate}</td>
                  <td className="py-3.5 px-4 text-(--text-secondary)">{key.lastUsed}</td>
                  <td className="py-3.5 px-4">
                    <Badge variant="green" size="sm">
                      {key.status}
                    </Badge>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      onClick={() => handleRevokeKey(key)}
                      type="button"
                      className="text-(--danger) hover:underline text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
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

      {/* New Key Modal using accessible Modal primitive */}
      <Modal
        isOpen={showNewKeyModal}
        onClose={() => setShowNewKeyModal(false)}
        title="Create New API Key"
        description="Give your API key a descriptive name to identify its project environment (e.g. production app or staging server)."
        maxWidth="md"
      >
        <div className="space-y-4">
          <InputField
            label="Key Label Name"
            type="text"
            value={newKeyName}
            onChange={(e) => setNewKeyName(e.target.value)}
            placeholder="e.g. Production Mobile App"
          />

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button variant="outline" size="sm" onClick={() => setShowNewKeyModal(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleGenerateKey}
              disabled={!newKeyName.trim()}
            >
              Generate Secret Key
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
