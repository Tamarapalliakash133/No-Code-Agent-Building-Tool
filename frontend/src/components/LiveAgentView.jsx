import React, { useEffect, useState, useRef } from 'react';
import { Send, Bot, User, Loader2, ArrowLeft, Sparkles, AlertCircle } from 'lucide-react';
import { fetchWorkflow, streamWorkflowExecution } from '../api/client';

export default function LiveAgentView({ workflowId }) {
  const [workflow, setWorkflow] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [activeStep, setActiveStep] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    const initWorkflow = (wf) => {
      if (cancelled) return;
      setWorkflow(wf);
      setMessages([
        {
          role: 'assistant',
          content: `Hi! I'm **${wf.name}**. Ask me anything or enter a task below to run this agent live.`
        }
      ]);
    };

    fetchWorkflow(workflowId)
      .then(initWorkflow)
      .catch((err) => {
        try {
          const cached = JSON.parse(localStorage.getItem('agentflow_saved_workflows') || '{}');
          if (cached[workflowId]) {
            initWorkflow(cached[workflowId]);
            return;
          }
        } catch {
          // Ignore invalid cache
        }
        if (!cancelled) {
          setLoadError(err.message || 'Could not load this live agent.');
        }
      });

    return () => { cancelled = true; };
  }, [workflowId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, activeStep]);

  const handleSend = (e) => {
    e.preventDefault();
    const prompt = input.trim();
    if (!prompt || isRunning || !workflow) return;

    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: prompt }]);
    setIsRunning(true);
    setActiveStep('Starting agent...');

    let apiKeys = {};
    try {
      apiKeys = JSON.parse(localStorage.getItem('agentflow_api_keys') || '{}');
    } catch {
      apiKeys = {};
    }

    streamWorkflowExecution(
      {
        workflow_id: workflow.id,
        graph_data: workflow.graph_data,
        input_prompt: prompt,
        api_keys: apiKeys
      },
      (event) => {
        if (event.event === 'node_start') {
          setActiveStep(`Running ${event.label || event.node_id}...`);
        } else if (event.event === 'workflow_complete') {
          setMessages((prev) => [
            ...prev,
            {
              role: 'assistant',
              content: event.final_output || 'Agent finished with no text output.',
              duration: event.total_duration_sec
            }
          ]);
          setActiveStep('');
          setIsRunning(false);
        } else if (event.event === 'node_error') {
          setActiveStep(`Warning: ${event.error}`);
        }
      },
      (err) => {
        setMessages((prev) => [
          ...prev,
          { role: 'assistant', content: `Error running agent: ${err.message}`, isError: true }
        ]);
        setActiveStep('');
        setIsRunning(false);
      },
      () => {
        setActiveStep('');
        setIsRunning(false);
      }
    );
  };

  if (loadError) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-zinc-900 border border-zinc-800 rounded-2xl p-6 text-center space-y-4">
          <AlertCircle size={32} className="text-rose-500 mx-auto" />
          <h1 className="text-base font-bold">Live Agent Unavailable</h1>
          <p className="text-xs text-zinc-400">{loadError}</p>
          <a
            href="/"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white transition"
          >
            <ArrowLeft size={14} />
            Back to Studio
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      {/* Top Bar */}
      <header className="h-14 border-b border-zinc-800/80 bg-zinc-900/70 backdrop-blur px-4 flex items-center justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shrink-0">
            <Sparkles size={16} className="text-white" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold truncate">
                {workflow ? workflow.name : 'Loading Live Agent...'}
              </h1>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 font-semibold shrink-0">
                LIVE
              </span>
            </div>
            <p className="text-[11px] text-zinc-400 font-mono truncate">{workflowId}</p>
          </div>
        </div>
        <a
          href="/"
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white transition"
        >
          <ArrowLeft size={13} />
          <span>Studio</span>
        </a>
      </header>

      {/* Chat Messages */}
      <main className="flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-3xl mx-auto space-y-4">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'assistant' && (
                <div className="w-7 h-7 rounded-lg bg-indigo-600/20 border border-indigo-500/30 text-indigo-400 flex items-center justify-center shrink-0 mt-0.5">
                  <Bot size={15} />
                </div>
              )}
              <div
                className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-indigo-600 text-white'
                    : msg.isError
                    ? 'bg-rose-950/50 border border-rose-500/30 text-rose-200'
                    : 'bg-zinc-900 border border-zinc-800 text-zinc-100'
                }`}
              >
                {msg.content}
                {msg.duration != null && (
                  <div className="mt-2 pt-1.5 border-t border-zinc-800 text-[10px] text-zinc-500 font-mono">
                    Completed in {msg.duration}s
                  </div>
                )}
              </div>
              {msg.role === 'user' && (
                <div className="w-7 h-7 rounded-lg bg-zinc-800 text-zinc-300 flex items-center justify-center shrink-0 mt-0.5">
                  <User size={15} />
                </div>
              )}
            </div>
          ))}

          {isRunning && (
            <div className="flex items-center gap-2.5 text-xs text-zinc-400 pl-10">
              <Loader2 size={14} className="animate-spin text-indigo-400" />
              <span>{activeStep || 'Processing...'}</span>
            </div>
          )}
          <div ref={endRef} />
        </div>
      </main>

      {/* Input Bar */}
      <footer className="border-t border-zinc-800/80 bg-zinc-900/60 p-4">
        <form onSubmit={handleSend} className="max-w-3xl mx-auto flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask your live agent anything..."
            disabled={isRunning || !workflow}
            className="flex-1 bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-xl px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none transition disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={isRunning || !input.trim() || !workflow}
            className="flex items-center gap-1.5 px-4 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-sm font-semibold transition"
          >
            <Send size={15} />
            <span>Send</span>
          </button>
        </form>
      </footer>
    </div>
  );
}
