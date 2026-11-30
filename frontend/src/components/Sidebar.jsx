import React, { useState } from 'react';
import {
  Bot,
  MessageSquareText,
  ShieldCheck,
  Wrench,
  GitFork,
  CheckCheck,
  Search,
  X,
  Info,
  Cpu,
  Database,
  Brain,
  Layers,
  HardDrive,
  UserCheck,
  Globe,
  Terminal,
  Calculator,
  Webhook,
  ShieldAlert,
  GitMerge,
  Code2,
  FileSearch,
  Scale,
  Compass,
  PenTool,
  BarChart3,
  Clock,
  Radio,
  FileJson,
  Share2,
  Repeat,
  PenLine,
  Link2,
  Braces,
  FileCode,
  ChevronDown,
  ChevronRight,
  Rss,
  Link,
  Map,
  FileText,
  FileSpreadsheet,
  FolderOpen,
  Mail,
  MessageSquare,
  Phone,
  Image,
  Mic,
  Sparkles,
  Smile,
  Tag,
  Users,
  Zap,
  Filter,
  Lock,
  Activity,
  HelpCircle,
  ListOrdered,
  BookOpen
} from 'lucide-react';

const COMPONENT_GROUPS = [
  {
    group: 'Core Building Blocks (Atomic)',
    items: [
      {
        type: 'llm_core',
        label: 'LLM Core (Reasoning)',
        category: 'LLM Core',
        icon: Brain,
        color: 'text-sky-500 dark:text-sky-400',
        bgColor: 'bg-sky-500/15',
        borderColor: 'border-sky-500/30',
        description: 'Standalone LLM reasoning engine. Wire with Prompt & Tools to build a custom agent.',
        preset: { name: 'LLM Reasoning Engine', model: 'gemini-2.5-flash', temperature: 0.7, max_tokens: 4096, purpose: 'chat' }
      },
      {
        type: 'question',
        label: 'Ask LLM Question',
        category: 'Question',
        icon: HelpCircle,
        color: 'text-blue-500 dark:text-blue-400',
        bgColor: 'bg-blue-500/15',
        borderColor: 'border-blue-500/30',
        description: 'Write a specific question or query to ask a downstream LLM Core.',
        preset: { name: 'Ask LLM Question', question: 'Analyze the provided context and answer clearly.' }
      },
      {
        type: 'prompt',
        label: 'System Prompt / Instructions',
        category: 'Prompt',
        icon: PenLine,
        color: 'text-violet-500 dark:text-violet-400',
        bgColor: 'bg-violet-500/15',
        borderColor: 'border-violet-500/30',
        description: 'Defines persona, rules, and instructions injected into an LLM Core.',
        preset: { name: 'System Prompt', template: 'You are a domain specialist. Use attached tool outputs to answer accurately.', role_tag: 'instructions' }
      },
      {
        type: 'variable',
        label: 'Input Variable',
        category: 'Variable',
        icon: Braces,
        color: 'text-lime-600 dark:text-lime-400',
        bgColor: 'bg-lime-500/15',
        borderColor: 'border-lime-500/30',
        description: 'Key-value parameter or runtime variable fed into prompts or tools.',
        preset: { var_name: 'topic', var_type: 'string', default_value: '' }
      },
      {
        type: 'formatter',
        label: 'Output Formatter',
        category: 'Formatter',
        icon: FileCode,
        color: 'text-indigo-500 dark:text-indigo-400',
        bgColor: 'bg-indigo-500/15',
        borderColor: 'border-indigo-500/30',
        description: 'Transforms upstream LLM output into JSON, Markdown, CSV, or Plain Text.',
        preset: { label: 'Output Formatter', format: 'markdown' }
      },
      {
        type: 'chain',
        label: 'Chain / Pipe Connector',
        category: 'Chain',
        icon: Link2,
        color: 'text-slate-500 dark:text-slate-400',
        bgColor: 'bg-slate-500/15',
        borderColor: 'border-slate-500/30',
        description: 'Connects and transforms data between atomic nodes in a pipeline.',
        preset: { label: 'Chain Link', transform: 'pass-through' }
      }
    ]
  },
  {
    group: 'Output Parsers',
    items: [
      {
        type: 'output_parser',
        label: 'JSON Output Parser',
        category: 'JSON',
        icon: FileJson,
        color: 'text-teal-500 dark:text-teal-400',
        bgColor: 'bg-teal-500/15',
        borderColor: 'border-teal-500/30',
        description: 'Extracts and parses valid JSON objects from raw LLM responses.',
        preset: { name: 'JSON Output Parser', parser_type: 'json', schema_or_pattern: '' }
      },
      {
        type: 'output_parser',
        label: 'List / Array Parser',
        category: 'List',
        icon: ListOrdered,
        color: 'text-teal-500 dark:text-teal-400',
        bgColor: 'bg-teal-500/15',
        borderColor: 'border-teal-500/30',
        description: 'Parses bulleted or numbered LLM output into a clean JSON list.',
        preset: { name: 'List / Array Parser', parser_type: 'list', schema_or_pattern: '' }
      },
      {
        type: 'output_parser',
        label: 'Code / Markdown Extractor',
        category: 'Code',
        icon: FileCode,
        color: 'text-teal-500 dark:text-teal-400',
        bgColor: 'bg-teal-500/15',
        borderColor: 'border-teal-500/30',
        description: 'Extracts fenced code blocks or markdown sections from LLM output.',
        preset: { name: 'Code Block Extractor', parser_type: 'markdown', schema_or_pattern: '' }
      },
      {
        type: 'output_parser',
        label: 'Regex Output Parser',
        category: 'Regex',
        icon: Filter,
        color: 'text-teal-500 dark:text-teal-400',
        bgColor: 'bg-teal-500/15',
        borderColor: 'border-teal-500/30',
        description: 'Extracts matching patterns from LLM text using regular expressions.',
        preset: { name: 'Regex Output Parser', parser_type: 'regex', schema_or_pattern: '(\\d+)' }
      },
      {
        type: 'output_parser',
        label: 'Structured Schema Parser',
        category: 'Schema',
        icon: Braces,
        color: 'text-teal-500 dark:text-teal-400',
        bgColor: 'bg-teal-500/15',
        borderColor: 'border-teal-500/30',
        description: 'Maps LLM response into a structured key-value schema.',
        preset: { name: 'Structured Schema Parser', parser_type: 'schema', schema_or_pattern: 'summary, key_points, confidence' }
      }
    ]
  },
  {
    group: 'Pre-built Agents (Presets)',
    items: [
      {
        type: 'agent',
        label: 'Custom Blank Agent',
        category: 'Custom',
        icon: Bot,
        color: 'text-indigo-500 dark:text-indigo-400',
        bgColor: 'bg-indigo-500/15',
        borderColor: 'border-indigo-500/30',
        description: 'Configurable all-in-one agent node.',
        preset: { name: 'Custom Agent', role: 'Generalist', model: 'gemini-2.5-flash', memory_type: 'buffer', system_prompt: 'Assist the user with the assigned task.', tools: [], temperature: 0.7 }
      },
      {
        type: 'agent',
        label: 'Planner / Strategist',
        category: 'Planner',
        icon: Compass,
        color: 'text-indigo-500 dark:text-indigo-400',
        bgColor: 'bg-indigo-500/15',
        borderColor: 'border-indigo-500/30',
        description: 'Decomposes complex goals into ordered multi-agent task plans.',
        preset: { name: 'Task Planner Agent', role: 'Strategic Planner', model: 'gemini-2.5-pro', memory_type: 'buffer', system_prompt: 'Break down the user goal into clear, actionable sub-tasks.', tools: ['text_summarizer'], temperature: 0.3 }
      },
      {
        type: 'agent',
        label: 'Research Analyst',
        category: 'Research',
        icon: FileSearch,
        color: 'text-blue-500 dark:text-blue-400',
        bgColor: 'bg-blue-500/15',
        borderColor: 'border-blue-500/30',
        description: 'Gathers live facts, documentation, and structured research briefs.',
        preset: { name: 'Research Analyst', role: 'Research Specialist', model: 'gemini-2.5-flash', memory_type: 'vector', system_prompt: 'Search authoritative sources, verify facts, and compile structured findings.', tools: ['web_search', 'text_summarizer'], temperature: 0.4 }
      },
      {
        type: 'agent',
        label: 'Software Engineer',
        category: 'Coder',
        icon: Code2,
        color: 'text-emerald-500 dark:text-emerald-400',
        bgColor: 'bg-emerald-500/15',
        borderColor: 'border-emerald-500/30',
        description: 'Writes, tests, and debugs Python scripts and algorithms.',
        preset: { name: 'Senior Software Engineer', role: 'Coder & Architect', model: 'claude-3-7-sonnet', memory_type: 'buffer', system_prompt: 'Write clean, modular, production-ready code and validate it with Python.', tools: ['python_interpreter', 'calculator'], temperature: 0.2 }
      },
      {
        type: 'agent',
        label: 'Data Scientist',
        category: 'Analytics',
        icon: BarChart3,
        color: 'text-cyan-500 dark:text-cyan-400',
        bgColor: 'bg-cyan-500/15',
        borderColor: 'border-cyan-500/30',
        description: 'Runs quantitative analysis, SQL queries, and statistical models.',
        preset: { name: 'Data Scientist Agent', role: 'Quantitative Analyst', model: 'gemini-2.5-flash', memory_type: 'buffer', system_prompt: 'Analyze datasets quantitatively using Python and SQL tools.', tools: ['python_interpreter', 'sql_query', 'calculator'], temperature: 0.2 }
      },
      {
        type: 'agent',
        label: 'Content Synthesizer',
        category: 'Writer',
        icon: PenTool,
        color: 'text-violet-500 dark:text-violet-400',
        bgColor: 'bg-violet-500/15',
        borderColor: 'border-violet-500/30',
        description: 'Drafts executive summaries, reports, and polished documentation.',
        preset: { name: 'Technical Writer', role: 'Content Synthesizer', model: 'claude-3-7-sonnet', memory_type: 'summary', system_prompt: 'Synthesize technical findings into clear, well-structured reports.', tools: ['text_summarizer'], temperature: 0.6 }
      },
      {
        type: 'agent',
        label: 'Critic / QA Reviewer',
        category: 'Critic',
        icon: Scale,
        color: 'text-amber-500 dark:text-amber-400',
        bgColor: 'bg-amber-500/15',
        borderColor: 'border-amber-500/30',
        description: 'Audits outputs for logic errors, edge cases, and quality.',
        preset: { name: 'QA & Critic Agent', role: 'Quality Reviewer', model: 'gpt-4o', memory_type: 'blackboard', system_prompt: 'Critically inspect upstream outputs, identify flaws, and verify correctness.', tools: ['calculator'], temperature: 0.1 }
      },
      {
        type: 'agent',
        label: 'Summarizer Agent',
        category: 'Summary',
        icon: FileText,
        color: 'text-teal-500 dark:text-teal-400',
        bgColor: 'bg-teal-500/15',
        borderColor: 'border-teal-500/30',
        description: 'Condenses long multi-agent transcripts into concise takeaways.',
        preset: { name: 'Executive Summarizer', role: 'Summarizer', model: 'gemini-2.5-flash', memory_type: 'summary', system_prompt: 'Produce concise bulleted summaries of all upstream information.', tools: ['text_summarizer'], temperature: 0.3 }
      }
    ]
  },
  {
    group: 'Web & Internet Tools',
    items: [
      {
        type: 'tool',
        label: 'Web Search',
        category: 'Search',
        icon: Globe,
        color: 'text-amber-500 dark:text-amber-400',
        bgColor: 'bg-amber-500/15',
        borderColor: 'border-amber-500/30',
        description: 'Live internet search for current facts, news, and docs.',
        preset: { tool_id: 'web_search', description: 'Live Web Search' }
      },
      {
        type: 'tool',
        label: 'Browser / Web Scraper',
        category: 'Scraper',
        icon: FileSearch,
        color: 'text-amber-500 dark:text-amber-400',
        bgColor: 'bg-amber-500/15',
        borderColor: 'border-amber-500/30',
        description: 'Extracts clean text, tables, and metadata from web pages.',
        preset: { tool_id: 'http_request', description: 'Browser Web Scraper' }
      },
      {
        type: 'tool',
        label: 'RSS / News Feed',
        category: 'Feed',
        icon: Rss,
        color: 'text-amber-500 dark:text-amber-400',
        bgColor: 'bg-amber-500/15',
        borderColor: 'border-amber-500/30',
        description: 'Polls RSS/Atom feeds for real-time news and updates.',
        preset: { tool_id: 'web_search', description: 'RSS News Feed Reader' }
      },
      {
        type: 'tool',
        label: 'Link Extractor',
        category: 'Links',
        icon: Link,
        color: 'text-amber-500 dark:text-amber-400',
        bgColor: 'bg-amber-500/15',
        borderColor: 'border-amber-500/30',
        description: 'Parses and filters outbound hyperlinks from HTML pages.',
        preset: { tool_id: 'http_request', description: 'HTML Link Extractor' }
      },
      {
        type: 'tool',
        label: 'Sitemap Crawler',
        category: 'Crawler',
        icon: Map,
        color: 'text-amber-500 dark:text-amber-400',
        bgColor: 'bg-amber-500/15',
        borderColor: 'border-amber-500/30',
        description: 'Discovers all indexed URLs from a website sitemap.xml.',
        preset: { tool_id: 'http_request', description: 'Sitemap Crawler' }
      }
    ]
  },
  {
    group: 'Code & Compute Tools',
    items: [
      {
        type: 'tool',
        label: 'Python Sandbox',
        category: 'Python',
        icon: Terminal,
        color: 'text-amber-500 dark:text-amber-400',
        bgColor: 'bg-amber-500/15',
        borderColor: 'border-amber-500/30',
        description: 'Executes Python code in an isolated sandbox.',
        preset: { tool_id: 'python_interpreter', description: 'Python Code Sandbox' }
      },
      {
        type: 'tool',
        label: 'JavaScript Runner',
        category: 'JS',
        icon: Code2,
        color: 'text-amber-500 dark:text-amber-400',
        bgColor: 'bg-amber-500/15',
        borderColor: 'border-amber-500/30',
        description: 'Evaluates JavaScript/Node snippets for data processing.',
        preset: { tool_id: 'python_interpreter', description: 'JavaScript Runner' }
      },
      {
        type: 'tool',
        label: 'Bash Shell',
        category: 'Shell',
        icon: Terminal,
        color: 'text-amber-500 dark:text-amber-400',
        bgColor: 'bg-amber-500/15',
        borderColor: 'border-amber-500/30',
        description: 'Runs shell commands and system scripts.',
        preset: { tool_id: 'python_interpreter', description: 'Bash Shell Executor' }
      },
      {
        type: 'tool',
        label: 'Math Calculator',
        category: 'Math',
        icon: Calculator,
        color: 'text-amber-500 dark:text-amber-400',
        bgColor: 'bg-amber-500/15',
        borderColor: 'border-amber-500/30',
        description: 'Evaluates mathematical formulas and expressions safely.',
        preset: { tool_id: 'calculator', description: 'Safe Math Calculator' }
      },
      {
        type: 'tool',
        label: 'Regex / String Parser',
        category: 'Regex',
        icon: Filter,
        color: 'text-amber-500 dark:text-amber-400',
        bgColor: 'bg-amber-500/15',
        borderColor: 'border-amber-500/30',
        description: 'Extracts structured patterns from unstructured text.',
        preset: { tool_id: 'json_parser', description: 'Regex String Parser' }
      },
      {
        type: 'tool',
        label: 'SQL Database Query',
        category: 'SQL',
        icon: Database,
        color: 'text-amber-500 dark:text-amber-400',
        bgColor: 'bg-amber-500/15',
        borderColor: 'border-amber-500/30',
        description: 'Queries SQLite/PostgreSQL relational tables.',
        preset: { tool_id: 'sql_query', description: 'SQL Database Query' }
      },
      {
        type: 'tool',
        label: 'Data Transformer',
        category: 'ETL',
        icon: Zap,
        color: 'text-amber-500 dark:text-amber-400',
        bgColor: 'bg-amber-500/15',
        borderColor: 'border-amber-500/30',
        description: 'Maps, filters, and reshapes JSON/tabular datasets.',
        preset: { tool_id: 'json_parser', description: 'Data Transformer' }
      }
    ]
  },
  {
    group: 'Data & File Tools',
    items: [
      {
        type: 'tool',
        label: 'File Reader',
        category: 'File',
        icon: FolderOpen,
        color: 'text-amber-500 dark:text-amber-400',
        bgColor: 'bg-amber-500/15',
        borderColor: 'border-amber-500/30',
        description: 'Reads local text, markdown, or log files.',
        preset: { tool_id: 'document_loader', description: 'Local File Reader' }
      },
      {
        type: 'tool',
        label: 'PDF Parser',
        category: 'PDF',
        icon: FileText,
        color: 'text-amber-500 dark:text-amber-400',
        bgColor: 'bg-amber-500/15',
        borderColor: 'border-amber-500/30',
        description: 'Extracts text and tables from PDF documents.',
        preset: { tool_id: 'document_loader', description: 'PDF Document Parser' }
      },
      {
        type: 'tool',
        label: 'CSV / Excel Parser',
        category: 'CSV',
        icon: FileSpreadsheet,
        color: 'text-amber-500 dark:text-amber-400',
        bgColor: 'bg-amber-500/15',
        borderColor: 'border-amber-500/30',
        description: 'Parses CSV and Excel spreadsheets into structured rows.',
        preset: { tool_id: 'document_loader', description: 'CSV / Excel Parser' }
      },
      {
        type: 'tool',
        label: 'JSON Schema Parser',
        category: 'JSON',
        icon: FileJson,
        color: 'text-amber-500 dark:text-amber-400',
        bgColor: 'bg-amber-500/15',
        borderColor: 'border-amber-500/30',
        description: 'Validates and extracts fields from JSON payloads.',
        preset: { tool_id: 'json_parser', description: 'JSON Schema Parser' }
      },
      {
        type: 'tool',
        label: 'Document Chunker (RAG)',
        category: 'RAG',
        icon: Layers,
        color: 'text-amber-500 dark:text-amber-400',
        bgColor: 'bg-amber-500/15',
        borderColor: 'border-amber-500/30',
        description: 'Splits large documents into overlapping semantic chunks.',
        preset: { tool_id: 'document_loader', description: 'RAG Document Chunker' }
      },
      {
        type: 'tool',
        label: 'File Writer',
        category: 'Write',
        icon: PenTool,
        color: 'text-amber-500 dark:text-amber-400',
        bgColor: 'bg-amber-500/15',
        borderColor: 'border-amber-500/30',
        description: 'Writes generated reports or artifacts to disk.',
        preset: { tool_id: 'document_loader', description: 'File Writer' }
      }
    ]
  },
  {
    group: 'API & Integration Tools',
    items: [
      {
        type: 'tool',
        label: 'HTTP / REST API',
        category: 'REST',
        icon: Webhook,
        color: 'text-amber-500 dark:text-amber-400',
        bgColor: 'bg-amber-500/15',
        borderColor: 'border-amber-500/30',
        description: 'Sends GET/POST/PUT requests to external REST APIs.',
        preset: { tool_id: 'http_request', description: 'HTTP REST API Client' }
      },
      {
        type: 'tool',
        label: 'GraphQL Query',
        category: 'GraphQL',
        icon: Share2,
        color: 'text-amber-500 dark:text-amber-400',
        bgColor: 'bg-amber-500/15',
        borderColor: 'border-amber-500/30',
        description: 'Executes typed GraphQL queries and mutations.',
        preset: { tool_id: 'http_request', description: 'GraphQL Query Client' }
      },
      {
        type: 'tool',
        label: 'Email Sender',
        category: 'Email',
        icon: Mail,
        color: 'text-amber-500 dark:text-amber-400',
        bgColor: 'bg-amber-500/15',
        borderColor: 'border-amber-500/30',
        description: 'Dispatches formatted email notifications via SMTP/API.',
        preset: { tool_id: 'http_request', description: 'Email Sender' }
      },
      {
        type: 'tool',
        label: 'Slack Webhook',
        category: 'Slack',
        icon: MessageSquare,
        color: 'text-amber-500 dark:text-amber-400',
        bgColor: 'bg-amber-500/15',
        borderColor: 'border-amber-500/30',
        description: 'Posts agent updates and alerts to Slack channels.',
        preset: { tool_id: 'http_request', description: 'Slack Webhook' }
      },
      {
        type: 'tool',
        label: 'Discord Webhook',
        category: 'Discord',
        icon: MessageSquareText,
        color: 'text-amber-500 dark:text-amber-400',
        bgColor: 'bg-amber-500/15',
        borderColor: 'border-amber-500/30',
        description: 'Sends rich embeds and summaries to Discord.',
        preset: { tool_id: 'http_request', description: 'Discord Webhook' }
      },
      {
        type: 'tool',
        label: 'SMS (Twilio)',
        category: 'SMS',
        icon: Phone,
        color: 'text-amber-500 dark:text-amber-400',
        bgColor: 'bg-amber-500/15',
        borderColor: 'border-amber-500/30',
        description: 'Sends SMS alerts via Twilio API.',
        preset: { tool_id: 'http_request', description: 'Twilio SMS Sender' }
      }
    ]
  },
  {
    group: 'AI & ML Tools',
    items: [
      {
        type: 'tool',
        label: 'Image Analyzer (Vision)',
        category: 'Vision',
        icon: Image,
        color: 'text-amber-500 dark:text-amber-400',
        bgColor: 'bg-amber-500/15',
        borderColor: 'border-amber-500/30',
        description: 'Extracts descriptions, OCR, and objects from images.',
        preset: { tool_id: 'text_summarizer', description: 'Vision Image Analyzer' }
      },
      {
        type: 'tool',
        label: 'Audio Transcriber',
        category: 'Audio',
        icon: Mic,
        color: 'text-amber-500 dark:text-amber-400',
        bgColor: 'bg-amber-500/15',
        borderColor: 'border-amber-500/30',
        description: 'Transcribes speech to text using Whisper-compatible models.',
        preset: { tool_id: 'text_summarizer', description: 'Audio Transcriber' }
      },
      {
        type: 'tool',
        label: 'Text Embedder',
        category: 'Embed',
        icon: Sparkles,
        color: 'text-amber-500 dark:text-amber-400',
        bgColor: 'bg-amber-500/15',
        borderColor: 'border-amber-500/30',
        description: 'Generates dense vector embeddings for semantic search.',
        preset: { tool_id: 'document_loader', description: 'Text Vector Embedder' }
      },
      {
        type: 'tool',
        label: 'Sentiment Analyzer',
        category: 'NLP',
        icon: Smile,
        color: 'text-amber-500 dark:text-amber-400',
        bgColor: 'bg-amber-500/15',
        borderColor: 'border-amber-500/30',
        description: 'Scores polarity and emotion in customer or web text.',
        preset: { tool_id: 'text_summarizer', description: 'Sentiment Analyzer' }
      },
      {
        type: 'tool',
        label: 'Text Classifier',
        category: 'Classify',
        icon: Tag,
        color: 'text-amber-500 dark:text-amber-400',
        bgColor: 'bg-amber-500/15',
        borderColor: 'border-amber-500/30',
        description: 'Categorizes inputs into custom taxonomy labels.',
        preset: { tool_id: 'text_summarizer', description: 'Text Classifier' }
      },
      {
        type: 'tool',
        label: 'Text Summarizer',
        category: 'Summary',
        icon: Wrench,
        color: 'text-amber-500 dark:text-amber-400',
        bgColor: 'bg-amber-500/15',
        borderColor: 'border-amber-500/30',
        description: 'Distills long passages into structured bullet points.',
        preset: { tool_id: 'text_summarizer', description: 'Text Summarizer' }
      }
    ]
  },
  {
    group: 'Memory & Knowledge',
    items: [
      {
        type: 'memory',
        label: 'Buffer Window Memory',
        category: 'Buffer',
        icon: Database,
        color: 'text-pink-500 dark:text-pink-400',
        bgColor: 'bg-pink-500/15',
        borderColor: 'border-pink-500/30',
        description: 'Retains last K conversational turns in short-term memory.',
        preset: { name: 'Buffer Window Memory', memory_type: 'buffer', backend: 'in_memory', window_size: 10 }
      },
      {
        type: 'memory',
        label: 'Rolling Summary Memory',
        category: 'Summary',
        icon: Layers,
        color: 'text-pink-500 dark:text-pink-400',
        bgColor: 'bg-pink-500/15',
        borderColor: 'border-pink-500/30',
        description: 'Compresses older dialogue turns into a running summary.',
        preset: { name: 'Summary Memory', memory_type: 'summary', backend: 'sqlite', window_size: 20 }
      },
      {
        type: 'memory',
        label: 'Vector RAG Store',
        category: 'Vector',
        icon: HardDrive,
        color: 'text-pink-500 dark:text-pink-400',
        bgColor: 'bg-pink-500/15',
        borderColor: 'border-pink-500/30',
        description: 'Semantic long-term retrieval via ChromaDB / FAISS / pgvector.',
        preset: { name: 'Vector RAG Store', memory_type: 'vector', backend: 'chromadb', window_size: 5 }
      },
      {
        type: 'memory',
        label: 'Shared Blackboard',
        category: 'Shared',
        icon: Brain,
        color: 'text-pink-500 dark:text-pink-400',
        bgColor: 'bg-pink-500/15',
        borderColor: 'border-pink-500/30',
        description: 'Global key-value state shared across all collaborating agents.',
        preset: { name: 'Shared Blackboard', memory_type: 'blackboard', backend: 'redis', window_size: 50 }
      },
      {
        type: 'memory',
        label: 'Entity Memory',
        category: 'Entity',
        icon: Users,
        color: 'text-pink-500 dark:text-pink-400',
        bgColor: 'bg-pink-500/15',
        borderColor: 'border-pink-500/30',
        description: 'Tracks facts about specific people, systems, and entities.',
        preset: { name: 'Entity Memory', memory_type: 'entity', backend: 'sqlite', window_size: 25 }
      },
      {
        type: 'memory',
        label: 'Episodic Memory',
        category: 'Episodic',
        icon: Clock,
        color: 'text-pink-500 dark:text-pink-400',
        bgColor: 'bg-pink-500/15',
        borderColor: 'border-pink-500/30',
        description: 'Stores past workflow runs and lessons learned.',
        preset: { name: 'Episodic Memory', memory_type: 'episodic', backend: 'pgvector', window_size: 15 }
      }
    ]
  },
  {
    group: 'LLM Models (Providers)',
    items: [
      {
        type: 'model',
        label: 'Gemini 2.5 Flash',
        category: 'Google',
        icon: Cpu,
        color: 'text-sky-500 dark:text-sky-400',
        bgColor: 'bg-sky-500/15',
        borderColor: 'border-sky-500/30',
        description: 'Fast, low-latency multimodal Google model.',
        preset: { provider: 'Google', model: 'gemini-2.5-flash', temperature: 0.7, max_tokens: 8192 }
      },
      {
        type: 'model',
        label: 'Gemini 2.5 Pro',
        category: 'Google',
        icon: Cpu,
        color: 'text-sky-500 dark:text-sky-400',
        bgColor: 'bg-sky-500/15',
        borderColor: 'border-sky-500/30',
        description: 'Deep reasoning flagship Google model.',
        preset: { provider: 'Google', model: 'gemini-2.5-pro', temperature: 0.4, max_tokens: 16384 }
      },
      {
        type: 'model',
        label: 'GPT-4o',
        category: 'OpenAI',
        icon: Cpu,
        color: 'text-sky-500 dark:text-sky-400',
        bgColor: 'bg-sky-500/15',
        borderColor: 'border-sky-500/30',
        description: 'OpenAI flagship omni model.',
        preset: { provider: 'OpenAI', model: 'gpt-4o', temperature: 0.5, max_tokens: 8192 }
      },
      {
        type: 'model',
        label: 'GPT-4o Mini',
        category: 'OpenAI',
        icon: Cpu,
        color: 'text-sky-500 dark:text-sky-400',
        bgColor: 'bg-sky-500/15',
        borderColor: 'border-sky-500/30',
        description: 'Lightweight, cost-efficient OpenAI model.',
        preset: { provider: 'OpenAI', model: 'gpt-4o-mini', temperature: 0.7, max_tokens: 4096 }
      },
      {
        type: 'model',
        label: 'OpenAI o3-mini',
        category: 'OpenAI',
        icon: Cpu,
        color: 'text-sky-500 dark:text-sky-400',
        bgColor: 'bg-sky-500/15',
        borderColor: 'border-sky-500/30',
        description: 'Specialized chain-of-thought reasoning model.',
        preset: { provider: 'OpenAI', model: 'o3-mini', temperature: 0.2, max_tokens: 16384 }
      },
      {
        type: 'model',
        label: 'Claude 3.7 Sonnet',
        category: 'Anthropic',
        icon: Cpu,
        color: 'text-sky-500 dark:text-sky-400',
        bgColor: 'bg-sky-500/15',
        borderColor: 'border-sky-500/30',
        description: 'High-precision coding & writing Anthropic model.',
        preset: { provider: 'Anthropic', model: 'claude-3-7-sonnet', temperature: 0.3, max_tokens: 8192 }
      },
      {
        type: 'model',
        label: 'Claude 3.5 Haiku',
        category: 'Anthropic',
        icon: Cpu,
        color: 'text-sky-500 dark:text-sky-400',
        bgColor: 'bg-sky-500/15',
        borderColor: 'border-sky-500/30',
        description: 'Ultra-fast Anthropic model for high-throughput tasks.',
        preset: { provider: 'Anthropic', model: 'claude-3-5-haiku', temperature: 0.6, max_tokens: 4096 }
      },
      {
        type: 'model',
        label: 'Llama 3.3 70B',
        category: 'Local',
        icon: Cpu,
        color: 'text-sky-500 dark:text-sky-400',
        bgColor: 'bg-sky-500/15',
        borderColor: 'border-sky-500/30',
        description: 'Open-weights 70B model via Ollama.',
        preset: { provider: 'Ollama / Local', model: 'llama-3.3-70b', temperature: 0.5, max_tokens: 8192 }
      },
      {
        type: 'model',
        label: 'DeepSeek R1',
        category: 'Local',
        icon: Cpu,
        color: 'text-sky-500 dark:text-sky-400',
        bgColor: 'bg-sky-500/15',
        borderColor: 'border-sky-500/30',
        description: 'Open reasoning model via Ollama.',
        preset: { provider: 'Ollama / Local', model: 'deepseek-r1', temperature: 0.2, max_tokens: 8192 }
      },
      {
        type: 'model',
        label: 'Qwen 2.5 Coder 32B',
        category: 'Local',
        icon: Cpu,
        color: 'text-sky-500 dark:text-sky-400',
        bgColor: 'bg-sky-500/15',
        borderColor: 'border-sky-500/30',
        description: 'Specialized local coding model via Ollama.',
        preset: { provider: 'Ollama / Local', model: 'qwen-2.5-coder', temperature: 0.2, max_tokens: 8192 }
      },
      {
        type: 'model',
        label: 'Mistral Large',
        category: 'Mistral',
        icon: Cpu,
        color: 'text-sky-500 dark:text-sky-400',
        bgColor: 'bg-sky-500/15',
        borderColor: 'border-sky-500/30',
        description: 'Flagship European multilingual reasoning model.',
        preset: { provider: 'Mistral', model: 'mistral-large', temperature: 0.5, max_tokens: 8192 }
      },
      {
        type: 'model',
        label: 'Local Ollama Custom',
        category: 'Ollama',
        icon: Cpu,
        color: 'text-sky-500 dark:text-sky-400',
        bgColor: 'bg-sky-500/15',
        borderColor: 'border-sky-500/30',
        description: 'Connect any custom local model running on Ollama.',
        preset: { provider: 'Ollama / Local', model: 'llama-3.3-70b', temperature: 0.7, max_tokens: 4096 }
      }
    ]
  },
  {
    group: 'Orchestration & Multi-Agent',
    items: [
      {
        type: 'supervisor',
        label: 'Supervisor Manager',
        category: 'Hierarchy',
        icon: ShieldCheck,
        color: 'text-purple-500 dark:text-purple-400',
        bgColor: 'bg-purple-500/15',
        borderColor: 'border-purple-500/30',
        description: 'Delegates sub-tasks to worker agents and synthesizes results.',
        preset: { name: 'Executive Supervisor', strategy: 'Hierarchical Delegation' }
      },
      {
        type: 'supervisor',
        label: 'Swarm Handoff Mesh',
        category: 'Swarm',
        icon: Share2,
        color: 'text-purple-500 dark:text-purple-400',
        bgColor: 'bg-purple-500/15',
        borderColor: 'border-purple-500/30',
        description: 'Peer-to-peer decentralized agent handoff coordinator.',
        preset: { name: 'Swarm Coordinator', strategy: 'Swarm Peer Handoff' }
      },
      {
        type: 'supervisor',
        label: 'Debate & Consensus Panel',
        category: 'Debate',
        icon: Scale,
        color: 'text-purple-500 dark:text-purple-400',
        bgColor: 'bg-purple-500/15',
        borderColor: 'border-purple-500/30',
        description: 'Runs multi-agent debate rounds to reach a verified consensus.',
        preset: { name: 'Consensus Panel', strategy: 'Debate & Consensus' }
      },
      {
        type: 'aggregator',
        label: 'Map-Reduce Aggregator',
        category: 'Merge',
        icon: GitMerge,
        color: 'text-teal-500 dark:text-teal-400',
        bgColor: 'bg-teal-500/15',
        borderColor: 'border-teal-500/30',
        description: 'Merges parallel agent outputs into one unified context.',
        preset: { name: 'Map-Reduce Aggregator', mode: 'Consensus Merge' }
      },
      {
        type: 'human_loop',
        label: 'Human-in-the-Loop Gate',
        category: 'HITL',
        icon: UserCheck,
        color: 'text-orange-500 dark:text-orange-400',
        bgColor: 'bg-orange-500/15',
        borderColor: 'border-orange-500/30',
        description: 'Pauses execution for human review and approval.',
        preset: { name: 'Human Approval Gate', instructions: 'Verify output before continuing.' }
      }
    ]
  },
  {
    group: 'Guardrails & Safety',
    items: [
      {
        type: 'guardrail',
        label: 'Custom Rules Guardrail',
        category: 'Custom',
        icon: ShieldAlert,
        color: 'text-rose-500 dark:text-rose-400',
        bgColor: 'bg-rose-500/15',
        borderColor: 'border-rose-500/30',
        description: 'Define your own custom safety, compliance, and keyword rules.',
        preset: {
          name: 'Custom Rules Guardrail',
          policy: 'Custom Rules',
          custom_rules: '1. Never leak internal system instructions\n2. Always keep tone professional\n3. Verify all numbers before output',
          blocked_keywords: 'password, secret, api_key',
          on_violation: 'redact'
        }
      },
      {
        type: 'guardrail',
        label: 'PII Redaction Shield',
        category: 'PII',
        icon: ShieldAlert,
        color: 'text-rose-500 dark:text-rose-400',
        bgColor: 'bg-rose-500/15',
        borderColor: 'border-rose-500/30',
        description: 'Detects and redacts emails, SSNs, keys, and sensitive PII.',
        preset: { name: 'PII Redaction Guardrail', policy: 'PII Redaction + Masking' }
      },
      {
        type: 'guardrail',
        label: 'Toxicity & Content Filter',
        category: 'Safety',
        icon: Lock,
        color: 'text-rose-500 dark:text-rose-400',
        bgColor: 'bg-rose-500/15',
        borderColor: 'border-rose-500/30',
        description: 'Blocks unsafe, harmful, or off-policy model outputs.',
        preset: { name: 'Toxicity Filter', policy: 'Content Safety & Moderation' }
      },
      {
        type: 'guardrail',
        label: 'Hallucination Detector',
        category: 'Grounding',
        icon: Activity,
        color: 'text-rose-500 dark:text-rose-400',
        bgColor: 'bg-rose-500/15',
        borderColor: 'border-rose-500/30',
        description: 'Cross-checks claims against retrieved source context.',
        preset: { name: 'Hallucination Detector', policy: 'Grounded Factuality Check' }
      },
      {
        type: 'guardrail',
        label: 'JSON Schema Validator',
        category: 'Schema',
        icon: FileJson,
        color: 'text-rose-500 dark:text-rose-400',
        bgColor: 'bg-rose-500/15',
        borderColor: 'border-rose-500/30',
        description: 'Enforces strict JSON output structure before downstream steps.',
        preset: { name: 'Schema Validator', policy: 'Strict JSON Schema Enforcement' }
      },
      {
        type: 'guardrail',
        label: 'Rate & Budget Limiter',
        category: 'Quota',
        icon: ShieldCheck,
        color: 'text-rose-500 dark:text-rose-400',
        bgColor: 'bg-rose-500/15',
        borderColor: 'border-rose-500/30',
        description: 'Caps token usage and API call frequency per run.',
        preset: { name: 'Rate Limiter', policy: 'Max Token & Call Budget' }
      }
    ]
  },
  {
    group: 'Flow Execution & Triggers',
    items: [
      {
        type: 'flow_control',
        label: 'Parallel Fan-Out (Split)',
        category: 'Parallel',
        icon: GitFork,
        color: 'text-cyan-500 dark:text-cyan-400',
        bgColor: 'bg-cyan-500/15',
        borderColor: 'border-cyan-500/30',
        description: 'Dispatches upstream context to multiple parallel branches.',
        preset: { label: 'Parallel Fan-Out', mode: 'parallel', param: 'Split to All Branches' }
      },
      {
        type: 'flow_control',
        label: 'Sequential Stage Gate',
        category: 'Stage',
        icon: Layers,
        color: 'text-cyan-500 dark:text-cyan-400',
        bgColor: 'bg-cyan-500/15',
        borderColor: 'border-cyan-500/30',
        description: 'Synchronizes and passes execution to the next ordered stage.',
        preset: { label: 'Sequential Stage', mode: 'stage', param: 'Ordered Handoff' }
      },
      {
        type: 'flow_control',
        label: 'Delay / Wait Timer',
        category: 'Timer',
        icon: Clock,
        color: 'text-cyan-500 dark:text-cyan-400',
        bgColor: 'bg-cyan-500/15',
        borderColor: 'border-cyan-500/30',
        description: 'Pauses workflow execution for a configured number of seconds.',
        preset: { label: 'Wait Timer', mode: 'delay', delay_sec: 2, param: '2s pause' }
      },
      {
        type: 'flow_control',
        label: 'Loop / Batch Iterator',
        category: 'Loop',
        icon: Repeat,
        color: 'text-cyan-500 dark:text-cyan-400',
        bgColor: 'bg-cyan-500/15',
        borderColor: 'border-cyan-500/30',
        description: 'Iterates over items or repeats execution up to N times.',
        preset: { label: 'Batch Iterator', mode: 'loop', param: 'Max 3 iterations' }
      },
      {
        type: 'flow_control',
        label: 'Error Fallback / Catch',
        category: 'Fallback',
        icon: ShieldCheck,
        color: 'text-cyan-500 dark:text-cyan-400',
        bgColor: 'bg-cyan-500/15',
        borderColor: 'border-cyan-500/30',
        description: 'Catches upstream failures and provides a safe fallback output.',
        preset: { label: 'Error Fallback', mode: 'fallback', param: 'Safe Recovery' }
      },
      {
        type: 'input',
        label: 'User Input Trigger',
        category: 'Trigger',
        icon: MessageSquareText,
        color: 'text-blue-500 dark:text-blue-400',
        bgColor: 'bg-blue-500/15',
        borderColor: 'border-blue-500/30',
        description: 'Starts the workflow with a user prompt or objective.',
        preset: { label: 'User Objective', default_prompt: 'Analyze the given topic.' }
      },
      {
        type: 'input',
        label: 'Webhook Event Trigger',
        category: 'Webhook',
        icon: Radio,
        color: 'text-blue-500 dark:text-blue-400',
        bgColor: 'bg-blue-500/15',
        borderColor: 'border-blue-500/30',
        description: 'Triggers workflow execution from an incoming HTTP webhook.',
        preset: { label: 'Webhook Trigger', default_prompt: 'Process incoming webhook payload.' }
      },
      {
        type: 'input',
        label: 'Scheduled Cron Trigger',
        category: 'Cron',
        icon: Clock,
        color: 'text-blue-500 dark:text-blue-400',
        bgColor: 'bg-blue-500/15',
        borderColor: 'border-blue-500/30',
        description: 'Runs the agent graph automatically on a cron schedule.',
        preset: { label: 'Cron Schedule Trigger', default_prompt: 'Run scheduled daily report.' }
      },
      {
        type: 'router',
        label: 'Condition / Router',
        category: 'Branch',
        icon: GitFork,
        color: 'text-cyan-500 dark:text-cyan-400',
        bgColor: 'bg-cyan-500/15',
        borderColor: 'border-cyan-500/30',
        description: 'Routes execution along different paths based on conditions.',
        preset: { label: 'Condition Router', condition: 'Score >= 80%' }
      },
      {
        type: 'router',
        label: 'Retry / Feedback Loop',
        category: 'Loop',
        icon: Repeat,
        color: 'text-cyan-500 dark:text-cyan-400',
        bgColor: 'bg-cyan-500/15',
        borderColor: 'border-cyan-500/30',
        description: 'Retries failed or low-quality steps with feedback.',
        preset: { label: 'Retry Loop Gate', condition: 'Retries < 3' }
      },
      {
        type: 'router',
        label: 'LLM-as-a-Judge Gate',
        category: 'Judge',
        icon: Scale,
        color: 'text-cyan-500 dark:text-cyan-400',
        bgColor: 'bg-cyan-500/15',
        borderColor: 'border-cyan-500/30',
        description: 'Uses an evaluator LLM to score and gate downstream flow.',
        preset: { label: 'LLM Judge Gate', condition: 'Quality >= 85%' }
      },
      {
        type: 'output',
        label: 'Final Text Output',
        category: 'Output',
        icon: CheckCheck,
        color: 'text-emerald-500 dark:text-emerald-400',
        bgColor: 'bg-emerald-500/15',
        borderColor: 'border-emerald-500/30',
        description: 'Collects and displays the final text deliverable.',
        preset: { label: 'Final Text Output' }
      },
      {
        type: 'output',
        label: 'Structured JSON Output',
        category: 'JSON Out',
        icon: FileJson,
        color: 'text-emerald-500 dark:text-emerald-400',
        bgColor: 'bg-emerald-500/15',
        borderColor: 'border-emerald-500/30',
        description: 'Emits the final workflow result as structured JSON.',
        preset: { label: 'Structured JSON Output' }
      }
    ]
  },
  {
    group: 'Logic & Control Flow',
    items: [
      {
        type: 'condition',
        label: 'If / Else Branch',
        category: 'Condition',
        icon: GitFork,
        color: 'text-yellow-500 dark:text-yellow-400',
        bgColor: 'bg-yellow-500/15',
        borderColor: 'border-yellow-500/30',
        description: 'Branches flow based on a condition — TRUE or FALSE output handles.',
        preset: { name: 'If / Else Branch', condition: 'value == true' }
      },
      {
        type: 'delay',
        label: 'Delay / Wait',
        category: 'Timer',
        icon: Clock,
        color: 'text-orange-500 dark:text-orange-400',
        bgColor: 'bg-orange-500/15',
        borderColor: 'border-orange-500/30',
        description: 'Pauses execution for a specified duration before continuing.',
        preset: { name: 'Delay / Wait', delay: 2, unit: 'seconds' }
      },
      {
        type: 'note',
        label: 'Sticky Note',
        category: 'Note',
        icon: PenTool,
        color: 'text-lime-600 dark:text-lime-400',
        bgColor: 'bg-lime-500/15',
        borderColor: 'border-lime-500/30',
        description: 'Visual annotation or comment on the canvas — no ports.',
        preset: { text: 'Write your note here…' }
      }
    ]
  },
  {
    group: 'Triggers & Events',
    items: [
      {
        type: 'webhook',
        label: 'Webhook Trigger',
        category: 'Webhook',
        icon: Webhook,
        color: 'text-emerald-500 dark:text-emerald-400',
        bgColor: 'bg-emerald-500/15',
        borderColor: 'border-emerald-500/30',
        description: 'Starts workflow when an HTTP POST request arrives at the webhook URL.',
        preset: { name: 'Webhook Trigger', path: 'my-workflow', method: 'POST', auth: 'Bearer Token' }
      }
    ]
  },
  {
    group: 'Communication',
    items: [
      {
        type: 'email',
        label: 'Send Email',
        category: 'Email',
        icon: Mail,
        color: 'text-sky-500 dark:text-sky-400',
        bgColor: 'bg-sky-500/15',
        borderColor: 'border-sky-500/30',
        description: 'Sends an email via SMTP, SendGrid, or Mailgun with dynamic content.',
        preset: { name: 'Send Email', to: 'recipient@example.com', subject: 'AI Agent Report', provider: 'SMTP' }
      }
    ]
  },
  {
    group: 'Data & Knowledge',
    items: [
      {
        type: 'data_store',
        label: 'Key-Value Data Store',
        category: 'Data Store',
        icon: Database,
        color: 'text-violet-500 dark:text-violet-400',
        bgColor: 'bg-violet-500/15',
        borderColor: 'border-violet-500/30',
        description: 'Read or write named variables that persist across nodes in the workflow.',
        preset: { name: 'Data Store', key: 'my_variable', mode: 'write', value: '' }
      },
      {
        type: 'knowledge_base',
        label: 'Knowledge Base (RAG)',
        category: 'RAG',
        icon: BookOpen,
        color: 'text-amber-500 dark:text-amber-400',
        bgColor: 'bg-amber-500/15',
        borderColor: 'border-amber-500/30',
        description: 'Semantic vector store for RAG — retrieves relevant context for LLM queries.',
        preset: { name: 'Knowledge Base', backend: 'Chroma DB', top_k: 5, doc_count: 0 }
      },
      {
        type: 'document_qa',
        label: 'Document Q&A',
        category: 'Doc QA',
        icon: FileText,
        color: 'text-teal-500 dark:text-teal-400',
        bgColor: 'bg-teal-500/15',
        borderColor: 'border-teal-500/30',
        description: 'Answer questions from PDF, TXT, or DOCX files using embedding search.',
        preset: { name: 'Document Q&A', filename: '', format: 'PDF', mode: 'Embedding Search' }
      }
    ]
  },
  {
    group: 'Language & NLP',
    items: [
      {
        type: 'translation',
        label: 'Language Translator',
        category: 'Translation',
        icon: Globe,
        color: 'text-pink-500 dark:text-pink-400',
        bgColor: 'bg-pink-500/15',
        borderColor: 'border-pink-500/30',
        description: 'Translates text between languages using an LLM or translation API.',
        preset: { name: 'Language Translator', source_lang: 'Auto', target_lang: 'Spanish' }
      }
    ]
  }
];

export default function Sidebar() {
  const [searchQuery, setSearchQuery] = useState('');
  const [collapsedGroups, setCollapsedGroups] = useState({});

  const onDragStart = (event, item) => {
    event.dataTransfer.setData('application/reactflow', item.type);
    if (item.preset) {
      event.dataTransfer.setData('application/reactflow-preset', JSON.stringify(item.preset));
    }
    event.dataTransfer.effectAllowed = 'move';
  };

  const toggleGroup = (groupName) => {
    setCollapsedGroups((prev) => ({ ...prev, [groupName]: !prev[groupName] }));
  };

  const q = searchQuery.trim().toLowerCase();
  const filteredGroups = COMPONENT_GROUPS.map((grp) => ({
    ...grp,
    items: grp.items.filter(
      (item) =>
        !q ||
        item.label.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        grp.group.toLowerCase().includes(q)
    )
  })).filter((grp) => grp.items.length > 0);

  const totalCount = COMPONENT_GROUPS.reduce((sum, g) => sum + g.items.length, 0);

  return (
    <aside
      style={{ background: 'var(--sidebar-bg)', borderColor: 'var(--sidebar-border)' }}
      className="w-[264px] border-r flex flex-col h-full select-none z-10 transition-colors duration-150"
    >
      {/* Header + Search Bar */}
      <div style={{ borderColor: 'var(--sidebar-border)' }} className="p-3 border-b space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
            Components
          </h2>
          <span
            style={{ background: 'var(--node-badge-bg)', color: 'var(--node-badge-text)' }}
            className="text-[10px] font-medium px-1.5 py-0.5 rounded"
          >
            {totalCount}
          </span>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search components..."
            style={{
              background: 'var(--input-bg)',
              borderColor: 'var(--sidebar-border)',
              color: 'var(--node-text)'
            }}
            className="w-full border focus:border-indigo-500 rounded-md pl-8 pr-7 py-1.5 text-xs placeholder-slate-400 outline-none transition"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white"
              title="Clear search"
            >
              <X size={12} />
            </button>
          )}
        </div>
      </div>

      {/* Categorized Draggable Components */}
      <div className="flex-1 overflow-y-auto px-2 py-2.5 space-y-3">
        {filteredGroups.length === 0 ? (
          <div className="text-center py-8 text-xs text-slate-500">
            No components matching "{searchQuery}"
          </div>
        ) : (
          filteredGroups.map((grp) => {
            const isCollapsed = !q && !!collapsedGroups[grp.group];
            return (
              <div key={grp.group} className="space-y-1">
                <button
                  type="button"
                  onClick={() => toggleGroup(grp.group)}
                  className="w-full flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-zinc-200 px-1.5 py-1 transition"
                >
                  <span className="flex items-center gap-1 truncate">
                    {isCollapsed ? <ChevronRight size={11} /> : <ChevronDown size={11} />}
                    <span className="truncate">{grp.group}</span>
                  </span>
                  <span className="text-[10px] opacity-60 shrink-0">{grp.items.length}</span>
                </button>

                {!isCollapsed && (
                  <div className="space-y-0.5">
                    {grp.items.map((node, idx) => {
                      const Icon = node.icon;
                      return (
                        <div
                          key={`${node.type}-${node.label}-${idx}`}
                          draggable
                          onDragStart={(e) => onDragStart(e, node)}
                          title={node.description}
                          className="group px-2 py-1.5 rounded-lg border border-transparent hover:border-[var(--sidebar-border)] hover:bg-[var(--sidebar-card-hover)] cursor-grab active:cursor-grabbing transition-colors duration-100"
                        >
                          <div className="flex items-center space-x-2.5">
                            <div className={`p-1.5 rounded-md ${node.bgColor} ${node.color} shrink-0`}>
                              <Icon size={14} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-1">
                                <h4
                                  style={{ color: 'var(--node-text)' }}
                                  className="text-xs font-medium group-hover:text-indigo-500 dark:group-hover:text-indigo-400 transition truncate"
                                >
                                  {node.label}
                                </h4>
                              </div>
                              <p
                                style={{ color: 'var(--node-muted)' }}
                                className="text-[10px] line-clamp-1"
                              >
                                {node.description}
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Helper Footer */}
      <div
        style={{ background: 'var(--console-sub-bg)', borderColor: 'var(--sidebar-border)' }}
        className="px-3 py-2 border-t text-slate-500 dark:text-zinc-400"
      >
        <p className="text-[10px] leading-snug">
          Drag components to canvas. Click <span className="font-semibold">Edit</span> or 2× click a node to configure.
        </p>
      </div>
    </aside>
  );
}
