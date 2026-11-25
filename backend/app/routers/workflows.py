import uuid
from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Workflow
from ..schemas import WorkflowCreate, WorkflowUpdate, WorkflowResponse
from ..templates_data import PRESET_TEMPLATES

router = APIRouter(prefix="/api/workflows", tags=["Workflows"])

@router.get("", response_model=List[WorkflowResponse])
def get_all_workflows(db: Session = Depends(get_db)):
    workflows = db.query(Workflow).order_by(Workflow.updated_at.desc()).all()
    # Seed default template if empty
    if not workflows:
        for t in PRESET_TEMPLATES:
            wf = Workflow(
                id=t["id"],
                name=t["name"],
                description=t["description"],
                graph_data=t["graph_data"]
            )
            db.add(wf)
        db.commit()
        workflows = db.query(Workflow).all()
    return workflows

@router.post("", response_model=WorkflowResponse)
def create_workflow(payload: WorkflowCreate, db: Session = Depends(get_db)):
    new_id = f"wf_{uuid.uuid4().hex[:10]}"
    workflow = Workflow(
        id=new_id,
        name=payload.name,
        description=payload.description or "",
        graph_data=payload.graph_data or {}
    )
    db.add(workflow)
    db.commit()
    db.refresh(workflow)
    return workflow

@router.get("/{workflow_id}", response_model=WorkflowResponse)
def get_workflow(workflow_id: str, db: Session = Depends(get_db)):
    workflow = db.query(Workflow).filter(Workflow.id == workflow_id).first()
    if not workflow:
        raise HTTPException(status_code=404, detail="Workflow not found")
    return workflow

@router.put("/{workflow_id}", response_model=WorkflowResponse)
def update_workflow(workflow_id: str, payload: WorkflowUpdate, db: Session = Depends(get_db)):
    workflow = db.query(Workflow).filter(Workflow.id == workflow_id).first()
    if not workflow:
        raise HTTPException(status_code=404, detail="Workflow not found")
    
    if payload.name is not None:
        workflow.name = payload.name
    if payload.description is not None:
        workflow.description = payload.description
    if payload.graph_data is not None:
        workflow.graph_data = payload.graph_data

    db.commit()
    db.refresh(workflow)
    return workflow

@router.delete("/{workflow_id}")
def delete_workflow(workflow_id: str, db: Session = Depends(get_db)):
    workflow = db.query(Workflow).filter(Workflow.id == workflow_id).first()
    if not workflow:
        raise HTTPException(status_code=404, detail="Workflow not found")
    db.delete(workflow)
    db.commit()
    return {"status": "success", "message": f"Workflow {workflow_id} deleted."}
