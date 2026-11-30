import React from 'react';
import BaseNodeShell from './BaseNodeShell';
import { Timer } from 'lucide-react';

export default function DelayNode({ id, selected, data }) {
  const display =
    data.unit === 'seconds'
      ? `${data.delay || 2}s`
      : data.unit === 'minutes'
      ? `${data.delay || 1}m`
      : `${data.delay || 1} ${data.unit || 'seconds'}`;

  return (
    <BaseNodeShell
      id={id}
      selected={selected}
      status={data.status}
      color="orange"
      icon={Timer}
      category="Flow Control"
      title={data.name || 'Delay / Wait'}
      inputLabel="Signal In"
      outputLabel="Signal Out"
    >
      <div className="flex items-center justify-center py-2">
        <div
          style={{ borderColor: 'var(--node-border)' }}
          className="rounded-full border-2 border-dashed w-16 h-16 flex flex-col items-center justify-center"
        >
          <span className="text-orange-400 text-xl font-black leading-none">{display}</span>
          <span style={{ color: 'var(--node-muted)' }} className="text-[9px] mt-0.5 uppercase tracking-wide">wait</span>
        </div>
      </div>
    </BaseNodeShell>
  );
}
