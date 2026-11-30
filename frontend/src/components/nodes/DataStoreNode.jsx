import React from 'react';
import BaseNodeShell from './BaseNodeShell';
import { Database } from 'lucide-react';

export default function DataStoreNode({ id, selected, data }) {
  return (
    <BaseNodeShell
      id={id}
      selected={selected}
      status={data.status}
      color="violet"
      icon={Database}
      category="Data"
      title={data.name || 'Key-Value Data Store'}
      inputLabel="Write / Read Key"
      outputLabel="Stored Value"
    >
      <div className="space-y-1.5">
        <div
          style={{ background: 'var(--node-elevated)', borderColor: 'var(--node-border)' }}
          className="rounded-md border px-2.5 py-1.5 space-y-1"
        >
          <div className="flex items-center justify-between text-[10px]">
            <span style={{ color: 'var(--node-muted)' }} className="font-semibold">MODE</span>
            <span
              className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${
                data.mode === 'read'
                  ? 'bg-sky-500/20 text-sky-500'
                  : 'bg-violet-500/20 text-violet-500'
              }`}
            >
              {data.mode || 'write'}
            </span>
          </div>
          <div className="flex items-center justify-between text-[10px]">
            <span style={{ color: 'var(--node-muted)' }} className="font-semibold">KEY</span>
            <span style={{ color: 'var(--node-text)' }} className="font-mono text-[10px] truncate max-w-[110px]">
              {data.key || 'my_variable'}
            </span>
          </div>
        </div>
      </div>
    </BaseNodeShell>
  );
}
