import React, { useCallback, useEffect, useRef, useMemo } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  MarkerType,
  useNodesState,
  useEdgesState,
  addEdge,
  useReactFlow
} from '@xyflow/react';
import { Plus, LayoutTemplate, Sparkles } from 'lucide-react';
import { NodeActionContext } from './nodes/BaseNodeShell';
import DeletableEdge from './edges/DeletableEdge';

import InputNode      from './nodes/InputNode';
import AgentNode      from './nodes/AgentNode';
import SupervisorNode from './nodes/SupervisorNode';
import ToolNode       from './nodes/ToolNode';
import RouterNode     from './nodes/RouterNode';
import OutputNode     from './nodes/OutputNode';
import MemoryNode     from './nodes/MemoryNode';
import ModelNode      from './nodes/ModelNode';
import HumanLoopNode  from './nodes/HumanLoopNode';
import GuardrailNode  from './nodes/GuardrailNode';
import AggregatorNode from './nodes/AggregatorNode';
import LLMCoreNode    from './nodes/LLMCoreNode';
import PromptNode     from './nodes/PromptNode';
import ChainNode      from './nodes/ChainNode';
import VariableNode   from './nodes/VariableNode';
import FormatterNode  from './nodes/FormatterNode';
import FlowControlNode from './nodes/FlowControlNode';
import QuestionNode   from './nodes/QuestionNode';
import OutputParserNode from './nodes/OutputParserNode';
import ConditionNode  from './nodes/ConditionNode';
import DataStoreNode  from './nodes/DataStoreNode';
import WebhookNode    from './nodes/WebhookNode';
import EmailNode      from './nodes/EmailNode';
import TranslationNode from './nodes/TranslationNode';
import KnowledgeBaseNode from './nodes/KnowledgeBaseNode';
import DelayNode      from './nodes/DelayNode';
import NoteNode       from './nodes/NoteNode';
import DocumentQANode from './nodes/DocumentQANode';
import { useTheme }   from '../context/ThemeContext';

const NODE_TYPES = {
  input:      InputNode,
  agent:      AgentNode,
  supervisor: SupervisorNode,
  tool:       ToolNode,
  router:     RouterNode,
  output:     OutputNode,
  memory:     MemoryNode,
  model:      ModelNode,
  human_loop: HumanLoopNode,
  guardrail:  GuardrailNode,
  aggregator: AggregatorNode,
  llm_core:   LLMCoreNode,
  prompt:     PromptNode,
  chain:      ChainNode,
  variable:   VariableNode,
  formatter:  FormatterNode,
  flow_control: FlowControlNode,
  question:   QuestionNode,
  output_parser: OutputParserNode,
  condition:  ConditionNode,
  data_store: DataStoreNode,
  webhook:    WebhookNode,
  email:      EmailNode,
  translation: TranslationNode,
  knowledge_base: KnowledgeBaseNode,
  delay:      DelayNode,
  note:       NoteNode,
  document_qa: DocumentQANode,
};

const EDGE_TYPES = {
  deletable: DeletableEdge,
};

function getDefaultData(type, preset = null) {
  let base;
  switch (type) {
    case 'agent':
      base = {
        name: 'Specialist Agent',
        role: 'Domain Analyst',
        model: 'gemini-2.5-flash',
        memory_type: 'buffer',
        memory_window: 10,
        system_prompt: 'Analyze input and provide structured insights.',
        tools: ['web_search', 'calculator'],
        temperature: 0.7,
        status: 'idle'
      };
      break;
    case 'supervisor':
      base = {
        name: 'Executive Supervisor',
        strategy: 'Hierarchical Delegation',
        system_prompt: 'Decompose goals and coordinate downstream specialist agents.',
        status: 'idle'
      };
      break;
    case 'model':
      base = {
        provider: 'Google',
        model: 'gemini-2.5-flash',
        temperature: 0.7,
        max_tokens: 8192,
        status: 'idle'
      };
      break;
    case 'memory':
      base = {
        name: 'Buffer Window Memory',
        memory_type: 'buffer',
        backend: 'in_memory',
        window_size: 10,
        status: 'idle'
      };
      break;
    case 'human_loop':
      base = {
        name: 'Human Approval Gate',
        instructions: 'Review agent output and approve before continuing.',
        status: 'idle'
      };
      break;
    case 'guardrail':
      base = {
        name: 'Safety & Policy Guardrail',
        policy: 'PII Redaction + Injection Shield',
        status: 'idle'
      };
      break;
    case 'aggregator':
      base = {
        name: 'Map-Reduce Aggregator',
        mode: 'Consensus Merge',
        status: 'idle'
      };
      break;
    case 'tool':
      base = { tool_id: 'python_interpreter', description: 'Python code executor', status: 'idle' };
      break;
    case 'router':
      base = { label: 'Quality Evaluator', condition: 'Score >= 80%', status: 'idle' };
      break;
    case 'input':
      base = { label: 'User Objective', default_prompt: 'Conduct multi-agent analysis', status: 'idle' };
      break;
    case 'output':
      base = { label: 'Final Solution Deliverable', status: 'idle' };
      break;
    case 'llm_core':
      base = { name: 'LLM Reasoning Engine', model: 'gemini-2.5-flash', temperature: 0.7, max_tokens: 4096, purpose: 'chat', status: 'idle' };
      break;
    case 'prompt':
      base = { name: 'System Prompt', template: 'You are a helpful AI assistant. Analyze the input and provide clear, accurate results.', role_tag: 'instructions', status: 'idle' };
      break;
    case 'chain':
      base = { label: 'Chain Link', transform: 'pass-through', status: 'idle' };
      break;
    case 'variable':
      base = { var_name: 'input_query', var_type: 'string', default_value: '', status: 'idle' };
      break;
    case 'formatter':
      base = { label: 'Output Formatter', format: 'markdown', status: 'idle' };
      break;
    case 'flow_control':
      base = { label: 'Flow Execution Step', mode: 'parallel', param: 'Fan-Out Branches', delay_sec: 1, status: 'idle' };
      break;
    case 'question':
      base = { name: 'Ask LLM Question', question: 'Analyze the provided context and answer clearly.', status: 'idle' };
      break;
    case 'output_parser':
      base = { name: 'JSON Output Parser', parser_type: 'json', schema_or_pattern: '', status: 'idle' };
      break;
    case 'condition':
      base = { name: 'If / Else Branch', condition: 'value == true', status: 'idle' };
      break;
    case 'data_store':
      base = { name: 'Data Store', key: 'my_variable', mode: 'write', value: '', status: 'idle' };
      break;
    case 'webhook':
      base = { name: 'Webhook Trigger', path: 'my-webhook', method: 'POST', auth: 'Bearer Token', status: 'idle' };
      break;
    case 'email':
      base = { name: 'Send Email', to: 'recipient@example.com', subject: 'AI Agent Report', body: '', provider: 'SMTP', status: 'idle' };
      break;
    case 'translation':
      base = { name: 'Language Translator', source_lang: 'Auto', target_lang: 'Spanish', status: 'idle' };
      break;
    case 'knowledge_base':
      base = { name: 'Knowledge Base', backend: 'Chroma DB', top_k: 5, doc_count: 0, status: 'idle' };
      break;
    case 'delay':
      base = { name: 'Delay / Wait', delay: 2, unit: 'seconds', status: 'idle' };
      break;
    case 'note':
      base = { text: 'Add a note or comment…', status: 'idle' };
      break;
    case 'document_qa':
      base = { name: 'Document Q&A', filename: '', format: 'PDF', mode: 'Embedding Search', status: 'idle' };
      break;
    default:
      base = { label: type, status: 'idle' };
  }
  return preset ? { ...base, ...preset, status: 'idle' } : base;
}

export default function FlowEditor({
  initialNodes,
  initialEdges,
  onGraphChange,
  onNodeClick,
  pendingNodeUpdate,
  onPendingApplied,
  pendingNodeDelete,
  onPendingDeleteApplied,
  onOpenTemplates,
  runningNodeId,
  completedNodes,
  errorNodes
}) {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const { screenToFlowPosition, deleteElements } = useReactFlow();
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const wrapperRef = useRef(null);

  // Sync when parent changes initialNodes/Edges (template load / clear)
  useEffect(() => { setNodes(initialNodes); }, [initialNodes, setNodes]);
  useEffect(() => {
    setEdges((initialEdges || []).map((e) => ({ type: 'deletable', animated: true, ...e })));
  }, [initialEdges, setEdges]);

  // Report live graph state upward
  useEffect(() => {
    onGraphChange(nodes, edges);
  }, [nodes, edges, onGraphChange]);

  // Apply node data updates from the config modal
  useEffect(() => {
    if (pendingNodeUpdate) {
      setNodes(nds =>
        nds.map(n => n.id === pendingNodeUpdate.nodeId ? { ...n, data: pendingNodeUpdate.data } : n)
      );
      onPendingApplied();
    }
  }, [pendingNodeUpdate, setNodes, onPendingApplied]);

  // Apply node deletion from config modal
  useEffect(() => {
    if (pendingNodeDelete) {
      deleteElements({ nodes: [{ id: pendingNodeDelete }] });
      onPendingDeleteApplied?.();
    }
  }, [pendingNodeDelete, deleteElements, onPendingDeleteApplied]);

  // Edit node handler for NodeActionContext (pencil button on node)
  const nodesRef = useRef(nodes);
  nodesRef.current = nodes;
  const nodeActionValue = useMemo(() => ({
    onEditNode: (nodeId) => {
      const target = nodesRef.current.find((n) => n.id === nodeId);
      if (target && onNodeClick) {
        onNodeClick(null, target);
      }
    }
  }), [onNodeClick]);

  const handleAddStarterTrigger = () => {
    const newNode = {
      id: `input_${Date.now()}`,
      type: 'input',
      position: { x: 180, y: 200 },
      data: getDefaultData('input'),
    };
    setNodes((nds) => [...nds, newNode]);
  };

  // Apply execution status (running / completed / error) highlighting only when status actually changes
  useEffect(() => {
    setNodes(nds => {
      let changed = false;
      const next = nds.map(n => {
        let status = 'idle';
        if (completedNodes.has(n.id)) status = 'completed';
        else if (errorNodes.has(n.id)) status = 'error';
        else if (n.id === runningNodeId) status = 'running';

        if ((n.data?.status || 'idle') === status) return n;
        changed = true;
        return { ...n, data: { ...n.data, status } };
      });
      return changed ? next : nds;
    });
  }, [runningNodeId, completedNodes, errorNodes, setNodes]);

  const onConnect = useCallback(
    (params) => setEdges(eds => addEdge({
      ...params,
      type: 'deletable',
      animated: true,
      markerEnd: { type: MarkerType.ArrowClosed, width: 16, height: 16, color: '#6366F1' },
      style: { stroke: '#6366F1', strokeWidth: 2 }
    }, eds)),
    []
  );

  const onDragOver = useCallback((e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback((e) => {
    e.preventDefault();
    const type = e.dataTransfer.getData('application/reactflow');
    if (!type) return;

    let preset = null;
    const presetRaw = e.dataTransfer.getData('application/reactflow-preset');
    if (presetRaw) {
      try { preset = JSON.parse(presetRaw); } catch {}
    }

    const position = screenToFlowPosition({ x: e.clientX, y: e.clientY });
    const newNode = {
      id: `${type}_${Date.now()}`,
      type,
      position,
      data: getDefaultData(type, preset),
    };
    setNodes(nds => [...nds, newNode]);
  }, [screenToFlowPosition]);

  return (
    <NodeActionContext.Provider value={nodeActionValue}>
      <div ref={wrapperRef} className="relative flex-1 h-full w-full">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeDoubleClick={onNodeClick}
          nodeTypes={NODE_TYPES}
          edgeTypes={EDGE_TYPES}
          onDragOver={onDragOver}
          onDrop={onDrop}
          fitView
          deleteKeyCode={['Backspace', 'Delete']}
          snapToGrid
          snapGrid={[15, 15]}
          defaultEdgeOptions={{
            type: 'deletable',
            animated: true,
            markerEnd: { type: MarkerType.ArrowClosed, width: 16, height: 16, color: isLight ? '#64748B' : '#6366F1' },
            style: { stroke: isLight ? '#64748B' : '#6366F1', strokeWidth: 2 }
          }}
          style={{ background: 'var(--canvas-bg)' }}
        >
          <Background variant={BackgroundVariant.Dots} gap={20} size={1.5} color={isLight ? '#CBD5E1' : '#1E293B'} />
          <Controls />
          <MiniMap
            nodeColor={(n) => {
              switch (n.type) {
                case 'agent':      return '#6366F1';
                case 'supervisor': return '#A855F7';
                case 'model':      return '#0EA5E9';
                case 'llm_core':   return '#0EA5E9';
                case 'prompt':     return '#8B5CF6';
                case 'variable':   return '#84CC16';
                case 'formatter':  return '#6366F1';
                case 'chain':      return '#64748B';
                case 'flow_control': return '#06B6D4';
                case 'question':   return '#3B82F6';
                case 'output_parser': return '#14B8A6';
                case 'condition':     return '#EAB308';
                case 'data_store':    return '#8B5CF6';
                case 'webhook':       return '#10B981';
                case 'email':         return '#0EA5E9';
                case 'translation':   return '#EC4899';
                case 'knowledge_base': return '#F59E0B';
                case 'delay':         return '#F97316';
                case 'note':          return '#84CC16';
                case 'document_qa':   return '#14B8A6';
                case 'memory':     return '#EC4899';
                case 'human_loop': return '#F97316';
                case 'guardrail':  return '#F43F5E';
                case 'aggregator': return '#14B8A6';
                case 'tool':       return '#F59E0B';
                case 'router':     return '#06B6D4';
                case 'output':     return '#10B981';
                default:           return '#3B82F6';
              }
            }}
            maskColor={isLight ? 'rgba(241,245,249,0.75)' : 'rgba(11,15,25,0.7)'}
            style={{
              background: isLight ? '#FFFFFF' : '#131C2E',
              border: isLight ? '1px solid #CBD5E1' : '1px solid #1E293B',
              borderRadius: 8
            }}
          />
        </ReactFlow>

        {/* Clean Empty-Canvas Studio Onboarding */}
        {nodes.length === 0 && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-10 p-6">
            <div
              style={{
                background: 'var(--node-bg)',
                borderColor: 'var(--node-border)',
                color: 'var(--node-text)'
              }}
              className="pointer-events-auto max-w-sm w-full rounded-xl border p-6 shadow-sm text-center space-y-4"
            >
              <div className="mx-auto w-9 h-9 rounded-lg bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center">
                <Sparkles className="text-indigo-500" size={18} />
              </div>
              <div>
                <h3 className="text-sm font-semibold tracking-tight">Empty Workflow Canvas</h3>
                <p style={{ color: 'var(--node-muted)' }} className="text-xs mt-1 leading-relaxed">
                  Drag components from the left panel or start with a trigger node.
                </p>
              </div>
              <div className="flex items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleAddStarterTrigger}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-500 rounded-md shadow-sm transition"
                >
                  <Plus size={13} />
                  <span>Add Trigger</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenTemplates}
                  style={{ borderColor: 'var(--node-border)', background: 'var(--node-elevated)' }}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium border hover:border-indigo-500 rounded-md transition"
                >
                  <LayoutTemplate size={13} className="text-indigo-500" />
                  <span>Templates</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </NodeActionContext.Provider>
  );
}
