import React from 'react';
import { X, LayoutTemplate, Sparkles, ArrowRight } from 'lucide-react';

export default function TemplateModal({ isOpen, onClose, templates, onSelectTemplate }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-400">
              <LayoutTemplate size={18} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Preset Multi-Agent Architectures</h3>
              <p className="text-[11px] text-slate-400">Select a pre-built system to load onto the canvas</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-lg">
            <X size={18} />
          </button>
        </div>

        <div className="p-5 overflow-y-auto max-h-[70vh] space-y-3">
          {templates.map((tpl) => (
            <div
              key={tpl.id}
              onClick={() => {
                onSelectTemplate(tpl);
                onClose();
              }}
              className="group p-4 rounded-xl border border-slate-800 bg-slate-950/60 hover:bg-slate-800/80 hover:border-indigo-500/50 cursor-pointer transition-all duration-150 flex items-center justify-between shadow"
            >
              <div className="space-y-1 max-w-lg">
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-bold text-white group-hover:text-indigo-400 transition">
                    {tpl.name}
                  </span>
                  <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full font-mono">
                    {tpl.category}
                  </span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {tpl.description}
                </p>
                <div className="text-[10px] text-slate-500 pt-1">
                  Nodes: {tpl.graph_data?.nodes?.length || 0} | Edges: {tpl.graph_data?.edges?.length || 0}
                </div>
              </div>

              <div className="p-2 rounded-lg bg-slate-800 text-slate-400 group-hover:bg-indigo-600 group-hover:text-white transition">
                <ArrowRight size={16} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
