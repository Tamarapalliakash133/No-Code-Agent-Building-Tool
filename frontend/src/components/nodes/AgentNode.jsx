import React, { memo } from 'react';
import { Bot, Wrench } from 'lucide-react';
import BaseNodeShell from './BaseNodeShell';

function getModelBadge(model = '') {
  const m = model.toLowerCase();
  if (m.includes('gemini')) return 'Gemini';
  if (m.includes('gpt') || m.startsWith('o3') || m.startsWith('o1')) return 'OpenAI';
  if (m.includes('claude')) return 'Claude';
  if (m.includes('llama')) return 'Llama';
  if (m.includes('deepseek')) return 'DeepSeek';
  if (m.includes('qwen')) return 'Qwen';
  if (m.includes('mistral')) return 'Mistral';
  if (m.includes('mock')) return 'Sim';
  return 'LLM';
}

function AgentNode({ data, id, selected }) {
  const tools = data?.tools || [];
  const model = data?.model || 'gemini-2.5-flash';
  const role = data?.role || 'Specialist Agent';
  const name = data?.name || 'Agent';

  return (
    <BaseNodeShell
      id={id}
      selected={selected}
      status={data?.status}
      color="indigo"
      icon={Bot}
      category="Pre-built Agent"
      title={name}
      badgeText={getModelBadge(model)}
      inputLabel="Prompt / Context"
      outputLabel="Agent Result"
      extraInputs={[
        { id: 'model', label: 'Model', handleClass: '!bg-sky-500', dotClass: 'bg-sky-500' },
        { id: 'memory', label: 'Memory', handleClass: '!bg-pink-500', dotClass: 'bg-pink-500' },
        { id: 'tools', label: 'Tools', handleClass: '!bg-amber-500', dotClass: 'bg-amber-500' },
      ]}
    >
      <div className="space-y-2 text-[11px]">
        <div
          style={{ background: 'var(--node-elevated)', borderColor: 'var(--node-border)' }}
          className="flex items-center justify-between px-2.5 py-1.5 rounded-lg border"
        >
          <span style={{ color: 'var(--node-muted)' }}>Role</span>
          <span style={{ color: 'var(--node-text)' }} className="font-semibold truncate max-w-[165px]">
            {role}
          </span>
        </div>

        {data?.system_prompt && (
          <p
            style={{ background: 'var(--node-elevated)', borderColor: 'var(--node-border)', color: 'var(--node-muted)' }}
            className="line-clamp-2 px-2.5 py-1.5 rounded-lg border italic leading-snug"
          >
            "{data.system_prompt}"
          </p>
        )}

        <div className="flex items-center justify-between text-[10px] px-1">
          <span style={{ color: 'var(--node-muted)' }} className="flex items-center gap-1">
            <Wrench size={10} />
            {tools.length > 0 ? `${tools.length} tool(s)` : 'No tools'}
          </span>
          <span style={{ color: 'var(--node-muted)' }} className="font-mono">
            {data?.memory_type && data.memory_type !== 'none' ? `mem:${data.memory_type}` : 'stateless'}
          </span>
        </div>
      </div>
    </BaseNodeShell>
  );
}

export default memo(AgentNode);
