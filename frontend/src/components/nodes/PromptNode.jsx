import React from 'react';
import { PenLine } from 'lucide-react';
import BaseNodeShell from './BaseNodeShell';

export default function PromptNode({ id, data, selected }) {
  const template = data.template || 'You are a helpful AI assistant. Analyze the input carefully.';
  return (
    <BaseNodeShell
      id={id}
      selected={selected}
      status={data.status}
      color="violet"
      icon={PenLine}
      category="Prompt Template"
      title={data.name || 'System Prompt'}
      badgeText={data.role_tag || 'instructions'}
      hasInput={true}
      hasOutput={true}
      inputLabel="Variables / Topic"
      outputLabel="System Prompt"
    >
      <div
        style={{ background: 'var(--node-elevated)', borderColor: 'var(--node-border)' }}
        className="px-2.5 py-2 rounded-lg border text-[11px] leading-relaxed line-clamp-3"
      >
        <span style={{ color: 'var(--node-muted)' }}>{template}</span>
      </div>
    </BaseNodeShell>
  );
}
