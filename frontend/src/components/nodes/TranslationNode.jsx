import React from 'react';
import BaseNodeShell from './BaseNodeShell';
import { Languages } from 'lucide-react';

const FLAG_MAP = {
  'Spanish': '🇪🇸', 'French': '🇫🇷', 'German': '🇩🇪', 'Japanese': '🇯🇵',
  'Chinese': '🇨🇳', 'Arabic': '🇸🇦', 'Hindi': '🇮🇳', 'Portuguese': '🇧🇷',
  'Russian': '🇷🇺', 'Korean': '🇰🇷', 'Italian': '🇮🇹', 'Dutch': '🇳🇱',
};

export default function TranslationNode({ id, selected, data }) {
  const flag = FLAG_MAP[data.target_lang] || '🌐';
  return (
    <BaseNodeShell
      id={id}
      selected={selected}
      status={data.status}
      color="pink"
      icon={Languages}
      category="Language"
      title={data.name || 'Language Translator'}
      inputLabel="Source Text"
      outputLabel="Translated Text"
    >
      <div className="space-y-1.5">
        <div
          style={{ background: 'var(--node-elevated)', borderColor: 'var(--node-border)' }}
          className="rounded-md border px-2.5 py-2"
        >
          <div className="flex items-center justify-between">
            <div className="text-center">
              <div className="text-[11px]" style={{ color: 'var(--node-muted)' }}>FROM</div>
              <div className="text-[13px] font-bold mt-0.5" style={{ color: 'var(--node-text)' }}>
                🌐 {data.source_lang || 'Auto'}
              </div>
            </div>
            <div className="text-pink-400 text-xs font-black">→</div>
            <div className="text-center">
              <div className="text-[11px]" style={{ color: 'var(--node-muted)' }}>TO</div>
              <div className="text-[13px] font-bold mt-0.5" style={{ color: 'var(--node-text)' }}>
                {flag} {data.target_lang || 'Spanish'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </BaseNodeShell>
  );
}
