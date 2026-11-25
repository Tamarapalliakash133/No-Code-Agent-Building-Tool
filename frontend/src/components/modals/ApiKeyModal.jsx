import React, { useState, useEffect } from 'react';
import { X, Key, Info } from 'lucide-react';

export default function ApiKeyModal({ isOpen, onClose, apiKeys, onSaveKeys }) {
  if (!isOpen) return null;

  const [geminiKey, setGeminiKey] = useState(apiKeys.gemini || '');
  const [openaiKey, setOpenaiKey] = useState(apiKeys.openai || '');
  const [anthropicKey, setAnthropicKey] = useState(apiKeys.anthropic || '');
  const [ollamaUrl, setOllamaUrl] = useState(apiKeys.ollama_url || 'http://localhost:11434');

  useEffect(() => {
    setGeminiKey(apiKeys.gemini || '');
    setOpenaiKey(apiKeys.openai || '');
    setAnthropicKey(apiKeys.anthropic || '');
    setOllamaUrl(apiKeys.ollama_url || 'http://localhost:11434');
  }, [apiKeys]);

  const handleSave = () => {
    onSaveKeys({
      gemini: geminiKey.trim(),
      openai: openaiKey.trim(),
      anthropic: anthropicKey.trim(),
      ollama_url: ollamaUrl.trim()
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400">
              <Key size={18} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">LLM Provider Credentials</h3>
              <p className="text-[11px] text-slate-400">Optional: Keys are stored only in your local browser</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-lg">
            <X size={18} />
          </button>
        </div>

        <div className="p-5 space-y-3.5 text-xs">
          <div className="p-3 rounded-lg bg-indigo-950/40 border border-indigo-800/40 flex items-start space-x-2 text-indigo-300">
            <Info size={16} className="mt-0.5 shrink-0" />
            <p className="text-[11px] leading-relaxed">
              No API key? AgentFlow includes a built-in reasoning simulation engine so you can test multi-agent collaboration, memory, and tools immediately.
            </p>
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">Google Gemini API Key</label>
            <input
              type="password"
              placeholder="AIzaSy..."
              value={geminiKey}
              onChange={(e) => setGeminiKey(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-lg px-3 py-2 text-white outline-none font-mono"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">OpenAI API Key</label>
            <input
              type="password"
              placeholder="sk-..."
              value={openaiKey}
              onChange={(e) => setOpenaiKey(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-lg px-3 py-2 text-white outline-none font-mono"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">Anthropic API Key</label>
            <input
              type="password"
              placeholder="sk-ant-..."
              value={anthropicKey}
              onChange={(e) => setAnthropicKey(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-lg px-3 py-2 text-white outline-none font-mono"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">Local Ollama Base URL</label>
            <input
              type="text"
              placeholder="http://localhost:11434"
              value={ollamaUrl}
              onChange={(e) => setOllamaUrl(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-lg px-3 py-2 text-white outline-none font-mono"
            />
          </div>
        </div>

        <div className="p-4 border-t border-slate-800 flex justify-end space-x-2 bg-slate-950/50">
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold text-slate-400 hover:text-white transition"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg shadow-md transition"
          >
            Save Keys
          </button>
        </div>
      </div>
    </div>
  );
}
