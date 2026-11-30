import React, { memo } from 'react';
import { Braces, ListOrdered, FileCode, Filter, FileJson } from 'lucide-react';
import BaseNodeShell from './BaseNodeShell';

const PARSER_META = {
  json:     { label: 'JSON Output Parser',       icon: FileJson },
  list:     { label: 'List / Array Parser',      icon: ListOrdered },
  markdown: { label: 'Code / Markdown Extractor', icon: FileCode },
  regex:    { label: 'Regex Output Parser',      icon: Filter },
  schema:   { label: 'Structured Schema Parser', icon: Braces },
};

function OutputParserNode({ id, data, selected }) {
  const parserType = data?.parser_type || 'json';
  const meta = PARSER_META[parserType] || PARSER_META.json;
  const Icon = meta.icon;

  return (
    <BaseNodeShell
      id={id}
      selected={selected}
      status={data?.status}
      color="teal"
      icon={Icon}
      category="Output Parser"
      title={data?.name || meta.label}
      badgeText={parserType.toUpperCase()}
      hasInput={true}
      hasOutput={true}
      inputLabel="Raw LLM Output"
      outputLabel="Parsed Data"
    >
      <div
        style={{ background: 'var(--node-elevated)', borderColor: 'var(--node-border)', color: 'var(--node-muted)' }}
        className="px-2.5 py-1.5 rounded-lg border text-[11px] font-mono truncate"
      >
        {data?.schema_or_pattern
          ? `Rule: ${data.schema_or_pattern}`
          : `Parses response into ${parserType.toUpperCase()}`}
      </div>
    </BaseNodeShell>
  );
}

export default memo(OutputParserNode);
