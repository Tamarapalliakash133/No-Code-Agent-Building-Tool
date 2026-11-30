import React, { memo } from 'react';
import { HelpCircle } from 'lucide-react';
import BaseNodeShell from './BaseNodeShell';

function QuestionNode({ id, data, selected }) {
  const question = data?.question || 'What are the key takeaways and action items?';

  return (
    <BaseNodeShell
      id={id}
      selected={selected}
      status={data?.status}
      color="blue"
      icon={HelpCircle}
      category="LLM Question"
      title={data?.name || 'Ask LLM Question'}
      hasInput={true}
      hasOutput={true}
      inputLabel="Context / Vars"
      outputLabel="Question"
    >
      <div
        style={{ background: 'var(--node-elevated)', borderColor: 'var(--node-border)', color: 'var(--node-text)' }}
        className="px-2.5 py-2 rounded-lg border text-[11px] leading-snug line-clamp-3"
      >
        {question}
      </div>
    </BaseNodeShell>
  );
}

export default memo(QuestionNode);
