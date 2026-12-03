import uuid
import json
import datetime
from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from ..database import get_db, SessionLocal
from ..models import Workflow, ExecutionRun
from ..schemas import ExecutionRequest, ExecutionRunResponse
from ..engine.graph_runner import GraphRunner
from ..templates_data import PRESET_TEMPLATES

router = APIRouter(prefix="/api/execution", tags=["Execution"])


def _resolve_graph_data(workflow_id: str, db: Session):
    wf = db.query(Workflow).filter(Workflow.id == workflow_id).first()
    if wf:
        return wf.graph_data
    for t in PRESET_TEMPLATES:
        if t["id"] == workflow_id:
            return t["graph_data"]
    return None


@router.post("/run")
async def run_workflow_sync(payload: ExecutionRequest, db: Session = Depends(get_db)):
    """Run workflow synchronously and return final aggregated response and logs."""
    graph_data = payload.graph_data
    wf_id = payload.workflow_id or f"temp_{uuid.uuid4().hex[:8]}"

    if not graph_data and payload.workflow_id:
        graph_data = _resolve_graph_data(payload.workflow_id, db)

    if not graph_data:
        raise HTTPException(status_code=400, detail="Graph data or valid workflow_id is required.")

    runner = GraphRunner(graph_data, payload.input_prompt, api_keys=payload.api_keys)
    logs = []
    final_output = ""

    async for event in runner.execute_stream():
        logs.append(event)
        if event.get("event") == "workflow_complete":
            final_output = event.get("final_output", "")

    # Save run record
    run_id = f"run_{uuid.uuid4().hex[:10]}"
    run_rec = ExecutionRun(
        id=run_id,
        workflow_id=wf_id,
        status="completed",
        input_prompt=payload.input_prompt,
        output_result=final_output,
        logs=logs,
        completed_at=datetime.datetime.utcnow()
    )
    try:
        db.add(run_rec)
        db.commit()
    except Exception:
        pass

    return {
        "run_id": run_id,
        "status": "completed",
        "output_result": final_output,
        "logs": logs
    }

@router.post("/stream")
async def stream_workflow_execution(payload: ExecutionRequest):
    """
    Server-Sent Events (SSE) stream endpoint for real-time node highlighting and token streaming.
    """
    graph_data = payload.graph_data
    if not graph_data and payload.workflow_id:
        db = SessionLocal()
        try:
            graph_data = _resolve_graph_data(payload.workflow_id, db)
        finally:
            db.close()

    if not graph_data:
        raise HTTPException(status_code=400, detail="Graph data or valid workflow_id is required.")

    runner = GraphRunner(graph_data, payload.input_prompt, api_keys=payload.api_keys)

    async def event_generator():
        run_id = f"run_{uuid.uuid4().hex[:10]}"
        logs = []
        final_output = ""

        try:
            async for step_event in runner.execute_stream():
                logs.append(step_event)
                if step_event.get("event") == "workflow_complete":
                    final_output = step_event.get("final_output", "")
                
                # Format as SSE event
                payload_str = json.dumps(step_event)
                yield f"data: {payload_str}\n\n"

            # Save in database
            db = SessionLocal()
            try:
                run_rec = ExecutionRun(
                    id=run_id,
                    workflow_id=payload.workflow_id or "adhoc",
                    status="completed",
                    input_prompt=payload.input_prompt,
                    output_result=final_output,
                    logs=logs,
                    completed_at=datetime.datetime.utcnow()
                )
                db.add(run_rec)
                db.commit()
            except Exception:
                pass
            finally:
                db.close()

        except Exception as e:
            err_data = json.dumps({"event": "workflow_error", "error": str(e)})
            yield f"data: {err_data}\n\n"

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no"
        }
    )

@router.get("/runs/{workflow_id}", response_model=List[ExecutionRunResponse])
def get_workflow_runs(workflow_id: str, db: Session = Depends(get_db)):
    return db.query(ExecutionRun).filter(ExecutionRun.workflow_id == workflow_id).order_by(ExecutionRun.created_at.desc()).limit(20).all()
