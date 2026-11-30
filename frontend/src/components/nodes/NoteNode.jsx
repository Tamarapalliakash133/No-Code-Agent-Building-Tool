import React from 'react';
import BaseNodeShell from './BaseNodeShell';
import { StickyNote } from 'lucide-react';

export default function NoteNode({ id, selected, data }) {
  return (
    <BaseNodeShell
      id={id}
      selected={selected}
      status={data.status}
      color="lime"
      icon={StickyNote}
      category="Annotation"
      title="Note"
      hasInput={false}
      hasOutput={false}
    >
      <div
        style={{
          background: 'var(--node-elevated)',
          borderColor: 'var(--node-border)',
          color: 'var(--node-text)'
        }}
        className="rounded-md border px-2.5 py-2 min-h-[48px] text-[11px] leading-relaxed whitespace-pre-wrap"
      >
        {data.text || 'Add a note or comment…'}
      </div>
    </BaseNodeShell>
  );
}
