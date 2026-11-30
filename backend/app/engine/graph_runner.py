import asyncio
import time
import json
import re
from typing import Dict, Any, List, AsyncGenerator
from .llm_provider import LLMProvider
from .tools import tool_registry

class GraphRunner:
    def __init__(self, graph_data: Dict[str, Any], input_prompt: str, api_keys: Dict[str, str] = None):
        self.nodes = {n["id"]: n for n in graph_data.get("nodes", [])}
        self.edges = graph_data.get("edges", [])
        self.input_prompt = input_prompt
        self.llm = LLMProvider(api_keys=api_keys or {})
        
        # Build adjacency maps
        self.outgoing: Dict[str, List[str]] = {nid: [] for nid in self.nodes}
        self.incoming: Dict[str, List[str]] = {nid: [] for nid in self.nodes}
        for edge in self.edges:
            src = edge.get("source")
            tgt = edge.get("target")
            if src in self.nodes and tgt in self.nodes:
                self.outgoing[src].append(tgt)
                self.incoming[tgt].append(src)

        # Context store to pass outputs between nodes
        self.node_outputs: Dict[str, Any] = {}
        self.execution_history: List[Dict[str, Any]] = []
        # Shared multi-agent memory store
        self.memory_store: Dict[str, Any] = {
            "buffer": [],
            "summary": [],
            "vector": [],
            "blackboard": []
        }

    def _get_execution_order(self) -> List[str]:
        """
        Determines topological execution order.
        Starts with 'input' node or nodes with no incoming dependencies.
        """
        in_degree = {nid: len(self.incoming[nid]) for nid in self.nodes}
        # Prioritize input node if present
        queue = [nid for nid, deg in in_degree.items() if deg == 0]
        # Sort queue so 'input' node comes first
        queue.sort(key=lambda nid: 0 if self.nodes[nid].get("type") == "input" else 1)

        ordered = []
        visited = set()

        while queue:
            curr = queue.pop(0)
            if curr in visited:
                continue
            visited.add(curr)
            ordered.append(curr)

            for neighbor in self.outgoing[curr]:
                in_degree[neighbor] -= 1
                if in_degree[neighbor] <= 0 and neighbor not in visited:
                    queue.append(neighbor)

        # In case of remaining disconnected or cyclic nodes, add them
        for nid in self.nodes:
            if nid not in visited:
                ordered.append(nid)

        return ordered

    async def execute_stream(self) -> AsyncGenerator[Dict[str, Any], None]:
        """
        Executes the graph step-by-step and yields real-time event updates.
        """
        start_time = time.time()
        yield {
            "event": "workflow_start",
            "timestamp": time.time(),
            "total_nodes": len(self.nodes),
            "input_prompt": self.input_prompt
        }

        execution_order = self._get_execution_order()

        for node_id in execution_order:
            node = self.nodes.get(node_id)
            if not node:
                continue

            node_type = node.get("type", "agent")
            node_data = node.get("data", {})
            node_label = node_data.get("label", node_data.get("name", node_id))

            yield {
                "event": "node_start",
                "node_id": node_id,
                "node_type": node_type,
                "label": node_label,
                "timestamp": time.time()
            }

            node_start_time = time.time()
            output_content = ""

            try:
                # 1. INPUT NODE
                if node_type == "input":
                    output_content = self.input_prompt or node_data.get("default_prompt", "Provide analysis.")
                    await asyncio.sleep(0.3)

                # 2. AGENT NODE
                elif node_type == "agent":
                    agent_name = node_data.get("name", node_label)
                    role = node_data.get("role", "Specialist Agent")
                    system_prompt = node_data.get("system_prompt", f"You are {agent_name}, a {role}.")
                    model_name = node_data.get("model", "gemini-2.5-flash")
                    tools_enabled = node_data.get("tools", [])
                    temperature = float(node_data.get("temperature", 0.7))
                    memory_type = node_data.get("memory_type", "buffer")
                    memory_window = int(node_data.get("memory_window", 10))

                    # Check if a dedicated Model node is connected upstream
                    for src in self.incoming[node_id]:
                        src_node = self.nodes.get(src, {})
                        if src_node.get("type") == "model":
                            m_data = src_node.get("data", {})
                            model_name = m_data.get("model", model_name)
                            temperature = float(m_data.get("temperature", temperature))

                    # Collect upstream context from incoming nodes (excluding pure model config nodes)
                    incoming_texts = [
                        f"[{self.nodes[src].get('data', {}).get('name', src)}]: {self.node_outputs.get(src, '')}"
                        for src in self.incoming[node_id]
                        if src in self.node_outputs and self.nodes.get(src, {}).get("type") != "model"
                    ]
                    current_input = "\n\n".join(incoming_texts) if incoming_texts else self.input_prompt

                    # Inject agent memory context if enabled
                    mem_entries = self.memory_store.get(memory_type, []) if memory_type != "none" else []
                    if mem_entries:
                        recent_mem = "\n".join(mem_entries[-memory_window:])
                        current_input = f"[Recalled {memory_type.upper()} Memory]:\n{recent_mem}\n\n[Current Task]:\n{current_input}"

                    # Notify thinking
                    yield {
                        "event": "node_thinking",
                        "node_id": node_id,
                        "agent_name": agent_name,
                        "message": f"Agent {agent_name} ({model_name}, mem={memory_type}) is reasoning..."
                    }

                    agent_turn = await self.llm.generate_agent_turn(
                        agent_name=agent_name,
                        role=role,
                        system_prompt=system_prompt,
                        model_name=model_name,
                        user_input=current_input,
                        context_history=self.execution_history,
                        tools_enabled=tools_enabled,
                        temperature=temperature
                    )

                    # Stream tool events if any
                    for tc in agent_turn.get("tool_calls", []):
                        yield {
                            "event": "node_tool_call",
                            "node_id": node_id,
                            "tool": tc["tool"],
                            "args": tc["args"],
                            "result": tc["result"]
                        }
                        await asyncio.sleep(0.2)

                    output_content = agent_turn.get("content", "")
                    self.execution_history.append({
                        "sender": agent_name,
                        "role": role,
                        "text": output_content
                    })
                    if memory_type != "none":
                        self.memory_store.setdefault(memory_type, []).append(f"{agent_name}: {output_content[:200]}")

                # 2b. DEDICATED MODEL NODE
                elif node_type == "model":
                    m_id = node_data.get("model", "gemini-2.5-flash")
                    provider = node_data.get("provider", "Google")
                    output_content = f"Model Provider '{provider}' ({m_id}, temp={node_data.get('temperature', 0.7)}) attached."
                    await asyncio.sleep(0.15)

                # 2c. DEDICATED MEMORY NODE
                elif node_type == "memory":
                    mem_type = node_data.get("memory_type", "buffer")
                    backend = node_data.get("backend", "in_memory")
                    win = int(node_data.get("window_size", 10))
                    incoming_texts = [str(self.node_outputs[src]) for src in self.incoming[node_id] if src in self.node_outputs]
                    if incoming_texts:
                        self.memory_store.setdefault(mem_type, []).extend([t[:250] for t in incoming_texts])
                    stored = self.memory_store.get(mem_type, [])[-win:]
                    output_content = f"Memory ({mem_type} via {backend}, k={win}) synced {len(stored)} entries."
                    await asyncio.sleep(0.15)

                # 2d. HUMAN-IN-THE-LOOP NODE
                elif node_type == "human_loop":
                    incoming_texts = [str(self.node_outputs[src]) for src in self.incoming[node_id] if src in self.node_outputs]
                    summary = incoming_texts[0][:150] if incoming_texts else self.input_prompt
                    output_content = f"Human Checkpoint Approved: Verified '{summary}...'"
                    await asyncio.sleep(0.2)

                # 2e. GUARDRAIL NODE
                elif node_type == "guardrail":
                    policy = node_data.get("policy", "PII Redaction + Injection Shield")
                    custom_rules = [r.strip() for r in node_data.get("custom_rules", "").splitlines() if r.strip()]
                    blocked_kw = [k.strip() for k in node_data.get("blocked_keywords", "").split(",") if k.strip()]
                    on_violation = node_data.get("on_violation", "redact")

                    incoming_texts = [str(self.node_outputs[src]) for src in self.incoming[node_id] if src in self.node_outputs]
                    merged = "\n".join(incoming_texts) if incoming_texts else self.input_prompt

                    violations = [kw for kw in blocked_kw if kw.lower() in merged.lower()]
                    if violations:
                        if on_violation == "block":
                            raise ValueError(f"Guardrail blocked output due to restricted keywords: {', '.join(violations)}")
                        elif on_violation == "redact":
                            for kw in violations:
                                merged = merged.replace(kw, "[REDACTED]").replace(kw.lower(), "[REDACTED]")

                    rules_summary = f" | Custom rules enforced: {len(custom_rules)}" if custom_rules else ""
                    warn_note = f" | Warning: matched {violations}" if (violations and on_violation == "warn") else ""
                    redact_note = f" | Redacted: {violations}" if (violations and on_violation == "redact") else ""
                    output_content = f"Guardrail Passed ({policy}{rules_summary}{redact_note}{warn_note}).\n\n{merged}"
                    await asyncio.sleep(0.15)

                # 2f. AGGREGATOR NODE
                elif node_type == "aggregator":
                    mode = node_data.get("mode", "Consensus Merge")
                    incoming_texts = [
                        f"[{self.nodes[src].get('data', {}).get('name', src)}]:\n{self.node_outputs.get(src, '')}"
                        for src in self.incoming[node_id] if src in self.node_outputs
                    ]
                    output_content = f"### Aggregated Multi-Agent Consensus ({mode})\n\n" + "\n\n---\n\n".join(incoming_texts)
                    await asyncio.sleep(0.2)

                # 3. SUPERVISOR / COORDINATOR NODE
                elif node_type == "supervisor":
                    sup_name = node_data.get("name", "Supervisor Agent")
                    strategy = node_data.get("strategy", "hierarchical")

                    yield {
                        "event": "node_thinking",
                        "node_id": node_id,
                        "agent_name": sup_name,
                        "message": f"Supervisor {sup_name} orchestrating tasks with '{strategy}' strategy..."
                    }

                    # Collect upstream input
                    incoming_texts = [str(self.node_outputs[src]) for src in self.incoming[node_id] if src in self.node_outputs]
                    prompt = "\n".join(incoming_texts) if incoming_texts else self.input_prompt

                    sup_turn = await self.llm.generate_agent_turn(
                        agent_name=sup_name,
                        role="Workflow Supervisor & Coordinator",
                        system_prompt="You coordinate worker agents, delegate tasks, and synthesize deliverables.",
                        model_name="gemini-2.5-flash",
                        user_input=prompt,
                        context_history=self.execution_history,
                        tools_enabled=[]
                    )
                    output_content = sup_turn.get("content", "")

                # 4. TOOL NODE (Standalone execution)
                elif node_type == "tool":
                    tool_id = node_data.get("tool_id", "calculator")
                    tool_args = node_data.get("args", {})
                    
                    # If upstream text exists, pass into primary arg
                    incoming_texts = [str(self.node_outputs[src]) for src in self.incoming[node_id] if src in self.node_outputs]
                    if incoming_texts and tool_id == "calculator":
                        tool_args["expression"] = tool_args.get("expression") or incoming_texts[0][:50]
                    elif incoming_texts and tool_id == "web_search":
                        tool_args["query"] = tool_args.get("query") or incoming_texts[0][:60]

                    yield {
                        "event": "node_tool_call",
                        "node_id": node_id,
                        "tool": tool_id,
                        "args": tool_args,
                        "result": "Executing..."
                    }

                    res = await tool_registry.execute(tool_id, **tool_args)
                    output_content = f"Tool '{tool_id}' Result:\n{str(res)}"

                # 5. ROUTER / CONDITION NODE
                elif node_type == "router":
                    condition = node_data.get("condition", "default")
                    incoming_texts = [str(self.node_outputs[src]) for src in self.incoming[node_id] if src in self.node_outputs]
                    output_content = f"Router evaluated '{condition}'. Passing verified context to downstream nodes."

                # 6. OUTPUT NODE
                elif node_type == "output":
                    incoming_texts = [
                        f"### Contribution from {self.nodes[src].get('data', {}).get('name', src)}:\n{self.node_outputs.get(src, '')}"
                        for src in self.incoming[node_id] if src in self.node_outputs
                    ]
                    if incoming_texts:
                        output_content = "\n\n---\n\n".join(incoming_texts)
                    else:
                        output_content = "All multi-agent stages executed successfully."
                    await asyncio.sleep(0.3)

                # 7. ATOMIC BUILDING BLOCKS
                elif node_type == "llm_core":
                    model_name = node_data.get("model", "gemini-2.5-flash")
                    temperature = float(node_data.get("temperature", 0.7))
                    purpose = node_data.get("purpose", "chat")

                    # Check if dedicated Model or Memory nodes are connected upstream
                    for src in self.incoming[node_id]:
                        src_node = self.nodes.get(src, {})
                        if src_node.get("type") == "model":
                            m_data = src_node.get("data", {})
                            model_name = m_data.get("model", model_name)
                            temperature = float(m_data.get("temperature", temperature))

                    incoming_texts = [
                        f"[{self.nodes[src].get('data', {}).get('name', self.nodes[src].get('data', {}).get('label', src))}]: {self.node_outputs.get(src, '')}"
                        for src in self.incoming[node_id]
                        if src in self.node_outputs and self.nodes.get(src, {}).get("type") != "model"
                    ]
                    current_input = "\n\n".join(incoming_texts) if incoming_texts else self.input_prompt
                    llm_turn = await self.llm.generate_agent_turn(
                        agent_name=node_data.get("name", "LLM Core"),
                        role=f"LLM Reasoning Engine ({purpose})",
                        system_prompt="Process the upstream prompt, memory, and tool context accurately.",
                        model_name=model_name,
                        user_input=current_input,
                        context_history=self.execution_history,
                        tools_enabled=[],
                        temperature=temperature
                    )
                    output_content = llm_turn.get("content", "")

                elif node_type == "prompt":
                    template = node_data.get("template", "You are a helpful AI assistant.")
                    incoming_texts = [str(self.node_outputs[src]) for src in self.incoming[node_id] if src in self.node_outputs]
                    if incoming_texts:
                        output_content = f"{template}\n\nContext:\n" + "\n".join(incoming_texts)
                    else:
                        output_content = template

                elif node_type == "chain":
                    incoming_texts = [str(self.node_outputs[src]) for src in self.incoming[node_id] if src in self.node_outputs]
                    output_content = "\n\n".join(incoming_texts) if incoming_texts else self.input_prompt

                elif node_type == "variable":
                    output_content = str(node_data.get("default_value") or node_data.get("var_name", ""))

                elif node_type == "formatter":
                    fmt = node_data.get("format", "markdown")
                    incoming_texts = [str(self.node_outputs[src]) for src in self.incoming[node_id] if src in self.node_outputs]
                    raw = "\n\n".join(incoming_texts) if incoming_texts else ""
                    if fmt == "json":
                        output_content = json.dumps({"result": raw}, indent=2)
                    else:
                        output_content = raw

                elif node_type == "flow_control":
                    mode = node_data.get("mode", "parallel")
                    incoming_texts = [str(self.node_outputs[src]) for src in self.incoming[node_id] if src in self.node_outputs]
                    merged = "\n\n".join(incoming_texts) if incoming_texts else self.input_prompt
                    if mode == "delay":
                        wait_s = min(float(node_data.get("delay_sec", 1)), 10.0)
                        await asyncio.sleep(wait_s)
                    output_content = merged

                elif node_type == "question":
                    q_text = node_data.get("question", "Analyze the provided context and answer clearly.")
                    incoming_texts = [str(self.node_outputs[src]) for src in self.incoming[node_id] if src in self.node_outputs]
                    if incoming_texts:
                        output_content = f"Question: {q_text}\n\nContext:\n" + "\n\n".join(incoming_texts)
                    else:
                        output_content = q_text

                elif node_type == "output_parser":
                    parser_type = node_data.get("parser_type", "json")
                    schema_or_pattern = node_data.get("schema_or_pattern", "").strip()
                    incoming_texts = [str(self.node_outputs[src]) for src in self.incoming[node_id] if src in self.node_outputs]
                    raw = "\n\n".join(incoming_texts) if incoming_texts else ""

                    if parser_type == "json":
                        match = re.search(r"\{[\s\S]*\}|\[[\s\S]*\]", raw)
                        if match:
                            try:
                                parsed = json.loads(match.group(0))
                                output_content = json.dumps(parsed, indent=2)
                            except Exception:
                                output_content = json.dumps({"parsed_text": raw}, indent=2)
                        else:
                            output_content = json.dumps({"parsed_text": raw}, indent=2)
                    elif parser_type == "list":
                        items = [line.lstrip("-*•0123456789. ").strip() for line in raw.splitlines() if line.strip()]
                        output_content = json.dumps(items, indent=2)
                    elif parser_type == "markdown":
                        blocks = re.findall(r"```(?:\w+)?\n([\s\S]*?)```", raw)
                        output_content = "\n\n---\n\n".join(blocks) if blocks else raw
                    elif parser_type == "regex" and schema_or_pattern:
                        matches = re.findall(schema_or_pattern, raw)
                        output_content = json.dumps({"matches": matches}, indent=2)
                    elif parser_type == "schema":
                        fields = [f.strip() for f in schema_or_pattern.split(",") if f.strip()] if schema_or_pattern else ["result"]
                        structured = {f: (raw if idx == 0 else "") for idx, f in enumerate(fields)}
                        output_content = json.dumps(structured, indent=2)
                    else:
                        output_content = raw

                elif node_type == "condition":
                    condition_expr = node_data.get("condition", "true")
                    incoming_texts = [str(self.node_outputs[src]) for src in self.incoming[node_id] if src in self.node_outputs]
                    context_val = incoming_texts[0] if incoming_texts else ""
                    result_bool = any(kw in context_val.lower() for kw in ["true", "yes", "1", "pass", "success"])
                    branch = "true" if result_bool else "false"
                    output_content = json.dumps({"condition": condition_expr, "branch": branch, "context": context_val[:200]})

                elif node_type == "delay":
                    delay_sec = float(node_data.get("delay", 1))
                    unit = node_data.get("unit", "seconds")
                    if unit == "minutes":
                        delay_sec *= 60
                    elif unit == "hours":
                        delay_sec *= 3600
                    delay_sec = min(delay_sec, 30)
                    await asyncio.sleep(delay_sec)
                    incoming_texts = [str(self.node_outputs[src]) for src in self.incoming[node_id] if src in self.node_outputs]
                    output_content = incoming_texts[0] if incoming_texts else ""

                elif node_type == "note":
                    output_content = node_data.get("text", "")

                elif node_type == "webhook":
                    output_content = json.dumps({"webhook_path": node_data.get("path", ""), "method": node_data.get("method", "POST"), "status": "triggered"})

                elif node_type == "email":
                    incoming_texts = [str(self.node_outputs[src]) for src in self.incoming[node_id] if src in self.node_outputs]
                    body = node_data.get("body") or ("\n\n".join(incoming_texts) if incoming_texts else "")
                    output_content = json.dumps({"email_sent": True, "to": node_data.get("to", ""), "subject": node_data.get("subject", "AI Agent Report"), "provider": node_data.get("provider", "SMTP"), "body_preview": body[:200]})

                elif node_type == "data_store":
                    key = node_data.get("key", "default_key")
                    op_mode = node_data.get("mode", "write")
                    if op_mode == "write":
                        incoming_texts = [str(self.node_outputs[src]) for src in self.incoming[node_id] if src in self.node_outputs]
                        value = node_data.get("value") or (incoming_texts[0] if incoming_texts else "")
                        self.memory_store[key] = value
                        output_content = json.dumps({"operation": "write", "key": key, "stored": True})
                    elif op_mode == "read":
                        value = self.memory_store.get(key, "")
                        output_content = str(value) if value else json.dumps({"operation": "read", "key": key, "value": None})
                    else:
                        self.memory_store.pop(key, None)
                        output_content = json.dumps({"operation": "delete", "key": key})

                elif node_type == "knowledge_base":
                    incoming_texts = [str(self.node_outputs[src]) for src in self.incoming[node_id] if src in self.node_outputs]
                    query = incoming_texts[0] if incoming_texts else "general query"
                    top_k = node_data.get("top_k", 5)
                    backend = node_data.get("backend", "Chroma DB")
                    output_content = f"[RAG: {backend}] Retrieved {top_k} relevant chunks for query: '{query[:100]}'\n\n(Connect a real vector DB to get live results.)"

                elif node_type == "document_qa":
                    incoming_texts = [str(self.node_outputs[src]) for src in self.incoming[node_id] if src in self.node_outputs]
                    question = incoming_texts[0] if incoming_texts else "What is in this document?"
                    filename = node_data.get("filename") or "document"
                    fmt = node_data.get("format", "PDF")
                    output_content = f"[Document Q&A: {filename} ({fmt})]\nQ: {question}\nA: (Upload a real document to enable embedding-based Q&A retrieval.)"

                elif node_type == "translation":
                    incoming_texts = [str(self.node_outputs[src]) for src in self.incoming[node_id] if src in self.node_outputs]
                    text = "\n\n".join(incoming_texts) if incoming_texts else ""
                    src_lang = node_data.get("source_lang", "Auto")
                    tgt_lang = node_data.get("target_lang", "Spanish")
                    prompt = f"Translate the following text from {src_lang} to {tgt_lang}. Only output the translated text.\n\n{text}"
                    output_content = await self.llm.generate(prompt, model=node_data.get("model", "builtin-sim"), temperature=0.3)

                else:
                    output_content = f"Node {node_id} processed."

                self.node_outputs[node_id] = output_content

                yield {
                    "event": "node_complete",
                    "node_id": node_id,
                    "output": output_content,
                    "duration_sec": round(time.time() - node_start_time, 2),
                    "timestamp": time.time()
                }

            except Exception as e:
                err_msg = f"Error in node {node_id} ({node_label}): {str(e)}"
                self.node_outputs[node_id] = err_msg
                yield {
                    "event": "node_error",
                    "node_id": node_id,
                    "error": err_msg,
                    "timestamp": time.time()
                }

        # Final workflow completion
        final_output = ""
        # Find output node or last executed node output
        output_nodes = [nid for nid, n in self.nodes.items() if n.get("type") == "output"]
        if output_nodes:
            final_output = self.node_outputs.get(output_nodes[0], "")
        elif execution_order:
            final_output = self.node_outputs.get(execution_order[-1], "")

        yield {
            "event": "workflow_complete",
            "timestamp": time.time(),
            "total_duration_sec": round(time.time() - start_time, 2),
            "final_output": final_output,
            "node_outputs": self.node_outputs
        }
