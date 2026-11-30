import React from 'react';
import { Handle, Position } from '@xyflow/react';
import BaseNodeShell from './BaseNodeShell';
import { GitBranch } from 'lucide-react';

export default function ConditionNode({ id, selected, data }) {
  return (
    <div className="relative">
      <BaseNodeShell
        id={id}
        selected={selected}
        status={data.status}
        color="yellow"
        icon={GitBranch}
        category="Logic"
        title={data.name || 'If / Else Branch'}
        hasInput={true}
        hasOutput={false}
        inputLabel="Condition Input"
      >
        <div className="space-y-1.5">
          <div
            style={{ background: 'var(--node-elevated)', borderColor: 'var(--node-border)', color: 'var(--node-muted)' }}
            className="rounded-md border px-2.5 py-1.5 text-[11px]"
          >
            <span className="font-semibold" style={{ color: 'var(--node-text)' }}>IF: </span>
            <span className="font-mono">{data.condition || 'value == true'}</span>
          </div>
          {/* True / False Output Labels */}
          <div className="flex justify-between text-[9px] font-bold uppercase tracking-wider mt-1 px-0.5">
            <span className="text-emerald-500">▶ TRUE</span>
            <span className="text-rose-500">▶ FALSE</span>
          </div>
        </div>
      </BaseNodeShell>

      {/* TRUE Handle — top right */}
      <Handle
        type="source"
        position={Position.Right}
        id="true"
        style={{ top: '38%', right: -7 }}
        className="!w-3.5 !h-3.5 !bg-emerald-500 !border-2 !border-white dark:!border-slate-950 hover:scale-125 transition-transform"
      />
      {/* FALSE Handle — bottom right */}
      <Handle
        type="source"
        position={Position.Right}
        id="false"
        style={{ top: '62%', right: -7 }}
        className="!w-3.5 !h-3.5 !bg-rose-500 !border-2 !border-white dark:!border-slate-950 hover:scale-125 transition-transform"
      />
    </div>
  );
}
