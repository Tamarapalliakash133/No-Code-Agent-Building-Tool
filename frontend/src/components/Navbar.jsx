import React from 'react';
import {
  Play,
  Square,
  Save,
  LayoutTemplate,
  Trash2,
  Key,
  Workflow,
  Download,
  Upload,
  Sun,
  Moon,
  Rocket
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function Navbar({
  workflowName,
  setWorkflowName,
  onRun,
  onStop,
  isRunning,
  onSave,
  onClear,
  onOpenTemplates,
  onOpenApiKeys,
  onOpenDeploy,
  onExport,
  onImport
}) {
  const { theme, toggle } = useTheme();
  const isLight = theme === 'light';

  const btnSecondary = isLight
    ? 'text-slate-700 hover:text-slate-950 bg-white hover:bg-slate-50 border-slate-200'
    : 'text-zinc-300 hover:text-white bg-zinc-900 hover:bg-zinc-800 border-zinc-800';

  const iconBtn = isLight
    ? 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
    : 'text-zinc-400 hover:text-white hover:bg-zinc-800';

  return (
    <header
      style={{ background: 'var(--navbar-bg)', borderColor: 'var(--sidebar-border)' }}
      className="h-[52px] border-b px-4 flex items-center justify-between z-20 transition-colors duration-150"
    >
      {/* Left: Brand & Editable Workflow Name */}
      <div className="flex items-center space-x-3.5 min-w-0">
        <div className="flex items-center space-x-2 shrink-0">
          <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center shadow-sm">
            <Workflow className="text-white" size={15} />
          </div>
          <span className={`font-bold text-sm tracking-tight ${isLight ? 'text-slate-900' : 'text-zinc-100'}`}>
            AgentFlow
          </span>
        </div>

        <span className={`text-sm select-none ${isLight ? 'text-slate-300' : 'text-zinc-700'}`}>/</span>

        <input
          type="text"
          value={workflowName}
          onChange={(e) => setWorkflowName(e.target.value)}
          className={`bg-transparent text-xs font-medium px-2 py-1 rounded-md border border-transparent focus:border-indigo-500 transition-colors outline-none w-64 truncate ${
            isLight
              ? 'text-slate-700 hover:bg-slate-100 focus:bg-white'
              : 'text-zinc-200 hover:bg-zinc-900 focus:bg-zinc-900'
          }`}
          placeholder="Untitled Workflow"
        />
      </div>

      {/* Right: Clean Studio Toolbar */}
      <div className="flex items-center space-x-2 shrink-0">
        <button
          onClick={onOpenTemplates}
          className={`flex items-center space-x-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border transition ${btnSecondary}`}
        >
          <LayoutTemplate size={13} className="text-indigo-500" />
          <span>Templates</span>
        </button>

        <button
          onClick={onOpenApiKeys}
          className={`flex items-center space-x-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border transition ${btnSecondary}`}
        >
          <Key size={13} className="text-amber-500" />
          <span>API Keys</span>
        </button>

        <div className={`h-4 w-px mx-1 ${isLight ? 'bg-slate-200' : 'bg-zinc-800'}`} />

        <div className="flex items-center space-x-0.5">
          <button
            onClick={onExport}
            title="Export JSON"
            className={`p-1.5 rounded-md transition ${iconBtn}`}
          >
            <Download size={14} />
          </button>
          <label
            title="Import JSON"
            className={`p-1.5 rounded-md transition cursor-pointer ${iconBtn}`}
          >
            <Upload size={14} />
            <input type="file" accept=".json" onChange={onImport} className="hidden" />
          </label>
          <button
            onClick={onClear}
            title="Clear Canvas"
            className={`p-1.5 rounded-md transition ${iconBtn} hover:!text-rose-500`}
          >
            <Trash2 size={14} />
          </button>
          <button
            onClick={toggle}
            title={isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
            className={`p-1.5 rounded-md transition ${iconBtn}`}
          >
            {isLight ? <Moon size={14} /> : <Sun size={14} />}
          </button>
        </div>

        <div className={`h-4 w-px mx-1 ${isLight ? 'bg-slate-200' : 'bg-zinc-800'}`} />

        <button
          onClick={onSave}
          className={`flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition ${btnSecondary}`}
        >
          <Save size={13} />
          <span>Save</span>
        </button>

        <button
          onClick={onOpenDeploy}
          className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-md shadow-sm transition"
          title="Publish & get live URL, embed code, and API snippets"
        >
          <Rocket size={13} />
          <span>Go Live</span>
        </button>

        {isRunning ? (
          <button
            onClick={onStop}
            className="flex items-center space-x-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-500 rounded-md shadow-sm transition"
          >
            <Square size={12} fill="currentColor" />
            <span>Stop</span>
          </button>
        ) : (
          <button
            onClick={onRun}
            className="flex items-center space-x-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-md shadow-sm transition"
          >
            <Play size={12} fill="currentColor" />
            <span>Run</span>
          </button>
        )}
      </div>
    </header>
  );
}
