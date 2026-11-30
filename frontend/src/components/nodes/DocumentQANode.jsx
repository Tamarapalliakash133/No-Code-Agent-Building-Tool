import React from 'react';
import BaseNodeShell from './BaseNodeShell';
import { FileText, Upload } from 'lucide-react';

export default function DocumentQANode({ id, selected, data }) {
  return (
    <BaseNodeShell
      id={id}
      selected={selected}
      status={data.status}
      color="teal"
      icon={FileText}
      category="Document"
      title={data.name || 'Document Q&A'}
      inputLabel="Question"
      outputLabel="Answer"
    >
      <div className="space-y-1.5">
        <div
          style={{ background: 'var(--node-elevated)', borderColor: 'var(--node-border)' }}
          className="rounded-md border px-2.5 py-1.5 space-y-1"
        >
          <div className="flex items-center gap-1.5">
            <Upload size={11} className="text-teal-500 shrink-0" />
            <span style={{ color: 'var(--node-text)' }} className="text-[10px] truncate font-mono">
              {data.filename || 'No document uploaded'}
            </span>
          </div>
          <div className="flex items-center justify-between text-[10px]">
            <span style={{ color: 'var(--node-muted)' }} className="font-semibold">FORMAT</span>
            <span style={{ color: 'var(--node-text)' }} className="font-mono uppercase">
              {data.format || 'PDF / TXT / DOCX'}
            </span>
          </div>
          <div className="flex items-center justify-between text-[10px]">
            <span style={{ color: 'var(--node-muted)' }} className="font-semibold">MODE</span>
            <span className="text-teal-500 font-semibold text-[9px] uppercase tracking-wide">
              {data.mode || 'Embedding Search'}
            </span>
          </div>
        </div>
      </div>
    </BaseNodeShell>
  );
}
