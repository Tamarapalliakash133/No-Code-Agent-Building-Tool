from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field
import datetime

class WorkflowBase(BaseModel):
    name: str
    description: Optional[str] = ""
    graph_data: Dict[str, Any] = Field(default_factory=dict)

class WorkflowCreate(WorkflowBase):
    pass

class WorkflowUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    graph_data: Optional[Dict[str, Any]] = None

class WorkflowResponse(WorkflowBase):
    id: str
    created_at: datetime.datetime
    updated_at: datetime.datetime

    class Config:
        from_attributes = True

class ExecutionRequest(BaseModel):
    workflow_id: Optional[str] = None
    graph_data: Optional[Dict[str, Any]] = None
    input_prompt: str
    api_keys: Optional[Dict[str, str]] = Field(default_factory=dict)

class ExecutionRunResponse(BaseModel):
    id: str
    workflow_id: str
    status: str
    input_prompt: str
    output_result: Optional[str] = ""
    logs: List[Dict[str, Any]] = Field(default_factory=list)
    created_at: datetime.datetime
    completed_at: Optional[datetime.datetime] = None

    class Config:
        from_attributes = True
