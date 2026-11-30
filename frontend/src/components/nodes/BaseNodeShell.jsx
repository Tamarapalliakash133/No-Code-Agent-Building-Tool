import React, { createContext, useContext } from 'react';
import { Handle, Position, useReactFlow } from '@xyflow/react';
import { Trash2, CheckCircle2, AlertCircle, Loader2, ArrowRight, Pencil } from 'lucide-react';

export const NodeActionContext = createContext({
  onEditNode: () => {},
});

const COLOR_THEMES = {
  blue:    { bar: 'from-blue-500 to-cyan-400',     border: 'border-blue-500/40',    ring: 'ring-blue-500/40',    handle: '!bg-blue-500',    badge: 'text-blue-600 dark:text-blue-400',       iconBg: 'bg-blue-500/15 border-blue-500/30 text-blue-600 dark:text-blue-400' },
  indigo:  { bar: 'from-indigo-500 to-violet-500', border: 'border-indigo-500/40',  ring: 'ring-indigo-500/40',  handle: '!bg-indigo-500',  badge: 'text-indigo-600 dark:text-indigo-400',   iconBg: 'bg-indigo-500/15 border-indigo-500/30 text-indigo-600 dark:text-indigo-400' },
  purple:  { bar: 'from-purple-500 to-fuchsia-500',border: 'border-purple-500/40',  ring: 'ring-purple-500/40',  handle: '!bg-purple-500',  badge: 'text-purple-600 dark:text-purple-400',   iconBg: 'bg-purple-500/15 border-purple-500/30 text-purple-600 dark:text-purple-400' },
  sky:     { bar: 'from-sky-500 to-cyan-400',      border: 'border-sky-500/40',     ring: 'ring-sky-500/40',     handle: '!bg-sky-500',     badge: 'text-sky-600 dark:text-sky-400',         iconBg: 'bg-sky-500/15 border-sky-500/30 text-sky-600 dark:text-sky-400' },
  pink:    { bar: 'from-pink-500 to-rose-400',     border: 'border-pink-500/40',    ring: 'ring-pink-500/40',    handle: '!bg-pink-500',    badge: 'text-pink-600 dark:text-pink-400',       iconBg: 'bg-pink-500/15 border-pink-500/30 text-pink-600 dark:text-pink-400' },
  amber:   { bar: 'from-amber-500 to-orange-400',  border: 'border-amber-500/40',   ring: 'ring-amber-500/40',   handle: '!bg-amber-500',   badge: 'text-amber-600 dark:text-amber-400',     iconBg: 'bg-amber-500/15 border-amber-500/30 text-amber-600 dark:text-amber-400' },
  cyan:    { bar: 'from-cyan-500 to-teal-400',     border: 'border-cyan-500/40',    ring: 'ring-cyan-500/40',    handle: '!bg-cyan-500',    badge: 'text-cyan-600 dark:text-cyan-400',       iconBg: 'bg-cyan-500/15 border-cyan-500/30 text-cyan-600 dark:text-cyan-400' },
  rose:    { bar: 'from-rose-500 to-pink-500',     border: 'border-rose-500/40',    ring: 'ring-rose-500/40',    handle: '!bg-rose-500',    badge: 'text-rose-600 dark:text-rose-400',       iconBg: 'bg-rose-500/15 border-rose-500/30 text-rose-600 dark:text-rose-400' },
  teal:    { bar: 'from-teal-500 to-emerald-400',  border: 'border-teal-500/40',    ring: 'ring-teal-500/40',    handle: '!bg-teal-500',    badge: 'text-teal-600 dark:text-teal-400',       iconBg: 'bg-teal-500/15 border-teal-500/30 text-teal-600 dark:text-teal-400' },
  orange:  { bar: 'from-orange-500 to-amber-400',  border: 'border-orange-500/40',  ring: 'ring-orange-500/40',  handle: '!bg-orange-500',  badge: 'text-orange-600 dark:text-orange-400',   iconBg: 'bg-orange-500/15 border-orange-500/30 text-orange-600 dark:text-orange-400' },
  emerald: { bar: 'from-emerald-500 to-teal-400',  border: 'border-emerald-500/40', ring: 'ring-emerald-500/40', handle: '!bg-emerald-500', badge: 'text-emerald-600 dark:text-emerald-400', iconBg: 'bg-emerald-500/15 border-emerald-500/30 text-emerald-600 dark:text-emerald-400' },
  violet:  { bar: 'from-violet-500 to-purple-400', border: 'border-violet-500/40',  ring: 'ring-violet-500/40',  handle: '!bg-violet-500',  badge: 'text-violet-600 dark:text-violet-400',   iconBg: 'bg-violet-500/15 border-violet-500/30 text-violet-600 dark:text-violet-400' },
  lime:    { bar: 'from-lime-500 to-green-400',    border: 'border-lime-500/40',    ring: 'ring-lime-500/40',    handle: '!bg-lime-500',    badge: 'text-lime-700 dark:text-lime-400',       iconBg: 'bg-lime-500/15 border-lime-500/30 text-lime-700 dark:text-lime-400' },
  slate:   { bar: 'from-slate-500 to-zinc-400',    border: 'border-slate-500/40',   ring: 'ring-slate-500/40',   handle: '!bg-slate-500',   badge: 'text-slate-600 dark:text-slate-400',     iconBg: 'bg-slate-500/15 border-slate-500/30 text-slate-600 dark:text-slate-400' },
};

export default function BaseNodeShell({
  id,
  selected,
  status = 'idle',
  color = 'indigo',
  icon: Icon,
  category,
  title,
  badgeText,
  hasInput = true,
  hasOutput = true,
  inputLabel = 'Input',
  outputLabel = 'Output',
  extraInputs = [],
  children
}) {
  const { deleteElements } = useReactFlow();
  const { onEditNode } = useContext(NodeActionContext);
  const theme = COLOR_THEMES[color] || COLOR_THEMES.indigo;

  const stop = (e) => {
    e.stopPropagation();
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    deleteElements({ nodes: [{ id }] });
  };

  const handleEdit = (e) => {
    e.stopPropagation();
    onEditNode(id);
  };

  let containerBorder = '';
  if (status === 'running') {
    containerBorder = `${theme.border} ring-2 ${theme.ring} shadow-lg`;
  } else if (status === 'completed') {
    containerBorder = '!border-emerald-500/80 shadow-emerald-500/15';
  } else if (status === 'error') {
    containerBorder = '!border-rose-500 ring-2 ring-rose-500/30';
  } else if (selected) {
    containerBorder = '!border-blue-500 ring-2 ring-blue-500/30';
  }

  return (
    <div
      style={{
        background: 'var(--node-bg)',
        borderColor: 'var(--node-border)',
        color: 'var(--node-text)',
      }}
      className={`group relative w-[276px] rounded-lg border shadow-sm hover:shadow-md transition-all duration-150 overflow-visible ${containerBorder}`}
    >
      {/* Subtle Top Colored Accent Bar */}
      <div className={`h-[3px] w-full rounded-t-lg bg-gradient-to-r ${theme.bar}`} />

      {/* Primary Input Handle */}
      {hasInput && (
        <Handle
          type="target"
          position={Position.Left}
          id="input"
          style={extraInputs.length > 0 ? { top: '34%' } : undefined}
          className={`!w-3.5 !h-3.5 ${theme.handle} !border-2 !border-white dark:!border-slate-950 !-left-[7px] transition-transform hover:scale-125`}
        />
      )}

      {/* Optional Dedicated Multi-Port Input Handles (Prompt, Model, Memory, Tools) */}
      {extraInputs.map((port, idx) => {
        const topPct = 48 + idx * 14;
        return (
          <div key={port.id}>
            <Handle
              type="target"
              position={Position.Left}
              id={port.id}
              style={{ top: `${topPct}%` }}
              className={`!w-3 !h-3 ${port.handleClass || '!bg-slate-400'} !border-2 !border-white dark:!border-slate-950 !-left-[6px] transition-transform hover:scale-125`}
            />
          </div>
        );
      })}

      <div className="p-3.5">
        {/* Header */}
        <div
          style={{ borderColor: 'var(--node-header-border)' }}
          className="flex items-start justify-between gap-2 pb-2.5 border-b"
        >
          <div className="flex items-center space-x-2.5 min-w-0">
            <div className={`p-2 rounded-lg border shrink-0 ${theme.iconBg}`}>
              {Icon && <Icon size={16} />}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className={`text-[10px] font-bold uppercase tracking-wider ${theme.badge}`}>
                  {category}
                </span>
                {badgeText && (
                  <span
                    style={{ background: 'var(--node-badge-bg)', color: 'var(--node-badge-text)' }}
                    className="text-[9px] px-1.5 py-0.5 rounded font-mono truncate max-w-[95px]"
                  >
                    {badgeText}
                  </span>
                )}
              </div>
              <h4
                style={{ color: 'var(--node-text)' }}
                className="text-[13px] font-bold truncate leading-tight mt-0.5"
              >
                {title}
              </h4>
            </div>
          </div>

          {/* Right Status + Always-Clickable Edit & Delete Actions */}
          <div className="flex items-center gap-0.5 shrink-0 nodrag nopan">
            {status === 'running' && (
              <span className={`flex items-center text-[10px] font-semibold mr-1 ${theme.badge}`}>
                <Loader2 size={13} className="animate-spin" />
              </span>
            )}
            {status === 'completed' && (
              <CheckCircle2 size={14} className="text-emerald-500 mr-1" />
            )}
            {status === 'error' && (
              <AlertCircle size={14} className="text-rose-500 mr-1" />
            )}
            <button
              type="button"
              onMouseDown={stop}
              onPointerDown={stop}
              onClick={handleEdit}
              title="Configure node"
              className={`nodrag nopan p-1 rounded-md text-slate-400 hover:text-indigo-500 hover:bg-indigo-500/15 transition ${
                selected ? 'opacity-100' : 'opacity-65 group-hover:opacity-100'
              }`}
            >
              <Pencil size={13} />
            </button>
            <button
              type="button"
              onMouseDown={stop}
              onPointerDown={stop}
              onClick={handleDelete}
              title="Delete node"
              className={`nodrag nopan p-1 rounded-md text-slate-400 hover:text-rose-500 hover:bg-rose-500/15 transition ${
                selected ? 'opacity-100' : 'opacity-65 group-hover:opacity-100'
              }`}
            >
              <Trash2 size={13} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="mt-2.5">{children}</div>

        {/* Multi-Port Legend when extraInputs exist */}
        {extraInputs.length > 0 && (
          <div
            style={{ borderColor: 'var(--node-header-border)' }}
            className="mt-2.5 pt-2 border-t flex flex-wrap gap-1.5"
          >
            {extraInputs.map((port) => (
              <span
                key={port.id}
                style={{ background: 'var(--node-elevated)', borderColor: 'var(--node-border)', color: 'var(--node-muted)' }}
                className="inline-flex items-center gap-1 text-[9px] font-semibold px-1.5 py-0.5 rounded border"
              >
                <span className={`w-1.5 h-1.5 rounded-full ${port.dotClass || 'bg-slate-400'}`} />
                {port.label}
              </span>
            ))}
          </div>
        )}

        {/* Clear I/O Port Footer */}
        <div
          style={{ borderColor: 'var(--node-header-border)', color: 'var(--node-muted)' }}
          className="mt-2.5 pt-2 border-t flex items-center justify-between text-[9px] font-semibold tracking-wide"
        >
          <span className="flex items-center gap-1 truncate max-w-[130px]">
            {hasInput ? (
              <>
                <span className={`w-1.5 h-1.5 rounded-full ${theme.handle.replace('!bg-', 'bg-')}`} />
                <span>IN: {inputLabel}</span>
              </>
            ) : (
              <span className="opacity-50">START NODE</span>
            )}
          </span>

          <span className="flex items-center gap-1 truncate max-w-[130px]">
            {hasOutput ? (
              <>
                <span>OUT: {outputLabel}</span>
                <ArrowRight size={9} />
              </>
            ) : (
              <span className="opacity-50">END NODE</span>
            )}
          </span>
        </div>
      </div>

      {/* Output Handle */}
      {hasOutput && (
        <Handle
          type="source"
          position={Position.Right}
          id="output"
          className={`!w-3.5 !h-3.5 ${theme.handle} !border-2 !border-white dark:!border-slate-950 !-right-[7px] transition-transform hover:scale-125`}
        />
      )}
    </div>
  );
}
