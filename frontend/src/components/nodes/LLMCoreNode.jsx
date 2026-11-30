import React from 'react';
import { Brain } from 'lucide-react';
import BaseNodeShell from './BaseNodeShell';

export default function LLMCoreNode({ id, data, selected }) {
  return (
    <BaseNodeShell
      id={id}
      selected={selected}
      status={data.status}
      color="sky"
      icon={Brain}
      category="LLM Core"
      title={data.name || 'LLM Reasoning Engine'}
      badgeText={data.purpose || 'chat'}
      hasInput={true}
      hasOutput={true}
      inputLabel="Prompt + Data"
      outputLabel="LLM Response"
      extraInputs={[
        { id: 'model', label: 'Model', handleClass: '!bg-sky-500', dotClass: 'bg-sky-500' },
        { id: 'memory', label: 'Memory', handleClass: '!bg-pink-500', dotClass: 'bg-pink-500' },
        { id: 'tools', label: 'Tools', handleClass: '!bg-amber-500', dotClass: 'bg-amber-500' },
      ]}
    >
      <div className="space-y-1.5 text-[11px]">
        <div
          style={{ background: 'var(--node-elevated)', borderColor: 'var(--node-border)' }}
          className="flex items-center justify-between px-2 py-1.5 rounded-lg border"
        >
          <span style={{ color: 'var(--node-muted)' }}>Model</span>
          <span className="font-mono font-semibold text-sky-500 dark:text-sky-400 truncate max-w-[140px]">
            {data.model || 'gemini-2.5-flash'}
          </span>
        </div>
        <div className="flex items-center justify-between text-[10px] px-1">
          <span style={{ color: 'var(--node-muted)' }}>Temp: {data.temperature ?? 0.7}</span>
          <span style={{ color: 'var(--node-muted)' }}>Max: {data.max_tokens || 4096}</span>
        </div>
      </div>
    </BaseNodeShell>
  );
}
