import React, { memo } from 'react';
import { GitMerge } from 'lucide-react';
import BaseNodeShell from './BaseNodeShell';

function AggregatorNode({ data, id, selected }) {
  const label = data?.name || data?.label || 'Map-Reduce Aggregator';
  const mode = data?.mode || 'Consensus Merge';

  return (
    <BaseNodeShell
      id={id}
      selected={selected}
      status={data?.status}
      color="teal"
      icon={GitMerge}
      category="Aggregator"
      title={label}
      inputLabel="Multi-Inputs"
      outputLabel="Merged Result"
    >
      <div
        style={{ background: 'var(--node-elevated)', borderColor: 'var(--node-border)' }}
        className="flex items-center justify-between text-[11px] px-2.5 py-1.5 rounded-lg border"
      >
        <span style={{ color: 'var(--node-muted)' }}>Strategy</span>
        <span className="font-mono font-semibold text-teal-600 dark:text-teal-400 truncate max-w-[165px]">
          {mode}
        </span>
      </div>
    </BaseNodeShell>
  );
}

export default memo(AggregatorNode);
