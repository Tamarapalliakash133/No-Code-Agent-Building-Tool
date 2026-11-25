import React from 'react';
import { FileCode } from 'lucide-react';
import BaseNodeShell from './BaseNodeShell';

export default function FormatterNode({ id, data, selected }) {
  return (
    <BaseNodeShell
      id={id}
      selected={selected}
      status={data.status}
      color="indigo"
      icon={FileCode}
      category="Output Formatter"
      title={data.label || data.name || 'Output Formatter'}
      badgeText={(data.format || 'markdown').toUpperCase()}
      hasInput={true}
      hasOutput={true}
      inputLabel="Raw Output"
      outputLabel="Formatted"
    >
      <div
        style={{ background: 'var(--node-elevated)', borderColor: 'var(--node-border)' }}
        className="flex items-center justify-between px-2.5 py-1.5 rounded-lg border text-[11px]"
      >
        <span style={{ color: 'var(--node-muted)' }}>Target Format</span>
        <span className="font-mono font-semibold text-indigo-500 dark:text-indigo-400">
          {(data.format || 'markdown').toUpperCase()}
        </span>
      </div>
    </BaseNodeShell>
  );
}
