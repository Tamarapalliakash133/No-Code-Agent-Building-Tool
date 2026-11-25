import React from 'react';
import { Link2 } from 'lucide-react';
import BaseNodeShell from './BaseNodeShell';

export default function ChainNode({ id, data, selected }) {
  return (
    <BaseNodeShell
      id={id}
      selected={selected}
      status={data.status}
      color="slate"
      icon={Link2}
      category="Chain / Pipe"
      title={data.label || 'Chain Connector'}
      badgeText={data.transform || 'pass-through'}
      hasInput={true}
      hasOutput={true}
      inputLabel="Data In"
      outputLabel="Piped Out"
    >
      <div
        style={{ background: 'var(--node-elevated)', borderColor: 'var(--node-border)' }}
        className="flex items-center justify-between px-2.5 py-1.5 rounded-lg border text-[11px]"
      >
        <span style={{ color: 'var(--node-muted)' }}>Transform</span>
        <span className="font-mono font-semibold text-slate-600 dark:text-slate-300">
          {data.transform || 'pass-through'}
        </span>
      </div>
    </BaseNodeShell>
  );
}
