import React, { memo } from 'react';
import { ShieldAlert } from 'lucide-react';
import BaseNodeShell from './BaseNodeShell';

function GuardrailNode({ data, id, selected }) {
  const label = data?.name || data?.label || 'Safety & Policy Guardrail';
  const policy = data?.policy || 'PII Redaction + Injection Shield';
  const customRules = data?.custom_rules || '';
  const rulesList = customRules
    .split('\n')
    .map((r) => r.trim())
    .filter(Boolean);

  return (
    <BaseNodeShell
      id={id}
      selected={selected}
      status={data?.status}
      color="rose"
      icon={ShieldAlert}
      category="Guardrail"
      title={label}
      badgeText={rulesList.length > 0 ? `${rulesList.length} rules` : undefined}
      inputLabel="Raw Text"
      outputLabel="Safe Text"
    >
      <div className="space-y-1.5 text-[11px]">
        <div
          style={{ background: 'var(--node-elevated)', borderColor: 'var(--node-border)' }}
          className="flex items-center justify-between px-2.5 py-1.5 rounded-lg border"
        >
          <span style={{ color: 'var(--node-muted)' }}>Policy</span>
          <span className="font-mono font-semibold text-rose-600 dark:text-rose-400 truncate max-w-[175px]">
            {policy}
          </span>
        </div>

        {rulesList.length > 0 && (
          <div
            style={{ background: 'var(--node-elevated)', borderColor: 'var(--node-border)', color: 'var(--node-muted)' }}
            className="px-2.5 py-1.5 rounded-lg border text-[10px] leading-snug line-clamp-2 font-mono"
          >
            {rulesList.join(' • ')}
          </div>
        )}
      </div>
    </BaseNodeShell>
  );
}

export default memo(GuardrailNode);
