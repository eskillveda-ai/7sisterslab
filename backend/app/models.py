from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any

class McpConfigRequest(BaseModel):
    is_connected: bool = True
    page_id: str = "104928502918201"
    page_name: str = "7SistersLab Healthcare Meta Page"
    app_id: str = "849204918204918"
    access_token_snippet: str = "EAAO...verified"
    webhook_url: str = "https://api.7sisterslab.com/webhooks/meta-booking"
    calendar_account: str = "sujeetpandey502@gmail.com"

class McpConfigResponse(BaseModel):
    status: str = "success"
    is_connected: bool
    page_id: str
    page_name: str
    calendar_account: str
    last_verified: str
    available_tools: List[str]

class MrBookingSessionState(BaseModel):
    session_id: str
    sender_id: str
    channel: str = "messenger"
    step: str = "TRIGGERED"
    language: str = "English"
    full_name: str = ""
    company_name: str = ""
    selected_slot: str = ""
    selected_date: str = ""
    calendar_event_id: Optional[str] = None
    calendar_invite_link: Optional[str] = None
    created_at: str = ""
    updated_at: str = ""

class AgentStepRequest(BaseModel):
    session_id: Optional[str] = None
    sender_id: Optional[str] = "fb-user-7sisters"
    user_input: str
    bypass_ist_window: bool = True
    session_state: Optional[MrBookingSessionState] = None

class McpToolLog(BaseModel):
    tool_name: str
    timestamp: str
    args: Dict[str, Any]
    result: Dict[str, Any]

class AgentStepResponse(BaseModel):
    next_session: MrBookingSessionState
    response_message: str
    mcp_tool_call: Optional[McpToolLog] = None
    calendar_invite_link: Optional[str] = None

class ExistingBookingRecord(BaseModel):
    booking_id: str
    sender_id: str
    full_name: str
    company_name: str
    month_year: str
    slot_time: str
    calendar_link: str

class MetaMessagingEvent(BaseModel):
    sender: Dict[str, str]
    recipient: Dict[str, str]
    timestamp: Optional[int] = None
    message: Optional[Dict[str, Any]] = None
    postback: Optional[Dict[str, Any]] = None
