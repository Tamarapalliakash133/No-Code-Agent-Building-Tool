import React from 'react';
import { Braces } from 'lucide-react';
import BaseNodeShell from './BaseNodeShell';

export default function VariableNode({ id, data, selected }) {
  return (
    <BaseNodeShell
      id={id}
      selected={selected}
      status={data.status}
      color="lime"
      icon={Braces}
      category="Input Variable"
      title={data.var_name || data.name || 'user_query'}
      badgeText={data.var_type || 'string'}
      hasInput={false}
      hasOutput={true}
      outputLabel="Var Value"
    >
      <div
        style={{ background: 'var(--node-elevated)', borderColor: 'var(--node-border)' }}
        className="px-2.5 py-1.5 rounded-lg border text-[11px] font-mono truncate"
      >
        <span style={{ color: 'var(--node-muted)' }}>
          {data.default_value ? `= "${data.default_value}"` : '(runtime value)'}
        </span>
      </div>
    </BaseNodeShell>
  );
}
