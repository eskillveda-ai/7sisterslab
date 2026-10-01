from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any

class McpConfigRequest(BaseModel):
    is_connected: bool = True
    page_id: str = "104928502918201"
    page_name: str = "Dr. Dinesh Agarwal Clinic"
    app_id: str = "849204918204918"
    access_token_snippet: str = "EAAO...verified"
    webhook_url: str = "https://api.7sisterslabs.com/webhooks/meta-booking"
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
    appointment_type: str = "MR"
    language: str = "English"
    full_name: str = ""
    company_name: str = ""
    age: Optional[str] = ""
    gender: Optional[str] = ""
    phone: Optional[str] = ""
    email: Optional[str] = ""
    doctor_name: Optional[str] = "Dr. Dinesh Agarwal"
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
    age: Optional[str] = None
    gender: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    doctor_name: Optional[str] = None
    appointment_type: Optional[str] = None

class MetaMessagingEvent(BaseModel):
    sender: Dict[str, str]
    recipient: Dict[str, str]
    timestamp: Optional[int] = None
    message: Optional[Dict[str, Any]] = None
    postback: Optional[Dict[str, Any]] = None

class ChatMessageRequest(BaseModel):
    prompt: str
    task_type: Optional[str] = "general" # slide, resume, chatdoc, image, song, carousel, poster, general
    language: Optional[str] = "as"
    file_name: Optional[str] = None
    file_size_bytes: Optional[int] = None # Strictly <= 5MB (5,242,880 bytes)
    file_type: Optional[str] = None # pdf, ppt, pptx, doc, docx, json, txt
    file_content: Optional[str] = None
    template_id: Optional[str] = None
    max_tokens: Optional[int] = None

class ChatMessageResponse(BaseModel):
    status: str = "success"
    task_type: str
    language: str
    model_used: str
    provider: str # deepseek or gemini
    reply_text: str
    tokens_used: int
    creation_data: Optional[Dict[str, Any]] = None
    file_info: Optional[Dict[str, Any]] = None

class SocialLoginRequest(BaseModel):
    provider: str = "google" # google, facebook, github, linkedin
    token: Optional[str] = None
    email: str
    full_name: str
    avatar_url: Optional[str] = None
    user_id: Optional[str] = None
    preferred_language: Optional[str] = "as"

class UserProfileResponse(BaseModel):
    id: str
    email: str
    full_name: str
    avatar_url: Optional[str] = None
    provider: str
    plan: str = "pro"
    preferred_language: str = "as"
    created_at: Optional[Any] = None
    updated_at: Optional[Any] = None

class SaveLastChatRequest(BaseModel):
    user_id: str
    user_prompt: str
    reply_text: str
    task_type: Optional[str] = "general"
    language: Optional[str] = "as"
    model_used: Optional[str] = "gemini-3.6-flash"
    creation_data: Optional[Dict[str, Any]] = None

class LastChatResponse(BaseModel):
    status: str = "success"
    user_id: str
    session: Optional[Dict[str, Any]] = None
    messages: Optional[List[Dict[str, Any]]] = None

# ==================== Web App Agent Platform Models ====================

class CreateProjectRequest(BaseModel):
    user_id: str = "guest"
    name: str
    summary_idea: str

class GenerateDescriptionRequest(BaseModel):
    name: str
    summary_idea: str
    project_id: Optional[str] = None

class SelectLogoRequest(BaseModel):
    project_id: str
    logo_id: str
    logo_data: Dict[str, Any]

class GenerateCollagesRequest(BaseModel):
    project_id: str
    logo: Optional[Dict[str, Any]] = None
    detailed_description: Optional[str] = None

class SelectCollageRequest(BaseModel):
    project_id: str
    collage_id: str
    collage_data: Dict[str, Any]

class StitchEnhanceRequest(BaseModel):
    project_id: str
    user_social_token: Optional[str] = None
    user_email: Optional[str] = None

class SelectFinalScreensRequest(BaseModel):
    project_id: str
    screens: List[Dict[str, Any]]

class GitHubCreateRepoRequest(BaseModel):
    project_id: str
    repo_name: Optional[str] = None
    github_token: Optional[str] = None
    description: Optional[str] = None

class MergeBranchRequest(BaseModel):
    project_id: str
    branch_name: str
    target_branch: str = "develop"
    approved_by_user: bool = True
    github_token: Optional[str] = None

class VercelDeployRequest(BaseModel):
    project_id: str
    branch: str = "develop"
    vercel_token: Optional[str] = None

class VercelPromoteRequest(BaseModel):
    project_id: str
    preview_deployment_id: Optional[str] = None
    vercel_token: Optional[str] = None

class ConnectGithubRequest(BaseModel):
    github_token: str

class ConnectVercelRequest(BaseModel):
    vercel_token: str

class ApproveLogoRequest(BaseModel):
    project_id: str
    logo_id: str
    logo_data: Dict[str, Any]

class ApproveWebDesignRequest(BaseModel):
    project_id: str
    collage_id: str
    collage_data: Dict[str, Any]
    figma_url: Optional[str] = None

class SelectCodingAgentRequest(BaseModel):
    project_id: str
    agent_id: str = "gemini" # gemini, gpt, claude, deepseek
    model: str = "gemini-3.8-flash"
    agent_data: Optional[Dict[str, Any]] = None

class SandboxMicroservicesRequest(BaseModel):
    project_id: str
    github_token: Optional[str] = None

class ApprovePullRequestRequest(BaseModel):
    project_id: str
    pr_id: Optional[str] = None
    branch_name: str = "feature/microservices-arch"
    target_branch: str = "develop"
    github_token: Optional[str] = None




