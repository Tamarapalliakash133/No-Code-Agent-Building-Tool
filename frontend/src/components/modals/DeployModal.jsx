import React, { useState } from 'react';
import { X, Rocket, Copy, Check, ExternalLink, Code2, Globe, Terminal } from 'lucide-react';
import API_URL from '../../config/api';

export default function DeployModal({ isOpen, onClose, workflowId, workflowName }) {
  const [copiedKey, setCopiedKey] = useState(null);
  const [snippetTab, setSnippetTab] = useState('curl');

  if (!isOpen || !workflowId) return null;

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const liveUrl = `${origin}/?live=${encodeURIComponent(workflowId)}`;
  const apiEndpoint = `${API_URL}/api/execution/run`;
  const embedCode = `<iframe\n  src="${liveUrl}"\n  width="100%"\n  height="600"\n  style="border: 1px solid #27272a; border-radius: 12px;"\n  title="${workflowName || 'AgentFlow Live Agent'}"\n></iframe>`;

  const snippets = {
    curl: `curl -X POST "${apiEndpoint}" \\\n  -H "Content-Type: application/json" \\\n  -d '{\n    "workflow_id": "${workflowId}",\n    "input_prompt": "Hello! How can you help me?"\n  }'`,
    javascript: `const response = await fetch("${apiEndpoint}", {\n  method: "POST",\n  headers: { "Content-Type": "application/json" },\n  body: JSON.stringify({\n    workflow_id: "${workflowId}",\n    input_prompt: "Hello! How can you help me?"\n  })\n});\nconst data = await response.json();\nconsole.log(data.output_result);`,
    python: `import requests\n\nres = requests.post("${apiEndpoint}", json={\n    "workflow_id": "${workflowId}",\n    "input_prompt": "Hello! How can you help me?"\n})\nprint(res.json()["output_result"])`,
  };

  const handleCopy = (key, text) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
              <Rocket size={17} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">Go Live & Deploy Agent</h2>
              <p className="text-[11px] text-slate-400 truncate max-w-md">
                {workflowName} · <span className="font-mono text-emerald-400">{workflowId}</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-5 text-xs">
          {/* 1. Live Shareable Page */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-semibold text-slate-200">
                <Globe size={14} className="text-emerald-400" />
                Live Standalone Agent URL
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 font-semibold">
                Ready to share
              </span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={liveUrl}
                className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 font-mono text-[11px] outline-none"
              />
              <button
                onClick={() => handleCopy('liveUrl', liveUrl)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium transition"
              >
                {copiedKey === 'liveUrl' ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                <span>{copiedKey === 'liveUrl' ? 'Copied' : 'Copy'}</span>
              </button>
              <a
                href={liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold transition"
              >
                <ExternalLink size={13} />
                <span>Open Live</span>
              </a>
            </div>
          </div>

          {/* 2. Embed on Website */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-semibold text-slate-200">
                <Code2 size={14} className="text-indigo-400" />
                Embed on Your Website
              </span>
              <button
                onClick={() => handleCopy('embed', embedCode)}
                className="flex items-center gap-1 text-[11px] text-indigo-400 hover:text-indigo-300 font-medium"
              >
                {copiedKey === 'embed' ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                <span>{copiedKey === 'embed' ? 'Copied!' : 'Copy HTML'}</span>
              </button>
            </div>
            <pre className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-[11px] text-slate-300 font-mono overflow-x-auto leading-relaxed">
              {embedCode}
            </pre>
          </div>

          {/* 3. REST API Integration */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-semibold text-slate-200">
                <Terminal size={14} className="text-amber-400" />
                Production API Endpoint
              </span>
              <div className="flex items-center gap-1 bg-slate-950 border border-slate-800 rounded-lg p-0.5">
                {['curl', 'javascript', 'python'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setSnippetTab(tab)}
                    className={`px-2.5 py-1 rounded-md text-[10px] font-semibold uppercase transition ${
                      snippetTab === tab
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>
            <div className="relative">
              <pre className="bg-slate-950 border border-slate-800 rounded-lg p-3 pr-20 text-[11px] text-slate-300 font-mono overflow-x-auto leading-relaxed">
                {snippets[snippetTab]}
              </pre>
              <button
                onClick={() => handleCopy('api', snippets[snippetTab])}
                className="absolute top-2.5 right-2.5 flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 text-[10px] font-medium transition"
              >
                {copiedKey === 'api' ? <Check size={11} className="text-emerald-400" /> : <Copy size={11} />}
                <span>{copiedKey === 'api' ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between text-[11px] text-slate-400">
          <span>Requests execute your saved workflow graph on the backend.</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg transition"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
