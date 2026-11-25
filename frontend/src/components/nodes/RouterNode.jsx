import React, { memo } from 'react';
import { GitFork } from 'lucide-react';
import BaseNodeShell from './BaseNodeShell';

function RouterNode({ data, id, selected }) {
  const condition = data?.condition || 'Quality >= 80%';

  return (
    <BaseNodeShell
      id={id}
      selected={selected}
      status={data?.status}
      color="cyan"
      icon={GitFork}
      category="Router / Gate"
      title={data?.label || 'Condition Branch'}
      inputLabel="Candidate"
      outputLabel="Verified Flow"
    >
      <div
        style={{ background: 'var(--node-elevated)', borderColor: 'var(--node-border)' }}
        className="flex items-center justify-between text-[11px] px-2.5 py-1.5 rounded-lg border"
      >
        <span style={{ color: 'var(--node-muted)' }}>Rule</span>
        <span className="font-mono font-semibold text-cyan-600 dark:text-cyan-400 truncate max-w-[170px]">
          {condition}
        </span>
      </div>
    </BaseNodeShell>
  );
}

export default memo(RouterNode);
