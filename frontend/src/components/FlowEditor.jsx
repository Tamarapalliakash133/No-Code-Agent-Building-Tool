import React, { useCallback, useEffect, useRef } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  useNodesState,
  useEdgesState,
  addEdge,
  useReactFlow
} from '@xyflow/react';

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
  runningNodeId,
  completedNodes,
  errorNodes
}) {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const { screenToFlowPosition } = useReactFlow();
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const wrapperRef = useRef(null);

  // Sync when parent changes initialNodes/Edges (template load / clear)
  useEffect(() => { setNodes(initialNodes); }, [initialNodes, setNodes]);
  useEffect(() => { setEdges(initialEdges); }, [initialEdges, setEdges]);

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
    (params) => setEdges(eds => addEdge({ ...params, animated: true }, eds)),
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
    <div ref={wrapperRef} className="flex-1 h-full w-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeDoubleClick={onNodeClick}
        nodeTypes={NODE_TYPES}
        onDragOver={onDragOver}
        onDrop={onDrop}
        fitView
        deleteKeyCode={['Backspace', 'Delete']}
        snapToGrid
        snapGrid={[15, 15]}
        defaultEdgeOptions={{ animated: true, style: { stroke: isLight ? '#94A3B8' : '#475569', strokeWidth: 2 } }}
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
    </div>
  );
}
