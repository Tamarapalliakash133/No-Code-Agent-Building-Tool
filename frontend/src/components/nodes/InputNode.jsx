import React, { memo } from 'react';
import { MessageSquareText } from 'lucide-react';
import BaseNodeShell from './BaseNodeShell';

function InputNode({ data, id, selected }) {
  return (
    <BaseNodeShell
      id={id}
      selected={selected}
      status={data?.status}
      color="blue"
      icon={MessageSquareText}
      category="Trigger"
      title={data?.label || 'User Task Prompt'}
      hasInput={false}
      hasOutput={true}
      outputLabel="User Prompt"
    >
      <div
        style={{ background: 'var(--node-elevated)', borderColor: 'var(--node-border)' }}
        className="text-[11px] rounded-lg p-2.5 border"
      >
        <span style={{ color: 'var(--node-muted)' }} className="text-[9px] uppercase tracking-wider font-bold block mb-1">
          Starting Objective
        </span>
        <p style={{ color: 'var(--node-text)' }} className="line-clamp-2 leading-snug">
          {data?.default_prompt || data?.placeholder || 'Receives the prompt from Execution Console and starts the flow.'}
        </p>
      </div>
    </BaseNodeShell>
  );
}

export default memo(InputNode);
