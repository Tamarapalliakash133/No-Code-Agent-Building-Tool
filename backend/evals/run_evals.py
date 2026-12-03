"""
AgentFlow Platform Evaluation Suite

Runs end-to-end evals covering:
1. API & database health (health, templates, tools, workflow CRUD, preset seeding)
2. Multi-agent execution across all preset templates
3. SSE streaming execution event order & completeness
4. Go Live execution by workflow_id only (production API contract)
5. Deterministic tool-calling accuracy (math / sandbox calculation)
6. Error handling for invalid execution payloads

Usage:
    # Run in-process against FastAPI app (no server needed):
    python backend/evals/run_evals.py

    # Run against a live local or production server:
    python backend/evals/run_evals.py --base-url http://127.0.0.1:8000
    python backend/evals/run_evals.py --base-url https://no-code-agent-building-tool-4.onrender.com
"""

import argparse
import asyncio
import json
import os
import sys
import time
from dataclasses import dataclass, asdict
from typing import Callable, Awaitable, List, Optional

import httpx

BACKEND_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, BACKEND_DIR)

from app.main import app  # noqa: E402
from app.templates_data import PRESET_TEMPLATES  # noqa: E402


@dataclass
class EvalResult:
    name: str
    category: str
    passed: bool
    duration_sec: float
    details: str


async def eval_health(client: httpx.AsyncClient) -> str:
    resp = await client.get("/api/health")
    assert resp.status_code == 200, f"Expected 200, got {resp.status_code}: {resp.text}"
    data = resp.json()
    assert data.get("status") == "healthy", f"Unhealthy status: {data}"
    return f"service={data.get('service')}, features={len(data.get('features', []))}"


async def eval_templates_and_tools(client: httpx.AsyncClient) -> str:
    tpl_resp = await client.get("/api/templates")
    assert tpl_resp.status_code == 200, f"Templates failed: {tpl_resp.status_code}"
    templates = tpl_resp.json()
    assert len(templates) >= len(PRESET_TEMPLATES), (
        f"Expected at least {len(PRESET_TEMPLATES)} templates, got {len(templates)}"
    )

    tools_resp = await client.get("/api/tools")
    assert tools_resp.status_code == 200, f"Tools failed: {tools_resp.status_code}"
    tools = tools_resp.json()
    assert len(tools) >= 1, "Expected at least 1 registered tool"
    return f"templates={len(templates)}, tools={len(tools)}"


async def eval_workflow_crud(client: httpx.AsyncClient) -> str:
    create_payload = {
        "name": "Eval Temp Workflow",
        "description": "Created by eval suite",
        "graph_data": {
            "nodes": [
                {"id": "n_in", "type": "input", "data": {"label": "Input"}},
                {"id": "n_out", "type": "output", "data": {"label": "Output"}},
            ],
            "edges": [{"id": "e1", "source": "n_in", "target": "n_out"}],
        },
    }
    create_resp = await client.post("/api/workflows", json=create_payload)
    assert create_resp.status_code == 200, f"Create failed: {create_resp.text}"
    wf_id = create_resp.json()["id"]

    try:
        get_resp = await client.get(f"/api/workflows/{wf_id}")
        assert get_resp.status_code == 200, f"Read failed: {get_resp.status_code}"
        assert get_resp.json()["name"] == "Eval Temp Workflow"

        upd_resp = await client.put(
            f"/api/workflows/{wf_id}", json={"name": "Eval Temp Updated"}
        )
        assert upd_resp.status_code == 200, f"Update failed: {upd_resp.text}"
        assert upd_resp.json()["name"] == "Eval Temp Updated"
    finally:
        del_resp = await client.delete(f"/api/workflows/{wf_id}")
        assert del_resp.status_code == 200, f"Delete failed: {del_resp.status_code}"

    missing_resp = await client.get(f"/api/workflows/{wf_id}")
    assert missing_resp.status_code == 404, (
        f"Expected 404 after delete, got {missing_resp.status_code}"
    )
    return f"CRUD lifecycle verified for {wf_id}"


async def eval_preset_seeding(client: httpx.AsyncClient) -> str:
    first_id = PRESET_TEMPLATES[0]["id"]
    resp = await client.get(f"/api/workflows/{first_id}")
    assert resp.status_code == 200, (
        f"Preset template {first_id} not seeded/found: {resp.status_code}"
    )
    return f"Preset {first_id} available directly"


async def eval_preset_execution(client: httpx.AsyncClient, template: dict) -> str:
    payload = {
        "graph_data": template["graph_data"],
        "input_prompt": "Analyze system performance and summarize key findings.",
    }
    resp = await client.post("/api/execution/run", json=payload)
    assert resp.status_code == 200, f"Run failed: {resp.status_code} {resp.text}"
    data = resp.json()
    assert data.get("status") == "completed", f"Unexpected status: {data.get('status')}"
    output = (data.get("output_result") or "").strip()
    assert len(output) > 0, "output_result was empty"

    events = [e.get("event") for e in data.get("logs", [])]
    assert "workflow_start" in events, "Missing workflow_start event"
    assert "workflow_complete" in events, "Missing workflow_complete event"
    assert "workflow_error" not in events, f"Unexpected workflow_error in logs: {data.get('logs')}"
    return f"events={len(events)}, output_chars={len(output)}"


async def eval_sse_streaming(client: httpx.AsyncClient) -> str:
    sample = PRESET_TEMPLATES[0]
    payload = {
        "graph_data": sample["graph_data"],
        "input_prompt": "Stream a concise research summary.",
    }
    events = []
    async with client.stream("POST", "/api/execution/stream", json=payload) as resp:
        assert resp.status_code == 200, f"Stream failed: {resp.status_code}"
        async for line in resp.aiter_lines():
            if line.startswith("data: "):
                raw = line[6:].strip()
                if raw:
                    events.append(json.loads(raw))

    event_types = [e.get("event") for e in events]
    assert event_types and event_types[0] == "workflow_start", (
        f"First SSE event should be workflow_start, got {event_types[:3]}"
    )
    assert "node_start" in event_types, "Missing node_start in SSE stream"
    assert event_types[-1] == "workflow_complete", (
        f"Last SSE event should be workflow_complete, got {event_types[-3:]}"
    )
    final_output = (events[-1].get("final_output") or "").strip()
    assert len(final_output) > 0, "SSE workflow_complete had empty final_output"
    return f"streamed_events={len(events)}, final_output_chars={len(final_output)}"


async def eval_go_live_by_workflow_id(client: httpx.AsyncClient) -> str:
    preset_id = PRESET_TEMPLATES[0]["id"]
    payload = {
        "workflow_id": preset_id,
        "input_prompt": "Hello! Verify live endpoint execution by workflow_id.",
    }
    resp = await client.post("/api/execution/run", json=payload)
    assert resp.status_code == 200, f"Go Live API failed: {resp.status_code} {resp.text}"
    data = resp.json()
    assert data.get("status") == "completed"
    assert (data.get("output_result") or "").strip(), "Empty output_result from workflow_id run"
    return f"workflow_id={preset_id}, run_id={data.get('run_id')}"


async def eval_tool_math_accuracy(client: httpx.AsyncClient) -> str:
    graph_data = {
        "nodes": [
            {"id": "n_in", "type": "input", "data": {"label": "Input"}},
            {
                "id": "n_calc",
                "type": "agent",
                "data": {
                    "name": "Math Analyst",
                    "role": "Quantitative Analyst",
                    "model": "simulated",
                    "tools": ["calculator", "python_sandbox"],
                    "system_prompt": "Compute the exact arithmetic result.",
                },
            },
            {"id": "n_out", "type": "output", "data": {"label": "Output"}},
        ],
        "edges": [
            {"id": "e1", "source": "n_in", "target": "n_calc"},
            {"id": "e2", "source": "n_calc", "target": "n_out"},
        ],
    }
    resp = await client.post(
        "/api/execution/run",
        json={"graph_data": graph_data, "input_prompt": "Calculate 24 * 15"},
    )
    assert resp.status_code == 200, f"Math eval failed: {resp.text}"
    data = resp.json()
    combined = json.dumps(data)
    assert "360" in combined, "Expected calculated result '360' in output or tool logs"
    return "Exact result '360' verified in execution output/logs"


async def eval_invalid_execution_payload(client: httpx.AsyncClient) -> str:
    resp = await client.post(
        "/api/execution/run",
        json={"workflow_id": "non_existent_wf_id", "input_prompt": "hello"},
    )
    assert resp.status_code == 400, f"Expected 400 for invalid workflow_id, got {resp.status_code}"
    return "Returned 400 cleanly for invalid workflow_id"


async def run_all_evals(base_url: Optional[str]) -> List[EvalResult]:
    cases: List[tuple[str, str, Callable[[httpx.AsyncClient], Awaitable[str]]]] = [
        ("API Health Check", "Platform", eval_health),
        ("Templates & Tools Registry", "Platform", eval_templates_and_tools),
        ("Workflow CRUD Lifecycle", "Persistence", eval_workflow_crud),
        ("Preset Template Seeding", "Persistence", eval_preset_seeding),
        ("SSE Streaming Execution", "Execution", eval_sse_streaming),
        ("Go Live API (workflow_id only)", "Deployment", eval_go_live_by_workflow_id),
        ("Deterministic Tool Math (24 * 15 = 360)", "Accuracy", eval_tool_math_accuracy),
        ("Invalid Payload Error Handling", "Reliability", eval_invalid_execution_payload),
    ]

    for tpl in PRESET_TEMPLATES:
        cases.append(
            (
                f"Preset Run: {tpl['name']}",
                "Templates",
                lambda c, t=tpl: eval_preset_execution(c, t),
            )
        )

    client_kwargs = (
        {"base_url": base_url.rstrip("/"), "timeout": 60.0}
        if base_url
        else {"transport": httpx.ASGITransport(app=app), "base_url": "http://eval-local", "timeout": 60.0}
    )

    results: List[EvalResult] = []
    async with httpx.AsyncClient(**client_kwargs) as client:
        for name, category, fn in cases:
            t0 = time.perf_counter()
            try:
                details = await fn(client)
                results.append(
                    EvalResult(
                        name=name,
                        category=category,
                        passed=True,
                        duration_sec=round(time.perf_counter() - t0, 3),
                        details=details,
                    )
                )
            except Exception as exc:
                results.append(
                    EvalResult(
                        name=name,
                        category=category,
                        passed=False,
                        duration_sec=round(time.perf_counter() - t0, 3),
                        details=f"{type(exc).__name__}: {exc}",
                    )
                )
    return results


def main() -> int:
    parser = argparse.ArgumentParser(description="Run AgentFlow platform evaluations.")
    parser.add_argument(
        "--base-url",
        default=None,
        help="Optional live server URL (e.g. https://no-code-agent-building-tool-4.onrender.com). Defaults to in-process ASGI app.",
    )
    parser.add_argument(
        "--output",
        default=None,
        help="Optional path to write JSON eval report.",
    )
    args = parser.parse_args()

    target = args.base_url or "in-process FastAPI app"
    print(f"Running AgentFlow Evals against: {target}\n" + "-" * 64)

    results = asyncio.run(run_all_evals(args.base_url))
    passed_count = sum(1 for r in results if r.passed)
    total_count = len(results)

    for r in results:
        status = "PASS" if r.passed else "FAIL"
        print(f"[{status}] ({r.category}) {r.name} [{r.duration_sec}s] -> {r.details}")

    pct = (passed_count / total_count * 100.0) if total_count else 0.0
    print("-" * 64)
    print(f"Score: {passed_count}/{total_count} passed ({pct:.1f}%)")

    if args.output:
        report = {
            "target": target,
            "passed": passed_count,
            "total": total_count,
            "score_pct": round(pct, 2),
            "results": [asdict(r) for r in results],
        }
        with open(args.output, "w", encoding="utf-8") as f:
            json.dump(report, f, indent=2)
        print(f"Report written to: {args.output}")

    return 0 if passed_count == total_count else 1


if __name__ == "__main__":
    raise SystemExit(main())
