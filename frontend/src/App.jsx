import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { ReactFlowProvider } from '@xyflow/react';

import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import FlowEditor from './components/FlowEditor';
import ExecutionConsole from './components/panels/ExecutionConsole';
import NodeConfigModal from './components/modals/NodeConfigModal';
import ApiKeyModal from './components/modals/ApiKeyModal';
import TemplateModal from './components/modals/TemplateModal';
import DeployModal from './components/modals/DeployModal';
import LiveAgentView from './components/LiveAgentView';

import { fetchTemplates, saveWorkflow, streamWorkflowExecution } from './api/client';

function getLiveWorkflowId() {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const queryId = params.get('live');
  if (queryId) return queryId;
  const hashMatch = window.location.hash.match(/^#\/live\/([^/?#]+)\/?$/);
  if (hashMatch) return hashMatch[1];
  const pathMatch = window.location.pathname.match(/^\/live\/([^/]+)\/?$/);
  return pathMatch ? pathMatch[1] : null;
}

export default function App() {
  const liveWorkflowId = getLiveWorkflowId();
  if (liveWorkflowId) {
    return <LiveAgentView workflowId={liveWorkflowId} />;
  }
  const [workflowId, setWorkflowId]       = useState(null);
  const [workflowName, setWorkflowName]   = useState('Multi-Agent Research & Execution');

  // Lifted graph state (plain arrays – React Flow hooks live inside FlowEditor)
  const [initialNodes, setInitialNodes]   = useState([]);
  const [initialEdges, setInitialEdges]   = useState([]);

  // We get a ref to the live nodes/edges from FlowEditor for execution
  const [liveGraph, setLiveGraph]         = useState({ nodes: [], edges: [] });

  // Modals & Panels
  const [selectedNode, setSelectedNode]   = useState(null);
  const [isConfigOpen, setIsConfigOpen]   = useState(false);
  const [isTemplateOpen, setIsTemplateOpen] = useState(false);
  const [isApiKeyOpen, setIsApiKeyOpen]   = useState(false);
  const [isDeployOpen, setIsDeployOpen]   = useState(false);
  const [isConsoleOpen, setIsConsoleOpen] = useState(false);

  // Execution state
  const [inputPrompt, setInputPrompt]     = useState('Analyze latest breakthroughs in autonomous multi-agent systems and benchmark efficiency.');
  const [isRunning, setIsRunning]         = useState(false);
  const [executionEvents, setExecutionEvents] = useState([]);
  const [finalOutput, setFinalOutput]     = useState('');
  const [abortFn, setAbortFn]             = useState(null);

  // Templates & API Keys
  const [templates, setTemplates]         = useState([]);
  const [apiKeys, setApiKeys]             = useState(() => {
    try { return JSON.parse(localStorage.getItem('agentflow_api_keys') || '{}'); }
    catch { return {}; }
  });

  // Pending node‑data update / delete requested from the config modal
  const [pendingNodeUpdate, setPendingNodeUpdate] = useState(null);
  const [pendingNodeDelete, setPendingNodeDelete] = useState(null);

  // Load templates list on mount (start with a clean empty canvas)
  useEffect(() => {
    fetchTemplates()
      .then(tpls => {
        setTemplates(tpls || []);
      })
      .catch(err => console.error('Template fetch error:', err));
  }, []);

  const loadTemplate = (tpl) => {
    setWorkflowId(tpl.id);
    setWorkflowName(tpl.name);
    const g = tpl.graph_data || {};
    setInitialNodes(g.nodes || []);
    setInitialEdges(g.edges || []);
  };

  // Called by FlowEditor whenever nodes/edges change
  const onGraphChange = useCallback((nodes, edges) => {
    setLiveGraph({ nodes, edges });
  }, []);

  // Called from NodeConfigModal – FlowEditor listens to pendingNodeUpdate
  const handleUpdateNode = useCallback((nodeId, updatedData) => {
    setPendingNodeUpdate({ nodeId, data: updatedData });
  }, []);

  const cacheWorkflowLocally = (wf) => {
    if (!wf?.id) return;
    try {
      const cached = JSON.parse(localStorage.getItem('agentflow_saved_workflows') || '{}');
      cached[wf.id] = wf;
      localStorage.setItem('agentflow_saved_workflows', JSON.stringify(cached));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleSave = async () => {
    try {
      const res = await saveWorkflow(workflowId, {
        name: workflowName,
        description: 'Multi-agent visual workflow',
        graph_data: liveGraph
      });
      setWorkflowId(res.id);
      cacheWorkflowLocally(res);
      alert('Workflow saved!');
    } catch (e) { alert(`Save failed: ${e.message}`); }
  };

  const handleOpenDeploy = async () => {
    if (!liveGraph.nodes?.length) {
      alert('Canvas is empty. Add nodes or load a template before going live.');
      return;
    }
    try {
      const res = await saveWorkflow(workflowId, {
        name: workflowName,
        description: 'Multi-agent visual workflow',
        graph_data: liveGraph
      });
      setWorkflowId(res.id);
      cacheWorkflowLocally(res);
      setIsDeployOpen(true);
    } catch (e) {
      alert(`Could not publish workflow: ${e.message}`);
    }
  };

  const handleClear = () => {
    if (window.confirm('Clear canvas? All nodes will be removed.')) {
      setInitialNodes([]);
      setInitialEdges([]);
      setWorkflowId(null);
    }
  };

  const handleSaveApiKeys = (keys) => {
    setApiKeys(keys);
    localStorage.setItem('agentflow_api_keys', JSON.stringify(keys));
  };

  const handleExport = () => {
    const json = JSON.stringify({ name: workflowName, graph_data: liveGraph }, null, 2);
    const a = document.createElement('a');
    a.href = 'data:text/json;charset=utf-8,' + encodeURIComponent(json);
    a.download = `${workflowName.toLowerCase().replace(/\s+/g, '_')}.json`;
    a.click();
  };

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        if (parsed.name) setWorkflowName(parsed.name);
        setInitialNodes(parsed.graph_data?.nodes || []);
        setInitialEdges(parsed.graph_data?.edges || []);
      } catch { alert('Invalid workflow JSON.'); }
    };
    reader.readAsText(file);
  };

  const handleRunExecution = () => {
    if (isRunning) return;
    if (!liveGraph.nodes?.length) {
      alert('Canvas is empty. Add agent nodes or load a template first.');
      return;
    }
    setIsRunning(true);
    setIsConsoleOpen(true);
    setExecutionEvents([]);
    setFinalOutput('');

    const payload = {
      workflow_id: workflowId,
      graph_data: liveGraph,
      input_prompt: inputPrompt,
      api_keys: apiKeys
    };

    const stop = streamWorkflowExecution(
      payload,
      (event) => {
        setExecutionEvents(prev => [...prev, event]);
        if (event.event === 'workflow_complete') {
          setFinalOutput(event.final_output || '');
          setIsRunning(false);
        }
      },
      (err) => { console.error('Stream error:', err); setIsRunning(false); },
      () => setIsRunning(false)
    );

    setAbortFn(() => stop);
  };

  const handleStop = () => {
    abortFn?.();
    setAbortFn(null);
    setIsRunning(false);
  };

  // Derive active node-ids for canvas highlighting from execution events (memoized to avoid re-render loops)
  const runningNodeId = useMemo(() => {
    for (let i = executionEvents.length - 1; i >= 0; i--) {
      if (executionEvents[i].event === 'node_start') return executionEvents[i].node_id;
    }
    return null;
  }, [executionEvents]);

  const completedNodes = useMemo(
    () => new Set(executionEvents.filter(e => e.event === 'node_complete').map(e => e.node_id)),
    [executionEvents]
  );

  const errorNodes = useMemo(
    () => new Set(executionEvents.filter(e => e.event === 'node_error').map(e => e.node_id)),
    [executionEvents]
  );

  return (
    <div
      style={{ background: 'var(--canvas-bg)', color: 'var(--node-text)' }}
      className="flex flex-col h-screen w-screen overflow-hidden transition-colors duration-200"
    >

      <Navbar
        workflowName={workflowName}
        setWorkflowName={setWorkflowName}
        onRun={handleRunExecution}
        onStop={handleStop}
        isRunning={isRunning}
        onSave={handleSave}
        onClear={handleClear}
        onOpenTemplates={() => setIsTemplateOpen(true)}
        onOpenApiKeys={() => setIsApiKeyOpen(true)}
        onOpenDeploy={handleOpenDeploy}
        onExport={handleExport}
        onImport={handleImport}
      />

      {/* Main workspace */}
      <div className="flex-1 flex overflow-hidden">
        <Sidebar />

        {/* ReactFlowProvider must wrap everything that uses RF hooks */}
        <ReactFlowProvider>
          <FlowEditor
            initialNodes={initialNodes}
            initialEdges={initialEdges}
            onGraphChange={onGraphChange}
            onNodeClick={(_, node) => { setSelectedNode(node); setIsConfigOpen(true); }}
            pendingNodeUpdate={pendingNodeUpdate}
            onPendingApplied={() => setPendingNodeUpdate(null)}
            pendingNodeDelete={pendingNodeDelete}
            onPendingDeleteApplied={() => setPendingNodeDelete(null)}
            onOpenTemplates={() => setIsTemplateOpen(true)}
            runningNodeId={runningNodeId}
            completedNodes={completedNodes}
            errorNodes={errorNodes}
          />
        </ReactFlowProvider>
      </div>

      <ExecutionConsole
        isOpen={isConsoleOpen}
        onToggle={() => setIsConsoleOpen(v => !v)}
        inputPrompt={inputPrompt}
        setInputPrompt={setInputPrompt}
        onRun={handleRunExecution}
        isRunning={isRunning}
        events={executionEvents}
        finalOutput={finalOutput}
      />

      <NodeConfigModal
        node={selectedNode}
        isOpen={isConfigOpen}
        onClose={() => setIsConfigOpen(false)}
        onUpdateNode={handleUpdateNode}
        onDeleteNode={(nodeId) => setPendingNodeDelete(nodeId)}
      />

      <ApiKeyModal
        isOpen={isApiKeyOpen}
        onClose={() => setIsApiKeyOpen(false)}
        apiKeys={apiKeys}
        onSaveKeys={handleSaveApiKeys}
      />

      <TemplateModal
        isOpen={isTemplateOpen}
        onClose={() => setIsTemplateOpen(false)}
        templates={templates}
        onSelectTemplate={(tpl) => { loadTemplate(tpl); setIsTemplateOpen(false); }}
      />

      <DeployModal
        isOpen={isDeployOpen}
        onClose={() => setIsDeployOpen(false)}
        workflowId={workflowId}
        workflowName={workflowName}
      />
    </div>
  );
}
