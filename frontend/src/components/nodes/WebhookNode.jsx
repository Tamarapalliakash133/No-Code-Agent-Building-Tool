import React from 'react';
import BaseNodeShell from './BaseNodeShell';
import { Globe, Zap } from 'lucide-react';

export default function WebhookNode({ id, selected, data }) {
  const shortUrl = data.path ? `POST /webhook/${data.path}` : 'POST /webhook/{id}';
  return (
    <BaseNodeShell
      id={id}
      selected={selected}
      status={data.status}
      color="emerald"
      icon={Globe}
      category="Trigger"
      title={data.name || 'Webhook Trigger'}
      hasInput={false}
      hasOutput={true}
      outputLabel="Payload"
    >
      <div className="space-y-1.5">
        <div
          style={{ background: 'var(--node-elevated)', borderColor: 'var(--node-border)' }}
          className="rounded-md border px-2.5 py-2 space-y-1.5"
        >
          <div className="flex items-center gap-1.5">
            <Zap size={11} className="text-emerald-500 shrink-0" />
            <span
              style={{ color: 'var(--node-muted)' }}
              className="font-mono text-[10px] truncate"
            >
              {shortUrl}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span
              style={{ background: 'var(--node-badge-bg)', color: 'var(--node-muted)' }}
              className="text-[9px] px-1.5 py-0.5 rounded font-mono"
            >
              {data.method || 'POST'}
            </span>
            <span
              style={{ background: 'var(--node-badge-bg)', color: 'var(--node-muted)' }}
              className="text-[9px] px-1.5 py-0.5 rounded font-mono"
            >
              {data.auth || 'Bearer Token'}
            </span>
          </div>
        </div>
      </div>
    </BaseNodeShell>
  );
}
