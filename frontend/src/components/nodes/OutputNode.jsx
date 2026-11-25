import React, { memo } from 'react';
import { CheckCheck } from 'lucide-react';
import BaseNodeShell from './BaseNodeShell';

function OutputNode({ data, id, selected }) {
  return (
    <BaseNodeShell
      id={id}
      selected={selected}
      status={data?.status}
      color="emerald"
      icon={CheckCheck}
      category="Final Output"
      title={data?.label || 'Final Deliverable'}
      hasInput={true}
      hasOutput={false}
      inputLabel="Final Result"
    >
      <div
        style={{ background: 'var(--node-elevated)', borderColor: 'var(--node-border)', color: 'var(--node-muted)' }}
        className="text-[11px] rounded-lg p-2.5 border leading-snug"
      >
        Collects upstream outputs and displays the final answer in the Execution Console.
      </div>
    </BaseNodeShell>
  );
}

export default memo(OutputNode);
