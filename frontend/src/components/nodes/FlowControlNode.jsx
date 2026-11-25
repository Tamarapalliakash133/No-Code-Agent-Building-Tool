import React, { memo } from 'react';
import { Workflow, Split, Timer, Repeat, ShieldCheck, Layers } from 'lucide-react';
import BaseNodeShell from './BaseNodeShell';

const MODE_ICONS = {
  parallel: Split,
  delay: Timer,
  loop: Repeat,
  fallback: ShieldCheck,
  stage: Layers,
};

function FlowControlNode({ data, id, selected }) {
  const mode = data?.mode || 'parallel';
  const Icon = MODE_ICONS[mode] || Workflow;
  const label = data?.label || data?.name || 'Flow Execution Step';

  return (
    <BaseNodeShell
      id={id}
      selected={selected}
      status={data?.status}
      color="cyan"
      icon={Icon}
      category="Flow Execution"
      title={label}
      badgeText={mode}
      inputLabel="Upstream Flow"
      outputLabel="Controlled Flow"
    >
      <div
        style={{ background: 'var(--node-elevated)', borderColor: 'var(--node-border)', color: 'var(--node-muted)' }}
        className="flex items-center justify-between text-[11px] px-2.5 py-1.5 rounded-lg border"
      >
        <span>Rule / Param</span>
        <span className="font-mono font-semibold text-cyan-600 dark:text-cyan-400 truncate max-w-[155px]">
          {data?.param || (mode === 'delay' ? `${data?.delay_sec || 1}s wait` : mode)}
        </span>
      </div>
    </BaseNodeShell>
  );
}

export default memo(FlowControlNode);
