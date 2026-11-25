import React, { memo } from 'react';
import { Database, Brain, Layers, HardDrive } from 'lucide-react';
import BaseNodeShell from './BaseNodeShell';

const MEMORY_META = {
  buffer:     { title: 'Buffer Window',     icon: Layers },
  summary:    { title: 'Summary Memory',    icon: Brain },
  vector:     { title: 'Vector RAG Store',  icon: Database },
  blackboard: { title: 'Shared Blackboard', icon: HardDrive },
  entity:     { title: 'Entity Memory',     icon: Brain },
  episodic:   { title: 'Episodic Memory',   icon: Layers },
};

function MemoryNode({ data, id, selected }) {
  const memoryType = data?.memory_type || 'buffer';
  const backend = data?.backend || 'in_memory';
  const label = data?.name || data?.label || 'Agent Memory';
  const meta = MEMORY_META[memoryType] || MEMORY_META.buffer;

  return (
    <BaseNodeShell
      id={id}
      selected={selected}
      status={data?.status}
      color="pink"
      icon={meta.icon}
      category="Memory Store"
      title={label}
      badgeText={memoryType}
      inputLabel="Store Context"
      outputLabel="Recalled Mem"
    >
      <div className="space-y-1.5 text-[11px]">
        <div
          style={{ background: 'var(--node-elevated)', borderColor: 'var(--node-border)' }}
          className="flex items-center justify-between px-2.5 py-1.5 rounded-lg border"
        >
          <span style={{ color: 'var(--node-muted)' }}>Type</span>
          <span className="font-semibold text-pink-600 dark:text-pink-400">{meta.title}</span>
        </div>
        <div className="flex items-center justify-between px-1 text-[10px] font-mono" style={{ color: 'var(--node-muted)' }}>
          <span>Backend: {backend}</span>
          <span>Window: k={data?.window_size || 10}</span>
        </div>
      </div>
    </BaseNodeShell>
  );
}

export default memo(MemoryNode);
