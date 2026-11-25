import React from 'react';
import { 
  Play, 
  Square, 
  Save, 
  LayoutTemplate, 
  Trash2, 
  Key, 
  Network,
  Download,
  Upload,
  Sun,
  Moon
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
  onExport,
  onImport
}) {
  const { theme, toggle } = useTheme();
  const isLight = theme === 'light';

  return (
    <header
      style={{ background: 'var(--navbar-bg)', borderColor: 'var(--sidebar-border)' }}
      className="h-16 border-b backdrop-blur-md px-6 flex items-center justify-between z-20 transition-colors duration-200"
    >
      {/* Brand & Workflow Title */}
      <div className="flex items-center space-x-6">
        <div className="flex items-center space-x-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Network className="text-white" size={20} />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className={`font-extrabold text-base tracking-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>AgentFlow</span>
              <span className="text-[10px] font-semibold bg-indigo-500/20 text-indigo-500 dark:text-indigo-400 px-1.5 py-0.5 rounded border border-indigo-500/30">
                Studio
              </span>
            </div>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">Visual Multi-Agent Engine</p>
          </div>
        </div>

        <div className={`h-6 w-px ${isLight ? 'bg-slate-200' : 'bg-slate-800'}`} />

        {/* Workflow Title Input */}
        <div className="flex items-center">
          <input
            type="text"
            value={workflowName}
            onChange={(e) => setWorkflowName(e.target.value)}
            className={`bg-transparent text-sm font-semibold px-2.5 py-1 rounded-lg border border-transparent focus:border-indigo-500 transition-all outline-none ${
              isLight
                ? 'text-slate-900 hover:bg-slate-100 focus:bg-white hover:border-slate-300'
                : 'text-white hover:bg-slate-800/60 focus:bg-slate-800 hover:border-slate-700'
            }`}
            placeholder="Untitled Multi-Agent System"
          />
        </div>
      </div>

      {/* Action Controls */}
      <div className="flex items-center space-x-2.5">
        {/* Theme Toggle */}
        <button
          onClick={toggle}
          title={isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
          className={`p-2 rounded-lg border transition shadow-sm ${
            isLight
              ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-700 hover:text-slate-900'
              : 'bg-slate-800/80 hover:bg-slate-800 border-slate-700/80 text-slate-300 hover:text-white'
          }`}
        >
          {isLight ? <Moon size={16} className="text-indigo-600" /> : <Sun size={16} className="text-amber-400" />}
        </button>

        {/* Templates */}
        <button
          onClick={onOpenTemplates}
          className={`flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition shadow-sm ${
            isLight
              ? 'text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 border-slate-300'
              : 'text-slate-300 hover:text-white bg-slate-800/80 hover:bg-slate-800 border-slate-700/80'
          }`}
        >
          <LayoutTemplate size={14} className="text-indigo-500 dark:text-indigo-400" />
          <span>Templates</span>
        </button>

        {/* API Keys */}
        <button
          onClick={onOpenApiKeys}
          className={`flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition shadow-sm ${
            isLight
              ? 'text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 border-slate-300'
              : 'text-slate-300 hover:text-white bg-slate-800/80 hover:bg-slate-800 border-slate-700/80'
          }`}
        >
          <Key size={14} className="text-amber-500 dark:text-amber-400" />
          <span>API Keys</span>
        </button>

        {/* Export / Import */}
        <div className={`flex items-center space-x-1 p-1 rounded-lg border ${
          isLight ? 'bg-slate-100 border-slate-300' : 'bg-slate-800/60 border-slate-800'
        }`}>
          <button
            onClick={onExport}
            title="Export Workflow JSON"
            className={`p-1 rounded transition ${
              isLight ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-200' : 'text-slate-400 hover:text-white hover:bg-slate-700'
            }`}
          >
            <Download size={15} />
          </button>
          <label
            title="Import Workflow JSON"
            className={`p-1 rounded transition cursor-pointer ${
              isLight ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-200' : 'text-slate-400 hover:text-white hover:bg-slate-700'
            }`}
          >
            <Upload size={15} />
            <input type="file" accept=".json" onChange={onImport} className="hidden" />
          </label>
        </div>

        {/* Clear */}
        <button
          onClick={onClear}
          title="Clear canvas"
          className="p-2 text-slate-500 hover:text-rose-500 hover:bg-rose-500/10 rounded-lg border border-transparent hover:border-rose-500/20 transition"
        >
          <Trash2 size={16} />
        </button>

        {/* Save */}
        <button
          onClick={onSave}
          className={`flex items-center space-x-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition shadow ${
            isLight
              ? 'text-slate-800 hover:text-slate-950 bg-white hover:bg-slate-100 border-slate-300'
              : 'text-slate-200 hover:text-white bg-slate-800 hover:bg-slate-700 border-slate-700'
          }`}
        >
          <Save size={14} />
          <span>Save</span>
        </button>

        {/* Run / Stop Button */}
        {isRunning ? (
          <button
            onClick={onStop}
            className="flex items-center space-x-2 px-4 py-1.5 text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 rounded-lg shadow-lg shadow-rose-600/30 transition animate-pulse"
          >
            <Square size={14} fill="currentColor" />
            <span>Stop Execution</span>
          </button>
        ) : (
          <button
            onClick={onRun}
            className="flex items-center space-x-2 px-4 py-1.5 text-xs font-bold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 rounded-lg shadow-lg shadow-indigo-600/30 transition"
          >
            <Play size={14} fill="currentColor" />
            <span>Run Multi-Agent</span>
          </button>
        )}
      </div>
    </header>
  );
}
