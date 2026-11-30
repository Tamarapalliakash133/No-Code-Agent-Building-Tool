import React from 'react';
import BaseNodeShell from './BaseNodeShell';
import { BookOpen } from 'lucide-react';

export default function KnowledgeBaseNode({ id, selected, data }) {
  const docCount = data.doc_count || 0;
  return (
    <BaseNodeShell
      id={id}
      selected={selected}
      status={data.status}
      color="amber"
      icon={BookOpen}
      category="Knowledge"
      title={data.name || 'Knowledge Base (RAG)'}
      inputLabel="Query"
      outputLabel="Retrieved Context"
      extraInputs={[
        { id: 'documents', label: 'Documents', dotClass: 'bg-amber-500' },
      ]}
    >
      <div className="space-y-1.5">
        <div
          style={{ background: 'var(--node-elevated)', borderColor: 'var(--node-border)' }}
          className="rounded-md border px-2.5 py-1.5 space-y-1"
        >
          <div className="flex items-center justify-between text-[10px]">
            <span style={{ color: 'var(--node-muted)' }} className="font-semibold">BACKEND</span>
            <span style={{ color: 'var(--node-text)' }} className="font-mono">{data.backend || 'Chroma DB'}</span>
          </div>
          <div className="flex items-center justify-between text-[10px]">
            <span style={{ color: 'var(--node-muted)' }} className="font-semibold">DOCS</span>
            <span className="text-amber-500 font-bold">{docCount} indexed</span>
          </div>
          <div className="flex items-center justify-between text-[10px]">
            <span style={{ color: 'var(--node-muted)' }} className="font-semibold">TOP-K</span>
            <span style={{ color: 'var(--node-text)' }} className="font-mono">{data.top_k || 5}</span>
          </div>
        </div>
      </div>
    </BaseNodeShell>
  );
}
