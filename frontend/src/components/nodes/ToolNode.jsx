import React, { memo } from 'react';
import { Wrench, Terminal, Calculator, Globe, Webhook, Database, FileSearch, FileJson } from 'lucide-react';
import BaseNodeShell from './BaseNodeShell';

const TOOL_META = {
  python_interpreter: { icon: Terminal,   label: 'Python Sandbox',    desc: 'Runs Python scripts and data computations' },
  calculator:         { icon: Calculator, label: 'Math Calculator',   desc: 'Evaluates numeric formulas safely' },
  web_search:         { icon: Globe,      label: 'Web Search',        desc: 'Searches live internet sources for facts' },
  http_request:       { icon: Webhook,    label: 'HTTP / Scraper',    desc: 'Fetches web pages or calls REST APIs' },
  sql_query:          { icon: Database,   label: 'SQL Query',         desc: 'Queries structured database tables' },
  document_loader:    { icon: FileSearch, label: 'Document Loader',   desc: 'Reads & chunks files for context' },
  json_parser:        { icon: FileJson,   label: 'JSON Parser',       desc: 'Extracts & validates JSON fields' },
  text_summarizer:    { icon: Wrench,     label: 'Text Summarizer',   desc: 'Condenses long text into key points' },
};

function ToolNode({ data, id, selected }) {
  const toolId = data?.tool_id || 'python_interpreter';
  const meta = TOOL_META[toolId] || { icon: Wrench, label: toolId, desc: 'Callable tool capability' };
  const Icon = meta.icon;

  return (
    <BaseNodeShell
      id={id}
      selected={selected}
      status={data?.status}
      color="amber"
      icon={Icon}
      category="Tool"
      title={data?.description || meta.label}
      badgeText={toolId}
      inputLabel="Query / Args"
      outputLabel="Tool Data"
    >
      <div
        style={{ background: 'var(--node-elevated)', borderColor: 'var(--node-border)', color: 'var(--node-muted)' }}
        className="text-[11px] px-2.5 py-2 rounded-lg border leading-snug"
      >
        {meta.desc}
      </div>
    </BaseNodeShell>
  );
}

export default memo(ToolNode);
