# AgentFlow - Visual Drag & Drop Multi-Agent Studio

AgentFlow is an enterprise-grade visual platform for designing, configuring, orchestrating, and executing multi-agent systems and agentic workflows.

## Features

- **Intuitive Drag-and-Drop Canvas**: Build complex multi-agent graphs with React Flow.
- **Multi-Agent Coordination Patterns**:
  - **Hierarchical Supervisor Team**: Executive supervisor delegates sub-tasks to specialized worker agents and consolidates final reports.
  - **Sequential Pipeline**: Chain agents linearly (Investigator -> Synthesizer -> Writer).
  - **Autonomous ReAct Agent**: Tool-augmented agent reasoning dynamically with tool calls.
- **Built-in Tool Ecosystem**:
  - **Python Sandbox**: Executes data manipulations, math, and custom scripts safely.
  - **Live Web Search**: Queries current search results and technical documentation.
  - **Safe Math Calculator**: Evaluates quantitative formulas.
  - **Insight Synthesizer**: Distills verbose logs into concise executive takeaways.
- **Real-Time Streaming Engine**: Server-Sent Events (SSE) stream agent thinking traces, active tool calls, and outputs to the visual canvas with real-time node highlighting.
- **Intelligent Dual-Engine**:
  - Works with real **Google Gemini API** & **OpenAI API** keys.
  - Built-in realistic simulation engine: run and test full multi-agent flows out of the box without requiring API keys!
- **Persistent Database**: SQLite + SQLAlchemy stores workflows, graphs, templates, and execution traces.

---

## Architecture & Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS, `@xyflow/react`, Lucide Icons
- **Backend**: Python 3.11+, FastAPI, SQLAlchemy, Pydantic, Uvicorn, SQLite
- **Communication**: REST APIs + Server-Sent Events (SSE) streaming

---

## Quick Start

### 1. Launch Backend
```bash
cd backend
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```
API docs available at: `http://127.0.0.1:8000/docs`

### 2. Launch Frontend
```bash
cd frontend
npm run dev
```
Open `http://localhost:5173` in your browser.

Or simply double-click `start.bat` / run `start.ps1` to launch both together!
