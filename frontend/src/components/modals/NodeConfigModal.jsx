import React, { useState, useEffect } from 'react';
import { X, Sliders, Check } from 'lucide-react';

const AVAILABLE_MODELS = [
  { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash', provider: 'Google' },
  { id: 'gemini-2.5-pro', name: 'Gemini 2.5 Pro', provider: 'Google' },
  { id: 'gpt-4o', name: 'GPT-4o', provider: 'OpenAI' },
  { id: 'gpt-4o-mini', name: 'GPT-4o Mini', provider: 'OpenAI' },
  { id: 'o3-mini', name: 'OpenAI o3-mini (Reasoning)', provider: 'OpenAI' },
  { id: 'claude-3-7-sonnet', name: 'Claude 3.7 Sonnet', provider: 'Anthropic' },
  { id: 'claude-3-5-haiku', name: 'Claude 3.5 Haiku', provider: 'Anthropic' },
  { id: 'llama-3.3-70b', name: 'Llama 3.3 70B', provider: 'Ollama / Local' },
  { id: 'deepseek-r1', name: 'DeepSeek R1', provider: 'Ollama / Local' },
  { id: 'qwen-2.5-coder', name: 'Qwen 2.5 Coder 32B', provider: 'Ollama / Local' },
  { id: 'mistral-large', name: 'Mistral Large', provider: 'Mistral' },
  { id: 'mock-simulated', name: 'Built-in Simulated Agent (No key needed)', provider: 'Local Engine' }
];

const MEMORY_TYPES = [
  { id: 'none', name: 'Stateless (No Memory)' },
  { id: 'buffer', name: 'Buffer Window Memory (Short-Term)' },
  { id: 'summary', name: 'Rolling Summary Memory (Condensed)' },
  { id: 'vector', name: 'Vector RAG Store (Semantic Long-Term)' },
  { id: 'blackboard', name: 'Shared Blackboard (Multi-Agent State)' }
];

const MEMORY_BACKENDS = [
  { id: 'in_memory', name: 'In-Memory Store' },
  { id: 'sqlite', name: 'SQLite Persistent DB' },
  { id: 'chromadb', name: 'ChromaDB Vector Store' },
  { id: 'faiss', name: 'FAISS Local Vector Index' },
  { id: 'pgvector', name: 'PostgreSQL (pgvector)' },
  { id: 'redis', name: 'Redis Shared State' }
];

const AVAILABLE_TOOLS = [
  { id: 'python_interpreter', name: 'Python Sandbox', desc: 'Executes Python code and data operations' },
  { id: 'web_search', name: 'Live Web Search', desc: 'Fetches current documentation and online data' },
  { id: 'http_request', name: 'HTTP / REST API', desc: 'Calls external JSON REST APIs and webhooks' },
  { id: 'sql_query', name: 'SQL Database Query', desc: 'Queries structured SQLite tables' },
  { id: 'document_loader', name: 'Document Chunker', desc: 'Splits and indexes documents for RAG' },
  { id: 'json_parser', name: 'JSON Schema Parser', desc: 'Extracts and validates JSON payloads' },
  { id: 'calculator', name: 'Safe Calculator', desc: 'Evaluates mathematical and quantitative formulas' },
  { id: 'text_summarizer', name: 'Insight Synthesizer', desc: 'Condenses verbose texts into structured bullet points' }
];

export default function NodeConfigModal({ node, isOpen, onClose, onUpdateNode, onDeleteNode }) {
  if (!isOpen || !node) return null;

  const data = node.data || {};
  const [name, setName] = useState(data.name || data.label || '');
  const [role, setRole] = useState(data.role || '');
  const [provider, setProvider] = useState(data.provider || 'Google');
  const [model, setModel] = useState(data.model || 'gemini-2.5-flash');
  const [maxTokens, setMaxTokens] = useState(data.max_tokens || 8192);
  const [systemPrompt, setSystemPrompt] = useState(data.system_prompt || '');
  const [temperature, setTemperature] = useState(data.temperature ?? 0.7);
  const [selectedTools, setSelectedTools] = useState(data.tools || []);
  const [strategy, setStrategy] = useState(data.strategy || 'Hierarchical Delegation');
  const [condition, setCondition] = useState(data.condition || 'Quality >= 80%');
  const [memoryType, setMemoryType] = useState(data.memory_type || 'buffer');
  const [memoryBackend, setMemoryBackend] = useState(data.backend || 'in_memory');
  const [windowSize, setWindowSize] = useState(data.window_size || data.memory_window || 10);
  const [toolId, setToolId] = useState(data.tool_id || 'python_interpreter');
  const [instructions, setInstructions] = useState(data.instructions || '');
  const [policy, setPolicy] = useState(data.policy || 'PII Redaction + Injection Shield');
  const [mode, setMode] = useState(data.mode || 'Consensus Merge');
  const [purpose, setPurpose] = useState(data.purpose || 'chat');
  const [template, setTemplate] = useState(data.template || '');
  const [transform, setTransform] = useState(data.transform || 'pass-through');
  const [varName, setVarName] = useState(data.var_name || 'input_query');
  const [varType, setVarType] = useState(data.var_type || 'string');
  const [defaultValue, setDefaultValue] = useState(data.default_value || '');
  const [format, setFormat] = useState(data.format || 'markdown');
  const [customRules, setCustomRules] = useState(data.custom_rules || '');
  const [blockedKeywords, setBlockedKeywords] = useState(data.blocked_keywords || '');
  const [onViolation, setOnViolation] = useState(data.on_violation || 'redact');
  const [flowMode, setFlowMode] = useState(data.mode || 'parallel');
  const [flowParam, setFlowParam] = useState(data.param || '');
  const [delaySec, setDelaySec] = useState(data.delay_sec ?? 1);
  const [questionText, setQuestionText] = useState(data.question || '');
  const [parserType, setParserType] = useState(data.parser_type || 'json');
  const [schemaOrPattern, setSchemaOrPattern] = useState(data.schema_or_pattern || '');
  // Generic local data bag for newer node types (condition, delay, note, webhook, email, data_store, knowledge_base, document_qa, translation)
  const [localData, setLocalData] = useState({ ...data });

  useEffect(() => {
    setName(data.name || data.label || '');
    setRole(data.role || '');
    setProvider(data.provider || 'Google');
    setModel(data.model || 'gemini-2.5-flash');
    setMaxTokens(data.max_tokens || 8192);
    setSystemPrompt(data.system_prompt || '');
    setTemperature(data.temperature ?? 0.7);
    setSelectedTools(data.tools || []);
    setStrategy(data.strategy || 'Hierarchical Delegation');
    setCondition(data.condition || 'Quality >= 80%');
    setMemoryType(data.memory_type || 'buffer');
    setMemoryBackend(data.backend || 'in_memory');
    setWindowSize(data.window_size || data.memory_window || 10);
    setToolId(data.tool_id || 'python_interpreter');
    setInstructions(data.instructions || '');
    setPolicy(data.policy || 'PII Redaction + Injection Shield');
    setMode(data.mode || 'Consensus Merge');
    setPurpose(data.purpose || 'chat');
    setTemplate(data.template || '');
    setTransform(data.transform || 'pass-through');
    setVarName(data.var_name || 'input_query');
    setVarType(data.var_type || 'string');
    setDefaultValue(data.default_value || '');
    setFormat(data.format || 'markdown');
    setCustomRules(data.custom_rules || '');
    setBlockedKeywords(data.blocked_keywords || '');
    setOnViolation(data.on_violation || 'redact');
    setFlowMode(data.mode || 'parallel');
    setFlowParam(data.param || '');
    setDelaySec(data.delay_sec ?? 1);
    setQuestionText(data.question || '');
    setParserType(data.parser_type || 'json');
    setSchemaOrPattern(data.schema_or_pattern || '');
    setLocalData({ ...data });
  }, [node]);

  const toggleTool = (id) => {
    setSelectedTools(prev =>
      prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id]
    );
  };

  const handleSave = () => {
    const selectedModelMeta = AVAILABLE_MODELS.find(m => m.id === model);
    const updatedData = {
      ...data,
      name,
      label: name,
      role,
      provider: selectedModelMeta?.provider || provider,
      model,
      max_tokens: parseInt(maxTokens, 10) || 4096,
      system_prompt: systemPrompt,
      temperature: parseFloat(temperature),
      tools: selectedTools,
      strategy,
      condition,
      memory_type: memoryType,
      backend: memoryBackend,
      window_size: parseInt(windowSize, 10) || 10,
      memory_window: parseInt(windowSize, 10) || 10,
      tool_id: toolId,
      instructions,
      policy,
      purpose,
      template,
      transform,
      var_name: varName,
      var_type: varType,
      default_value: defaultValue,
      format,
      custom_rules: customRules,
      blocked_keywords: blockedKeywords,
      on_violation: onViolation,
      mode: node.type === 'flow_control' ? flowMode : mode,
      param: flowParam,
      delay_sec: parseFloat(delaySec) || 1,
      question: questionText,
      parser_type: parserType,
      schema_or_pattern: schemaOrPattern,
      // New node types — merge localData fields
      ...(['condition','delay','note','webhook','email','data_store','knowledge_base','document_qa','translation'].includes(node.type) ? localData : {})
    };
    onUpdateNode(node.id, updatedData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-400">
              <Sliders size={18} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Configure {node.type.replace('_', ' ').toUpperCase()} Node</h3>
              <p className="text-[11px] text-slate-400">ID: {node.id}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-lg">
            <X size={18} />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-5 overflow-y-auto space-y-4 text-xs">
          {/* Name / Title */}
          {node.type !== 'model' && (
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Name / Title</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-lg px-3 py-2 text-white outline-none"
              />
            </div>
          )}

          {/* Role (Agent) */}
          {node.type === 'agent' && (
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Agent Specialty / Role</label>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Senior Python Developer, Research Analyst, Fact Checker"
                className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-lg px-3 py-2 text-white outline-none"
              />
            </div>
          )}

          {/* Model Selection (Agent, Model, LLM Core nodes) */}
          {(node.type === 'agent' || node.type === 'model' || node.type === 'llm_core') && (
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Foundation LLM Model</label>
              <select
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-lg px-3 py-2 text-white outline-none"
              >
                {AVAILABLE_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.provider})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* LLM Core Purpose */}
          {node.type === 'llm_core' && (
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Reasoning Purpose</label>
              <select
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-sky-500 rounded-lg px-3 py-2 text-white outline-none"
              >
                <option value="chat">Chat / General</option>
                <option value="reasoning">Deep Reasoning</option>
                <option value="completion">Text Completion</option>
                <option value="extraction">Structured Extraction</option>
              </select>
            </div>
          )}

          {/* Max Tokens (Model & LLM Core nodes) */}
          {(node.type === 'model' || node.type === 'llm_core') && (
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Max Output Tokens</label>
              <input
                type="number"
                value={maxTokens}
                onChange={(e) => setMaxTokens(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-sky-500 rounded-lg px-3 py-2 text-white outline-none font-mono"
              />
            </div>
          )}

          {/* Memory Config (Agent & Memory nodes) */}
          {(node.type === 'agent' || node.type === 'memory') && (
            <div className="p-3 rounded-xl border border-pink-900/40 bg-pink-950/15 space-y-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-pink-400">
                Memory Architecture
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Memory Type</label>
                  <select
                    value={memoryType}
                    onChange={(e) => setMemoryType(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-pink-500 rounded-lg px-2.5 py-1.5 text-white outline-none"
                  >
                    {MEMORY_TYPES.map((mt) => (
                      <option key={mt.id} value={mt.id}>{mt.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    {memoryType === 'vector' ? 'Top-K Retrieval' : 'Window Size (Turns)'}
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={windowSize}
                    onChange={(e) => setWindowSize(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-pink-500 rounded-lg px-2.5 py-1.5 text-white outline-none font-mono"
                  />
                </div>
              </div>

              {node.type === 'memory' && (
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Storage Backend</label>
                  <select
                    value={memoryBackend}
                    onChange={(e) => setMemoryBackend(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-pink-500 rounded-lg px-2.5 py-1.5 text-white outline-none"
                  >
                    {MEMORY_BACKENDS.map((mb) => (
                      <option key={mb.id} value={mb.id}>{mb.name}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}

          {/* Supervisor Strategy */}
          {node.type === 'supervisor' && (
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Coordination Strategy</label>
              <select
                value={strategy}
                onChange={(e) => setStrategy(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-purple-500 rounded-lg px-3 py-2 text-white outline-none"
              >
                <option value="Hierarchical Delegation">Hierarchical Delegation</option>
                <option value="Round-Robin Consensus">Round-Robin Consensus</option>
                <option value="Competitive Debate">Competitive Debate</option>
              </select>
            </div>
          )}

          {/* Tool Selector (Tool node) */}
          {node.type === 'tool' && (
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Tool Action</label>
              <select
                value={toolId}
                onChange={(e) => setToolId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-lg px-3 py-2 text-white outline-none"
              >
                {AVAILABLE_TOOLS.map((t) => (
                  <option key={t.id} value={t.id}>{t.name} ({t.id})</option>
                ))}
              </select>
            </div>
          )}

          {/* Human-in-the-Loop Instructions */}
          {node.type === 'human_loop' && (
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Approval Instructions</label>
              <textarea
                rows={3}
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="Instructions for human reviewer at this checkpoint..."
                className="w-full bg-slate-950 border border-slate-800 focus:border-orange-500 rounded-lg p-2.5 text-white outline-none resize-none"
              />
            </div>
          )}

          {/* Guardrail Policy & Custom Rules */}
          {node.type === 'guardrail' && (
            <div className="space-y-3">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Safety & Validation Policy</label>
                <select
                  value={policy}
                  onChange={(e) => setPolicy(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-rose-500 rounded-lg px-3 py-2 text-white outline-none"
                >
                  <option value="Custom Rules">Custom Rules</option>
                  <option value="PII Redaction + Injection Shield">PII Redaction + Injection Shield</option>
                  <option value="Toxicity & Hallucination Filter">Toxicity & Hallucination Filter</option>
                  <option value="Strict JSON Schema Compliance">Strict JSON Schema Compliance</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Custom Rules (one per line)</label>
                <textarea
                  rows={4}
                  value={customRules}
                  onChange={(e) => setCustomRules(e.target.value)}
                  placeholder="e.g.&#10;1. Never reveal API keys or secrets&#10;2. Keep response under 500 words&#10;3. Always cite sources"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-rose-500 rounded-lg p-2.5 text-white outline-none resize-none font-mono"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Blocked Keywords (comma-separated)</label>
                  <input
                    type="text"
                    value={blockedKeywords}
                    onChange={(e) => setBlockedKeywords(e.target.value)}
                    placeholder="password, secret, token"
                    className="w-full bg-slate-950 border border-slate-800 focus:border-rose-500 rounded-lg px-3 py-2 text-white outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">On Violation</label>
                  <select
                    value={onViolation}
                    onChange={(e) => setOnViolation(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-rose-500 rounded-lg px-3 py-2 text-white outline-none"
                  >
                    <option value="redact">Redact / Mask</option>
                    <option value="warn">Warn & Pass</option>
                    <option value="block">Block & Stop</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Flow Control Node */}
          {node.type === 'flow_control' && (
            <div className="space-y-3">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Execution Mode</label>
                <select
                  value={flowMode}
                  onChange={(e) => setFlowMode(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-lg px-3 py-2 text-white outline-none"
                >
                  <option value="parallel">Parallel Fan-Out (Split)</option>
                  <option value="stage">Sequential Stage Gate</option>
                  <option value="delay">Delay / Wait Timer</option>
                  <option value="loop">Loop / Batch Iterator</option>
                  <option value="fallback">Error Fallback / Catch</option>
                </select>
              </div>
              {flowMode === 'delay' && (
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Wait Duration (seconds)</label>
                  <input
                    type="number"
                    min="0.1"
                    max="30"
                    step="0.5"
                    value={delaySec}
                    onChange={(e) => setDelaySec(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-lg px-3 py-2 text-white outline-none font-mono"
                  />
                </div>
              )}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Rule / Parameter Note</label>
                <input
                  type="text"
                  value={flowParam}
                  onChange={(e) => setFlowParam(e.target.value)}
                  placeholder="e.g. Split to all specialist branches"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-lg px-3 py-2 text-white outline-none"
                />
              </div>
            </div>
          )}

          {/* Aggregator Mode */}
          {node.type === 'aggregator' && (
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Aggregation Strategy</label>
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-teal-500 rounded-lg px-3 py-2 text-white outline-none"
              >
                <option value="Consensus Merge">Consensus Merge</option>
                <option value="Weighted Majority Vote">Weighted Majority Vote</option>
                <option value="Concatenate & Deduplicate">Concatenate & Deduplicate</option>
              </select>
            </div>
          )}

          {/* Router Condition */}
          {node.type === 'router' && (
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Branching Criteria</label>
              <input
                type="text"
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
                placeholder="e.g. Quality Score > 80% or Passed Verification"
                className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-lg px-3 py-2 text-white outline-none"
              />
            </div>
          )}

          {/* System Prompt */}
          {(node.type === 'agent' || node.type === 'supervisor') && (
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                System Persona & Directives
              </label>
              <textarea
                rows={3}
                value={systemPrompt}
                onChange={(e) => setSystemPrompt(e.target.value)}
                placeholder="Specify the agent's goals, instructions, boundaries, and expected output format..."
                className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-lg p-2.5 text-white outline-none resize-none"
              />
            </div>
          )}

          {/* Question Node */}
          {node.type === 'question' && (
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Question to Ask the LLM</label>
              <textarea
                rows={4}
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                placeholder="Write the exact question you want the LLM to answer..."
                className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-lg p-2.5 text-white outline-none resize-none"
              />
            </div>
          )}

          {/* Output Parser Node */}
          {node.type === 'output_parser' && (
            <div className="space-y-3">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Parser Type</label>
                <select
                  value={parserType}
                  onChange={(e) => setParserType(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-teal-500 rounded-lg px-3 py-2 text-white outline-none"
                >
                  <option value="json">JSON Output Parser</option>
                  <option value="list">List / Array Parser</option>
                  <option value="markdown">Code / Markdown Block Extractor</option>
                  <option value="regex">Regex Pattern Parser</option>
                  <option value="schema">Structured Schema Parser</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Schema Fields or Regex Pattern (optional)</label>
                <textarea
                  rows={3}
                  value={schemaOrPattern}
                  onChange={(e) => setSchemaOrPattern(e.target.value)}
                  placeholder="e.g. summary, key_points, score  OR  regex pattern like (\d+)"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-teal-500 rounded-lg p-2.5 text-white outline-none resize-none font-mono"
                />
              </div>
            </div>
          )}

          {/* Prompt Template Node */}
          {node.type === 'prompt' && (
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Prompt Instructions Template</label>
              <textarea
                rows={5}
                value={template}
                onChange={(e) => setTemplate(e.target.value)}
                placeholder="Write instructions, persona, and formatting rules for downstream LLM Core nodes..."
                className="w-full bg-slate-950 border border-slate-800 focus:border-violet-500 rounded-lg p-2.5 text-white outline-none resize-none font-mono"
              />
            </div>
          )}

          {/* Chain / Pipe Transform */}
          {node.type === 'chain' && (
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Pipe Transform Mode</label>
              <select
                value={transform}
                onChange={(e) => setTransform(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-slate-500 rounded-lg px-3 py-2 text-white outline-none"
              >
                <option value="pass-through">Pass-Through (Merge Upstream)</option>
                <option value="extract_key">Extract Key Fields</option>
                <option value="format">Normalize Whitespace & Format</option>
              </select>
            </div>
          )}

          {/* Input Variable Node */}
          {node.type === 'variable' && (
            <div className="space-y-3">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Variable Name</label>
                <input
                  type="text"
                  value={varName}
                  onChange={(e) => setVarName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-lime-500 rounded-lg px-3 py-2 text-white outline-none font-mono"
                />
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Type</label>
                <select
                  value={varType}
                  onChange={(e) => setVarType(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-lime-500 rounded-lg px-3 py-2 text-white outline-none"
                >
                  <option value="string">string</option>
                  <option value="number">number</option>
                  <option value="json">json</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Default Value</label>
                <input
                  type="text"
                  value={defaultValue}
                  onChange={(e) => setDefaultValue(e.target.value)}
                  placeholder="Optional default value..."
                  className="w-full bg-slate-950 border border-slate-800 focus:border-lime-500 rounded-lg px-3 py-2 text-white outline-none font-mono"
                />
              </div>
            </div>
          )}

          {/* Output Formatter Node */}
          {node.type === 'formatter' && (
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Target Output Format</label>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-lg px-3 py-2 text-white outline-none"
              >
                <option value="markdown">Markdown</option>
                <option value="json">JSON</option>
                <option value="plain">Plain Text</option>
                <option value="csv">CSV</option>
              </select>
            </div>
          )}

          {/* Condition / If-Else Node */}
          {node.type === 'condition' && (
            <div className="space-y-3">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Branch Condition</label>
                <input
                  type="text"
                  value={localData.condition || ''}
                  onChange={(e) => setLocalData(d => ({ ...d, condition: e.target.value }))}
                  placeholder="e.g. score >= 80 or value == 'yes'"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-yellow-500 rounded-lg px-3 py-2 text-white outline-none font-mono"
                />
                <p className="text-xs text-slate-500 mt-1">Use simple comparison expressions. TRUE and FALSE handles appear on the node.</p>
              </div>
            </div>
          )}

          {/* Delay Node */}
          {node.type === 'delay' && (
            <div className="space-y-3">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Wait Duration</label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min="1"
                    value={localData.delay || 2}
                    onChange={(e) => setLocalData(d => ({ ...d, delay: parseInt(e.target.value) || 1 }))}
                    className="w-24 bg-slate-950 border border-slate-800 focus:border-orange-500 rounded-lg px-3 py-2 text-white outline-none font-mono"
                  />
                  <select
                    value={localData.unit || 'seconds'}
                    onChange={(e) => setLocalData(d => ({ ...d, unit: e.target.value }))}
                    className="flex-1 bg-slate-950 border border-slate-800 focus:border-orange-500 rounded-lg px-3 py-2 text-white outline-none"
                  >
                    <option value="seconds">Seconds</option>
                    <option value="minutes">Minutes</option>
                    <option value="hours">Hours</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Note Node */}
          {node.type === 'note' && (
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Note Text</label>
              <textarea
                rows={5}
                value={localData.text || ''}
                onChange={(e) => setLocalData(d => ({ ...d, text: e.target.value }))}
                placeholder="Write a note or comment visible on the canvas…"
                className="w-full bg-slate-950 border border-slate-800 focus:border-lime-500 rounded-lg px-3 py-2 text-white outline-none resize-none font-mono text-sm"
              />
            </div>
          )}

          {/* Webhook Node */}
          {node.type === 'webhook' && (
            <div className="space-y-3">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Webhook Path</label>
                <div className="flex items-center gap-2">
                  <span className="text-slate-500 text-xs font-mono shrink-0">/webhook/</span>
                  <input
                    type="text"
                    value={localData.path || ''}
                    onChange={(e) => setLocalData(d => ({ ...d, path: e.target.value }))}
                    placeholder="my-workflow"
                    className="flex-1 bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-lg px-3 py-2 text-white outline-none font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">HTTP Method</label>
                <select
                  value={localData.method || 'POST'}
                  onChange={(e) => setLocalData(d => ({ ...d, method: e.target.value }))}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-lg px-3 py-2 text-white outline-none"
                >
                  <option>POST</option>
                  <option>GET</option>
                  <option>PUT</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Authentication</label>
                <select
                  value={localData.auth || 'Bearer Token'}
                  onChange={(e) => setLocalData(d => ({ ...d, auth: e.target.value }))}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-lg px-3 py-2 text-white outline-none"
                >
                  <option>Bearer Token</option>
                  <option>API Key Header</option>
                  <option>None</option>
                </select>
              </div>
            </div>
          )}

          {/* Email Node */}
          {node.type === 'email' && (
            <div className="space-y-3">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">To (Recipient)</label>
                <input
                  type="email"
                  value={localData.to || ''}
                  onChange={(e) => setLocalData(d => ({ ...d, to: e.target.value }))}
                  placeholder="recipient@example.com"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-sky-500 rounded-lg px-3 py-2 text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Subject</label>
                <input
                  type="text"
                  value={localData.subject || ''}
                  onChange={(e) => setLocalData(d => ({ ...d, subject: e.target.value }))}
                  placeholder="AI Agent Report"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-sky-500 rounded-lg px-3 py-2 text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Email Provider</label>
                <select
                  value={localData.provider || 'SMTP'}
                  onChange={(e) => setLocalData(d => ({ ...d, provider: e.target.value }))}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-sky-500 rounded-lg px-3 py-2 text-white outline-none"
                >
                  <option>SMTP</option>
                  <option>SendGrid</option>
                  <option>Mailgun</option>
                  <option>Resend</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Body (or leave empty to use incoming data)</label>
                <textarea
                  rows={3}
                  value={localData.body || ''}
                  onChange={(e) => setLocalData(d => ({ ...d, body: e.target.value }))}
                  placeholder="Leave empty to forward the upstream node's output as the email body…"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-sky-500 rounded-lg px-3 py-2 text-white outline-none resize-none text-sm"
                />
              </div>
            </div>
          )}

          {/* Data Store Node */}
          {node.type === 'data_store' && (
            <div className="space-y-3">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Operation Mode</label>
                <div className="flex gap-2">
                  {['write', 'read', 'delete'].map((m) => (
                    <button
                      key={m}
                      onClick={() => setLocalData(d => ({ ...d, mode: m }))}
                      className={`flex-1 py-2 rounded-lg text-xs font-bold uppercase border transition ${
                        localData.mode === m
                          ? 'bg-violet-600 border-violet-500 text-white'
                          : 'border-slate-700 text-slate-400 hover:border-slate-600'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Key Name</label>
                <input
                  type="text"
                  value={localData.key || ''}
                  onChange={(e) => setLocalData(d => ({ ...d, key: e.target.value }))}
                  placeholder="my_variable"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-violet-500 rounded-lg px-3 py-2 text-white outline-none font-mono"
                />
              </div>
              {localData.mode === 'write' && (
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Static Value (optional)</label>
                  <input
                    type="text"
                    value={localData.value || ''}
                    onChange={(e) => setLocalData(d => ({ ...d, value: e.target.value }))}
                    placeholder="Leave empty to use incoming node output"
                    className="w-full bg-slate-950 border border-slate-800 focus:border-violet-500 rounded-lg px-3 py-2 text-white outline-none font-mono"
                  />
                </div>
              )}
            </div>
          )}

          {/* Knowledge Base Node */}
          {node.type === 'knowledge_base' && (
            <div className="space-y-3">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Vector DB Backend</label>
                <select
                  value={localData.backend || 'Chroma DB'}
                  onChange={(e) => setLocalData(d => ({ ...d, backend: e.target.value }))}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-lg px-3 py-2 text-white outline-none"
                >
                  <option>Chroma DB</option>
                  <option>Pinecone</option>
                  <option>Weaviate</option>
                  <option>FAISS</option>
                  <option>Qdrant</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Top-K Retrieval</label>
                <input
                  type="number"
                  min="1"
                  max="50"
                  value={localData.top_k || 5}
                  onChange={(e) => setLocalData(d => ({ ...d, top_k: parseInt(e.target.value) || 5 }))}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-lg px-3 py-2 text-white outline-none font-mono"
                />
              </div>
            </div>
          )}

          {/* Document Q&A Node */}
          {node.type === 'document_qa' && (
            <div className="space-y-3">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Document Filename</label>
                <input
                  type="text"
                  value={localData.filename || ''}
                  onChange={(e) => setLocalData(d => ({ ...d, filename: e.target.value }))}
                  placeholder="report.pdf"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-teal-500 rounded-lg px-3 py-2 text-white outline-none font-mono"
                />
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Document Format</label>
                <select
                  value={localData.format || 'PDF'}
                  onChange={(e) => setLocalData(d => ({ ...d, format: e.target.value }))}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-teal-500 rounded-lg px-3 py-2 text-white outline-none"
                >
                  <option>PDF</option>
                  <option>TXT</option>
                  <option>DOCX</option>
                  <option>CSV</option>
                  <option>Markdown</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Search Mode</label>
                <select
                  value={localData.mode || 'Embedding Search'}
                  onChange={(e) => setLocalData(d => ({ ...d, mode: e.target.value }))}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-teal-500 rounded-lg px-3 py-2 text-white outline-none"
                >
                  <option>Embedding Search</option>
                  <option>Full Text</option>
                  <option>Hybrid</option>
                </select>
              </div>
            </div>
          )}

          {/* Translation Node */}
          {node.type === 'translation' && (
            <div className="space-y-3">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Source Language</label>
                <select
                  value={localData.source_lang || 'Auto'}
                  onChange={(e) => setLocalData(d => ({ ...d, source_lang: e.target.value }))}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-pink-500 rounded-lg px-3 py-2 text-white outline-none"
                >
                  <option>Auto</option>
                  <option>English</option>
                  <option>Spanish</option>
                  <option>French</option>
                  <option>German</option>
                  <option>Japanese</option>
                  <option>Chinese</option>
                  <option>Hindi</option>
                  <option>Arabic</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Target Language</label>
                <select
                  value={localData.target_lang || 'Spanish'}
                  onChange={(e) => setLocalData(d => ({ ...d, target_lang: e.target.value }))}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-pink-500 rounded-lg px-3 py-2 text-white outline-none"
                >
                  <option>Spanish</option>
                  <option>French</option>
                  <option>German</option>
                  <option>Japanese</option>
                  <option>Chinese</option>
                  <option>Hindi</option>
                  <option>Arabic</option>
                  <option>Portuguese</option>
                  <option>Russian</option>
                  <option>Korean</option>
                  <option>Italian</option>
                  <option>Dutch</option>
                </select>
              </div>
            </div>
          )}

          {/* Temperature Slider */}
          {(node.type === 'agent' || node.type === 'model' || node.type === 'llm_core') && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-slate-300 font-semibold">Creativity / Temperature</label>
                <span className="text-indigo-400 font-mono">{temperature}</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={temperature}
                onChange={(e) => setTemperature(e.target.value)}
                className="w-full accent-indigo-500 cursor-pointer"
              />
            </div>
          )}

          {/* Enabled Tools */}
          {node.type === 'agent' && (
            <div>
              <label className="block text-slate-300 font-semibold mb-2">
                Equipped Tools
              </label>
              <div className="grid grid-cols-1 gap-2">
                {AVAILABLE_TOOLS.map((tool) => {
                  const isChecked = selectedTools.includes(tool.id);
                  return (
                    <div
                      key={tool.id}
                      onClick={() => toggleTool(tool.id)}
                      className={`flex items-center justify-between p-2.5 rounded-lg border cursor-pointer transition ${
                        isChecked
                          ? 'border-indigo-500 bg-indigo-950/40 text-white'
                          : 'border-slate-800 bg-slate-950/40 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      <div>
                        <p className="font-semibold">{tool.name}</p>
                        <p className="text-[10px] text-slate-500">{tool.desc}</p>
                      </div>
                      <div className={`w-4 h-4 rounded border flex items-center justify-center ${
                        isChecked ? 'bg-indigo-500 border-indigo-500' : 'border-slate-700'
                      }`}>
                        {isChecked && <Check size={12} className="text-white" />}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 flex items-center justify-between bg-slate-950/50">
          <button
            onClick={() => {
              if (onDeleteNode) onDeleteNode(node.id);
              onClose();
            }}
            className="px-3 py-1.5 text-xs font-semibold text-rose-400 hover:text-white hover:bg-rose-600/80 border border-rose-500/30 rounded-lg transition"
          >
            Delete Node
          </button>
          <div className="flex space-x-2">
            <button
              onClick={onClose}
              className="px-4 py-1.5 text-xs font-semibold text-slate-400 hover:text-white transition"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg shadow-md transition"
            >
              Apply Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
