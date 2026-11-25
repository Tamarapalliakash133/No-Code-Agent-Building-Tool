"""
Pre-configured, high-value multi-agent workflow templates for the drag-and-drop canvas.
"""

PRESET_TEMPLATES = [
    {
        "id": "template_supervisor_team",
        "name": "Supervisor + Specialist Agents",
        "description": "Hierarchical multi-agent team with an Executive Supervisor orchestrating a Research Specialist, a Senior Python Coder, and a QA Reviewer.",
        "category": "Hierarchical",
        "graph_data": {
            "nodes": [
                {
                    "id": "node_input",
                    "type": "input",
                    "position": {"x": 50, "y": 250},
                    "data": {"label": "User Goal Input", "placeholder": "Describe what you want the multi-agent team to accomplish..."}
                },
                {
                    "id": "node_supervisor",
                    "type": "supervisor",
                    "position": {"x": 350, "y": 250},
                    "data": {
                        "name": "Executive Supervisor",
                        "role": "Chief Orchestrator",
                        "strategy": "Hierarchical Delegation",
                        "system_prompt": "You break down high-level requests, delegate to Researcher, Coder, and Reviewer, and synthesize final delivery."
                    }
                },
                {
                    "id": "node_researcher",
                    "type": "agent",
                    "position": {"x": 700, "y": 80},
                    "data": {
                        "name": "Research Analyst",
                        "role": "Information & Domain Specialist",
                        "model": "gemini-2.5-flash",
                        "system_prompt": "Conduct deep analysis, identify core requirements, and gather technical specifications.",
                        "tools": ["web_search", "text_summarizer"],
                        "temperature": 0.4
                    }
                },
                {
                    "id": "node_coder",
                    "type": "agent",
                    "position": {"x": 700, "y": 250},
                    "data": {
                        "name": "Senior Python Architect",
                        "role": "Software Engineer",
                        "model": "gemini-2.5-flash",
                        "system_prompt": "Implement robust, production-grade Python solutions adhering to best practices.",
                        "tools": ["python_interpreter", "calculator"],
                        "temperature": 0.2
                    }
                },
                {
                    "id": "node_reviewer",
                    "type": "agent",
                    "position": {"x": 700, "y": 420},
                    "data": {
                        "name": "QA & Security Auditor",
                        "role": "Quality Assurance",
                        "model": "gemini-2.5-flash",
                        "system_prompt": "Verify logic, security, correctness, and edge-cases.",
                        "tools": ["calculator"],
                        "temperature": 0.1
                    }
                },
                {
                    "id": "node_output",
                    "type": "output",
                    "position": {"x": 1050, "y": 250},
                    "data": {"label": "Synthesized Delivery"}
                }
            ],
            "edges": [
                {"id": "e1", "source": "node_input", "target": "node_supervisor"},
                {"id": "e2", "source": "node_supervisor", "target": "node_researcher"},
                {"id": "e3", "source": "node_supervisor", "target": "node_coder"},
                {"id": "e4", "source": "node_supervisor", "target": "node_reviewer"},
                {"id": "e5", "source": "node_researcher", "target": "node_output"},
                {"id": "e6", "source": "node_coder", "target": "node_output"},
                {"id": "e7", "source": "node_reviewer", "target": "node_output"}
            ]
        }
    },
    {
        "id": "template_research_pipeline",
        "name": "Sequential Research & Content Pipeline",
        "description": "Linear pipeline chaining Web Investigator -> Insight Synthesizer -> Technical Copywriter -> Polish & Delivery.",
        "category": "Sequential",
        "graph_data": {
            "nodes": [
                {
                    "id": "node_input",
                    "type": "input",
                    "position": {"x": 60, "y": 200},
                    "data": {"label": "Topic / Research Prompt"}
                },
                {
                    "id": "node_investigator",
                    "type": "agent",
                    "position": {"x": 340, "y": 200},
                    "data": {
                        "name": "Web Investigator",
                        "role": "Information Gathering",
                        "model": "gemini-2.5-flash",
                        "system_prompt": "Search current information, fact-check, and outline technical findings.",
                        "tools": ["web_search"],
                        "temperature": 0.5
                    }
                },
                {
                    "id": "node_synthesizer",
                    "type": "agent",
                    "position": {"x": 640, "y": 200},
                    "data": {
                        "name": "Insight Synthesizer",
                        "role": "Data distillation",
                        "model": "gemini-2.5-flash",
                        "system_prompt": "Structure findings into clear takeaways and metrics.",
                        "tools": ["text_summarizer", "calculator"],
                        "temperature": 0.3
                    }
                },
                {
                    "id": "node_output",
                    "type": "output",
                    "position": {"x": 940, "y": 200},
                    "data": {"label": "Final Publication"}
                }
            ],
            "edges": [
                {"id": "e1", "source": "node_input", "target": "node_investigator"},
                {"id": "e2", "source": "node_investigator", "target": "node_synthesizer"},
                {"id": "e3", "source": "node_synthesizer", "target": "node_output"}
            ]
        }
    },
    {
        "id": "template_tool_react",
        "name": "Autonomous ReAct Agent with Tools",
        "description": "Autonomous reasoning loop with Calculator, Live Web Search, and Python Sandbox integration.",
        "category": "Autonomous",
        "graph_data": {
            "nodes": [
                {
                    "id": "node_input",
                    "type": "input",
                    "position": {"x": 80, "y": 220},
                    "data": {"label": "User Problem Prompt"}
                },
                {
                    "id": "node_react_agent",
                    "type": "agent",
                    "position": {"x": 420, "y": 220},
                    "data": {
                        "name": "Autonomous Problem Solver",
                        "role": "ReAct Reasoning Agent",
                        "model": "gemini-2.5-flash",
                        "system_prompt": "Think step-by-step. Use Python code execution and live search tools whenever needed.",
                        "tools": ["python_interpreter", "calculator", "web_search"],
                        "temperature": 0.2
                    }
                },
                {
                    "id": "node_output",
                    "type": "output",
                    "position": {"x": 780, "y": 220},
                    "data": {"label": "Verified Solution"}
                }
            ],
            "edges": [
                {"id": "e1", "source": "node_input", "target": "node_react_agent"},
                {"id": "e2", "source": "node_react_agent", "target": "node_output"}
            ]
        }
    },
    {
        "id": "template_atomic_research",
        "name": "Composable Research Agent (Atomic)",
        "description": "Build a custom Research Agent from atomic blocks: User Input -> Web Search Tool + System Prompt -> LLM Core -> Output Formatter -> Final Output.",
        "category": "Atomic / Composable",
        "graph_data": {
            "nodes": [
                {
                    "id": "node_input",
                    "type": "input",
                    "position": {"x": 40, "y": 220},
                    "data": {"label": "Research Topic", "default_prompt": "Summarize recent breakthroughs in multi-agent AI systems."}
                },
                {
                    "id": "node_search_tool",
                    "type": "tool",
                    "position": {"x": 400, "y": 90},
                    "data": {"tool_id": "web_search", "description": "Live Web Search"}
                },
                {
                    "id": "node_prompt",
                    "type": "prompt",
                    "position": {"x": 400, "y": 330},
                    "data": {
                        "name": "Research Instructions",
                        "role_tag": "instructions",
                        "template": "You are a Research Analyst. Synthesize the web search findings into key insights with citations."
                    }
                },
                {
                    "id": "node_llm",
                    "type": "llm_core",
                    "position": {"x": 760, "y": 220},
                    "data": {
                        "name": "LLM Reasoning Engine",
                        "model": "gemini-2.5-flash",
                        "temperature": 0.4,
                        "max_tokens": 4096,
                        "purpose": "reasoning"
                    }
                },
                {
                    "id": "node_formatter",
                    "type": "formatter",
                    "position": {"x": 1120, "y": 220},
                    "data": {"label": "Markdown Formatter", "format": "markdown"}
                },
                {
                    "id": "node_output",
                    "type": "output",
                    "position": {"x": 1480, "y": 220},
                    "data": {"label": "Research Brief"}
                }
            ],
            "edges": [
                {"id": "e1", "source": "node_input", "target": "node_search_tool"},
                {"id": "e2", "source": "node_input", "target": "node_prompt"},
                {"id": "e3", "source": "node_search_tool", "target": "node_llm"},
                {"id": "e4", "source": "node_prompt", "target": "node_llm"},
                {"id": "e5", "source": "node_llm", "target": "node_formatter"},
                {"id": "e6", "source": "node_formatter", "target": "node_output"}
            ]
        }
    }
]
