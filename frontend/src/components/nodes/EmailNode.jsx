import React from 'react';
import BaseNodeShell from './BaseNodeShell';
import { Mail } from 'lucide-react';

export default function EmailNode({ id, selected, data }) {
  return (
    <BaseNodeShell
      id={id}
      selected={selected}
      status={data.status}
      color="sky"
      icon={Mail}
      category="Communication"
      title={data.name || 'Send Email'}
      inputLabel="Body Content"
      outputLabel="Send Status"
    >
      <div className="space-y-1.5">
        <div
          style={{ background: 'var(--node-elevated)', borderColor: 'var(--node-border)' }}
          className="rounded-md border px-2.5 py-1.5 space-y-1"
        >
          <div className="flex items-center justify-between text-[10px]">
            <span style={{ color: 'var(--node-muted)' }} className="font-semibold w-9 shrink-0">TO</span>
            <span style={{ color: 'var(--node-text)' }} className="font-mono truncate max-w-[130px]">
              {data.to || 'recipient@example.com'}
            </span>
          </div>
          <div className="flex items-center justify-between text-[10px]">
            <span style={{ color: 'var(--node-muted)' }} className="font-semibold w-9 shrink-0">SUBJ</span>
            <span style={{ color: 'var(--node-text)' }} className="truncate max-w-[130px]">
              {data.subject || 'AI Agent Report'}
            </span>
          </div>
          <div className="flex items-center justify-between text-[10px]">
            <span style={{ color: 'var(--node-muted)' }} className="font-semibold w-9 shrink-0">VIA</span>
            <span
              className="text-sky-500 font-semibold text-[9px] uppercase tracking-wide"
            >
              {data.provider || 'SMTP'}
            </span>
          </div>
        </div>
      </div>
    </BaseNodeShell>
  );
}
