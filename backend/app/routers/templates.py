from fastapi import APIRouter
from ..templates_data import PRESET_TEMPLATES
from ..engine.tools import tool_registry

templates_router = APIRouter(prefix="/api/templates", tags=["Templates"])
tools_router = APIRouter(prefix="/api/tools", tags=["Tools"])

@templates_router.get("")
def get_templates():
    return PRESET_TEMPLATES

@templates_router.get("/{template_id}")
def get_template(template_id: str):
    for t in PRESET_TEMPLATES:
        if t["id"] == template_id:
            return t
    return None

@tools_router.get("")
def list_available_tools():
    return tool_registry.list_tools()
