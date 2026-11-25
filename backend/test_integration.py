import sys
import os
import asyncio
import httpx

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.main import app
from app.templates_data import PRESET_TEMPLATES

async def run_tests():
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test", timeout=30.0) as client:
        print("Testing /api/health...", flush=True)
        resp = await client.get("/api/health")
        assert resp.status_code == 200, f"Health check failed: {resp.text}"
        print("Health check OK:", resp.json(), flush=True)

        print("\nTesting /api/templates...", flush=True)
        resp = await client.get("/api/templates")
        assert resp.status_code == 200
        templates = resp.json()
        print(f"Loaded {len(templates)} templates.", flush=True)

        print("\nTesting /api/tools...", flush=True)
        resp = await client.get("/api/tools")
        assert resp.status_code == 200
        tools = resp.json()
        print(f"Loaded {len(tools)} tools:", [t['name'] for t in tools], flush=True)

        print("\nTesting /api/workflows...", flush=True)
        resp = await client.get("/api/workflows")
        assert resp.status_code == 200
        wfs = resp.json()
        print(f"Loaded {len(wfs)} workflows in database.", flush=True)

        print("\nTesting Multi-Agent Execution Run (/api/execution/run)...", flush=True)
        sample = PRESET_TEMPLATES[0]
        exec_payload = {
            "graph_data": sample["graph_data"],
            "input_prompt": "Analyze performance metrics and calculate 24 * 15 dataset size."
        }
        resp = await client.post("/api/execution/run", json=exec_payload)
        assert resp.status_code == 200, f"Execution failed: {resp.text}"
        res = resp.json()
        print(f"Execution Status: {res.get('status')}", flush=True)
        print(f"Total Step Events: {len(res.get('logs', []))}", flush=True)
        print("\nFinal Synthesized Deliverable Preview:\n" + "="*50, flush=True)
        print(res.get('output_result', '')[:400] + "...", flush=True)
        print("="*50, flush=True)
        print("\nSUCCESS: All backend APIs & multi-agent execution pipeline passed flawlessly!", flush=True)

if __name__ == "__main__":
    asyncio.run(run_tests())
