import React, { memo } from 'react';
import { ShieldCheck, Network } from 'lucide-react';
import BaseNodeShell from './BaseNodeShell';

function SupervisorNode({ data, id, selected }) {
  const name = data?.name || 'Workflow Supervisor';
  const strategy = data?.strategy || 'Hierarchical Delegation';

  return (
    <BaseNodeShell
      id={id}
      selected={selected}
      status={data?.status}
      color="purple"
      icon={ShieldCheck}
      category="Orchestrator"
      title={name}
      inputLabel="Goal / State"
      outputLabel="Delegated Plan"
    >
      <div className="space-y-2 text-[11px]">
        <div
          style={{ background: 'var(--node-elevated)', borderColor: 'var(--node-border)' }}
          className="flex items-center space-x-1.5 text-purple-600 dark:text-purple-400 px-2.5 py-1.5 rounded-lg border"
        >
          <Network size={12} className="shrink-0" />
          <span className="font-semibold truncate">{strategy}</span>
        </div>
        <p
          style={{ background: 'var(--node-elevated)', borderColor: 'var(--node-border)', color: 'var(--node-muted)' }}
          className="px-2.5 py-1.5 rounded-lg border italic line-clamp-2 leading-snug"
        >
          "{data?.system_prompt || 'Coordinates worker agents and routes sub-tasks.'}"
        </p>
      </div>
    </BaseNodeShell>
  );
}

export default memo(SupervisorNode);
