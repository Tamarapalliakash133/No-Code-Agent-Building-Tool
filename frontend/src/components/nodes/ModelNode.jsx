import React, { memo } from 'react';
import { Cpu } from 'lucide-react';
import BaseNodeShell from './BaseNodeShell';

function ModelNode({ data, id, selected }) {
  const provider = data?.provider || 'Google';
  const modelId = data?.model || 'gemini-2.5-flash';
  const temperature = data?.temperature ?? 0.7;
  const maxTokens = data?.max_tokens || 4096;

  return (
    <BaseNodeShell
      id={id}
      selected={selected}
      status={data?.status}
      color="sky"
      icon={Cpu}
      category={`Model • ${provider}`}
      title={modelId}
      inputLabel="Config In"
      outputLabel="Model Spec"
    >
      <div
        style={{ background: 'var(--node-elevated)', borderColor: 'var(--node-border)', color: 'var(--node-muted)' }}
        className="flex items-center justify-between text-[11px] px-2.5 py-1.5 rounded-lg border font-mono"
      >
        <span>Temp: <strong className="text-sky-600 dark:text-sky-400">{temperature}</strong></span>
        <span>Max: <strong className="text-sky-600 dark:text-sky-400">{maxTokens}</strong> tok</span>
      </div>
    </BaseNodeShell>
  );
}

export default memo(ModelNode);
