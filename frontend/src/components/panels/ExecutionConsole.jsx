import React, { useState } from 'react';
import { 
  ChevronUp, 
  ChevronDown, 
  Terminal, 
  Bot, 
  Wrench, 
  CheckCheck, 
  Copy, 
  Check, 
  AlertCircle,
  Play,
  RotateCcw
} from 'lucide-react';

export default function ExecutionConsole({
  isOpen,
  onToggle,
  inputPrompt,
  setInputPrompt,
  onRun,
  isRunning,
  events,
  finalOutput
}) {
  const [activeTab, setActiveTab] = useState('trace'); // 'trace' | 'output' | 'tools'
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (finalOutput) {
      navigator.clipboard.writeText(finalOutput);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const toolEvents = events.filter(e => e.event === 'node_tool_call');

  return (
    <div
      style={{ background: 'var(--console-bg)', borderColor: 'var(--sidebar-border)' }}
      className={`border-t backdrop-blur-md transition-all duration-300 flex flex-col z-20 ${
        isOpen ? 'h-80' : 'h-12'
      }`}
    >
      {/* Console Header Bar */}
      <div
        style={{ borderColor: 'var(--sidebar-border)' }}
        className="h-12 px-4 flex items-center justify-between border-b select-none"
      >
        <div className="flex items-center space-x-4">
          <button
            onClick={onToggle}
            className="flex items-center space-x-2 text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white"
          >
            <div className="p-1 rounded bg-slate-200 dark:bg-slate-800 text-indigo-500 dark:text-indigo-400">
              <Terminal size={14} />
            </div>
            <span>Execution Console</span>
            {isOpen ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
          </button>

          {isOpen && (
            <div
              style={{ background: 'var(--console-sub-bg)', borderColor: 'var(--sidebar-border)' }}
              className="flex items-center space-x-1 p-0.5 rounded-lg border text-xs"
            >
              <button
                onClick={() => setActiveTab('trace')}
                className={`px-3 py-1 rounded-md font-semibold transition ${
                  activeTab === 'trace'
                    ? 'bg-indigo-600 text-white shadow'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                Agent Trace ({events.length})
              </button>
              <button
                onClick={() => setActiveTab('tools')}
                className={`px-3 py-1 rounded-md font-semibold transition ${
                  activeTab === 'tools'
                    ? 'bg-indigo-600 text-white shadow'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                Tool Calls ({toolEvents.length})
              </button>
              <button
                onClick={() => setActiveTab('output')}
                className={`px-3 py-1 rounded-md font-semibold transition ${
                  activeTab === 'output'
                    ? 'bg-indigo-600 text-white shadow'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                Consolidated Output
              </button>
            </div>
          )}
        </div>

        {/* Input prompt mini-bar or status indicator */}
        <div className="flex items-center space-x-3">
          {isRunning && (
            <div className="flex items-center space-x-2 text-xs text-indigo-400 font-semibold animate-pulse">
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-ping" />
              <span>Agents Executing Collaboration...</span>
            </div>
          )}

          {activeTab === 'output' && finalOutput && (
            <button
              onClick={handleCopy}
              className="flex items-center space-x-1 px-2.5 py-1 text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 rounded-lg border border-slate-700 transition"
            >
              {copied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
              <span>{copied ? 'Copied!' : 'Copy Result'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Expanded Console Body */}
      {isOpen && (
        <div className="flex-1 flex overflow-hidden">
          {/* Left: Interactive Input Trigger Box */}
          <div
            style={{ background: 'var(--console-sub-bg)', borderColor: 'var(--sidebar-border)' }}
            className="w-80 border-r p-3 flex flex-col justify-between"
          >
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-1.5">
                Initial User Prompt / Task
              </label>
              <textarea
                rows={4}
                value={inputPrompt}
                onChange={(e) => setInputPrompt(e.target.value)}
                placeholder="Enter prompt or objective for your multi-agent system (e.g. 'Build an analysis of AI agent frameworks with performance metrics')..."
                style={{
                  background: 'var(--input-bg)',
                  borderColor: 'var(--sidebar-border)',
                  color: 'var(--node-text)'
                }}
                className="w-full border focus:border-indigo-500 rounded-lg p-2.5 text-xs outline-none resize-none"
              />
            </div>

            <button
              onClick={onRun}
              disabled={isRunning || !inputPrompt.trim()}
              className="w-full flex items-center justify-center space-x-2 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg shadow-md transition"
            >
              <Play size={13} fill="currentColor" />
              <span>{isRunning ? 'Running...' : 'Dispatch Task to Agents'}</span>
            </button>
          </div>

          {/* Right: Tab Content */}
          <div
            style={{ background: 'var(--console-bg)' }}
            className="flex-1 overflow-y-auto p-4 font-mono text-xs"
          >
            {/* TRACE TAB */}
            {activeTab === 'trace' && (
              <div className="space-y-3">
                {events.length === 0 ? (
                  <div className="text-slate-500 italic p-4 text-center">
                    No execution events yet. Click 'Dispatch Task to Agents' or 'Run Multi-Agent' above to see live thinking traces.
                  </div>
                ) : (
                  events.map((ev, idx) => (
                    <div key={idx} className="p-2.5 rounded-lg border border-slate-800/80 bg-slate-900/60 leading-relaxed">
                      <div className="flex items-center space-x-2 mb-1 text-[11px]">
                        <span className="text-slate-500">[{new Date(ev.timestamp * 1000).toLocaleTimeString()}]</span>
                        <span className={`px-1.5 py-0.5 rounded font-bold uppercase text-[9px] ${
                          ev.event === 'node_start' ? 'bg-blue-500/20 text-blue-400' :
                          ev.event === 'node_thinking' ? 'bg-indigo-500/20 text-indigo-300' :
                          ev.event === 'node_tool_call' ? 'bg-amber-500/20 text-amber-400' :
                          ev.event === 'node_complete' ? 'bg-emerald-500/20 text-emerald-400' :
                          'bg-purple-500/20 text-purple-400'
                        }`}>
                          {ev.event.replace('node_', '')}
                        </span>
                        {ev.label && <span className="font-semibold text-white">{ev.label}</span>}
                        {ev.agent_name && <span className="font-semibold text-indigo-300">{ev.agent_name}</span>}
                      </div>

                      {ev.message && <p className="text-slate-300 pl-4 border-l border-indigo-500/30">{ev.message}</p>}
                      {ev.output && (
                        <div className="mt-1 pl-4 border-l border-emerald-500/30 text-slate-300 whitespace-pre-wrap max-h-40 overflow-y-auto">
                          {ev.output}
                        </div>
                      )}
                      {ev.error && <p className="text-rose-400 font-semibold pl-4 border-l border-rose-500/50">{ev.error}</p>}
                    </div>
                  ))
                )}
              </div>
            )}

            {/* TOOLS TAB */}
            {activeTab === 'tools' && (
              <div className="space-y-3">
                {toolEvents.length === 0 ? (
                  <div className="text-slate-500 italic p-4 text-center">
                    No tools called during this run.
                  </div>
                ) : (
                  toolEvents.map((t, idx) => (
                    <div key={idx} className="p-3 rounded-lg border border-amber-900/40 bg-amber-950/20">
                      <div className="flex items-center space-x-2 text-amber-400 font-bold mb-2">
                        <Wrench size={14} />
                        <span>Tool: {t.tool}</span>
                      </div>
                      <div className="text-[11px] text-slate-300 bg-slate-900 p-2 rounded border border-slate-800">
                        <span className="text-slate-500 block mb-1">ARGUMENTS:</span>
                        <pre className="text-amber-200">{JSON.stringify(t.args, null, 2)}</pre>
                        {t.result && (
                          <>
                            <span className="text-slate-500 block mt-2 mb-1">EXECUTION RESULT:</span>
                            <pre className="text-emerald-300 whitespace-pre-wrap">{t.result}</pre>
                          </>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* OUTPUT TAB */}
            {activeTab === 'output' && (
              <div className="p-4 bg-slate-900/90 rounded-xl border border-slate-800 text-slate-200 leading-relaxed whitespace-pre-wrap">
                {finalOutput || (
                  <span className="text-slate-500 italic">
                    Final synthesis will appear here once all multi-agent stages complete.
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
