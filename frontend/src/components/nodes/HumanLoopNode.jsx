import React, { memo } from 'react';
import { UserCheck } from 'lucide-react';
import BaseNodeShell from './BaseNodeShell';

function HumanLoopNode({ data, id, selected }) {
  const label = data?.name || data?.label || 'Human Approval Gate';

  return (
    <BaseNodeShell
      id={id}
      selected={selected}
      status={data?.status}
      color="orange"
      icon={UserCheck}
      category="Human-in-the-Loop"
      title={label}
      inputLabel="Draft Output"
      outputLabel="Approved Data"
    >
      <div
        style={{ background: 'var(--node-elevated)', borderColor: 'var(--node-border)', color: 'var(--node-muted)' }}
        className="text-[11px] px-2.5 py-2 rounded-lg border leading-snug"
      >
        {data?.instructions || 'Pauses for human review and passes approved state downstream.'}
      </div>
    </BaseNodeShell>
  );
}

export default memo(HumanLoopNode);
