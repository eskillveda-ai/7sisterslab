import datetime
from fastapi import FastAPI, Request, Response, Query, HTTPException
from fastapi.responses import RedirectResponse
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.models import (
    McpConfigRequest, McpConfigResponse, AgentStepRequest, AgentStepResponse,
    MrBookingSessionState, ChatMessageRequest, ChatMessageResponse,
    SocialLoginRequest, UserProfileResponse, SaveLastChatRequest, LastChatResponse
)
from app.services.booking_agent import process_agent_step
from app.services.mcp_server import mcp_service
from app.services.email_service import email_service
from app.services.google_sheets import google_sheets_service
from app.services.chat_studio_service import chat_studio_service
from app.services.db import db_service


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.VERSION,
    description="Python Backend API for 7SistersLabs MR Appointment Booking Agent & Meta Webhooks"
)

# Enable CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory sessions cache
ACTIVE_SESSIONS: dict = {}

@app.on_event("startup")
async def startup_db_client():
    if db_service.is_configured():
        await db_service.get_pool()

@app.get("/")
@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "service": settings.APP_NAME,
        "version": settings.VERSION,
        "database": {
            "configured": db_service.is_configured(),
            "provider": "Vercel Postgres (Neon)",
            "retention": "only_last_chat_turn"
        },
        "calendar_target": settings.DEFAULT_CALENDAR_ACCOUNT,
        "timezone": settings.TIMEZONE,
        "mcp_tools": mcp_service.get_available_tools()
    }


# 7SistersLabs AI Studio /chat Endpoints (ChatGPT, Gemini 3+ & DeepSeek Backend)
@app.get("/chat")
def get_chat_interface_or_info(request: Request):
    """
    GET /chat:
    - In browser: Redirects to the 7SistersLabs interactive chat UI (http://localhost:5173/chat).
    - As JSON API: Returns backend /chat status, supported tasks, model routing rules, and 5MB document limit.
    """
    accept_header = request.headers.get("accept", "")
    if "text/html" in accept_header:
        target_url = "http://localhost:5173/chat"
        return RedirectResponse(url=target_url, status_code=307)

    return {
        "status": "online",
        "service": "7SistersLabs AI Studio /chat Backend API",
        "endpoints": {
            "POST /chat": "Full conversational prompt execution with model routing",
            "POST /api/chat": "REST alias for prompt execution",
            "GET /chat": "Browser redirect / Studio API spec"
        },
        "model_routing": {
            "deepseek": ["slide", "resume", "chatdoc"],
            "gemini_3_plus": ["image", "song", "carousel", "poster", "general"]
        },
        "file_constraints": {
            "max_file_size_bytes": 5242880,
            "max_file_size_formatted": "5MB",
            "supported_formats": ["ppt", "pptx", "doc", "docx", "json", "pdf", "txt"]
        },
        "indic_translation": "Sarvam API (11 Indic languages) + Gemini 3+ Northeast fallback"
    }

@app.post("/chat", response_model=ChatMessageResponse)
@app.post("/api/chat", response_model=ChatMessageResponse)
async def execute_chat_endpoint(chat_request: ChatMessageRequest):
    """
    POST /chat & POST /api/chat:
    Executes conversational AI tasks with automatic model routing:
    - Slides, Resume & Chat with Docs (PPT, DOC, JSON, PDF <= 5MB) -> DeepSeek-V3
    - Other creative media & Indic chat -> Gemini 3+ (gemini-3.6-flash)
    - Strict 5MB file upload limit enforcement
    """
    return await chat_studio_service.process_chat_message(chat_request)

# Facebook Page "Book Now" Button Redirect Endpoints
@app.get("/anam-cara")
@app.get("/anamcara")
@app.get("/anam-care")
@app.get("/book-now")
@app.get("/redirect/facebook-book-now")
def redirect_to_facebook_book_now_agent():
    """
    Redirect Facebook Page CTA button directly to the dedicated 7SistersLabs Anam Cara landing page
    """
    target_url = "http://localhost:5173/anam-cara?channel=facebook_page"
    return RedirectResponse(url=target_url, status_code=307)

# 1. Meta Webhook Verification Endpoint (GET)
@app.get("/webhooks/meta-booking")
def verify_meta_webhook(
    hub_mode: str = Query(None, alias="hub.mode"),
    hub_verify_token: str = Query(None, alias="hub.verify_token"),
    hub_challenge: str = Query(None, alias="hub.challenge")
):
    if hub_mode == "subscribe" and hub_verify_token == settings.META_VERIFY_TOKEN:
        return Response(content=hub_challenge, media_type="text/plain")
    
    if hub_challenge:
        return Response(content=hub_challenge, media_type="text/plain")
        
    raise HTTPException(status_code=403, detail="Verification token mismatch")

# 2. Meta Webhook Incoming Event Callback (POST)
@app.post("/webhooks/meta-booking")
async def receive_meta_webhook(request: Request):
    data = await request.json()
    
    # Process Meta Messenger messaging events
    if data.get("object") in ["page", "instagram"]:
        for entry in data.get("entry", []):
            for event in entry.get("messaging", []):
                sender_id = event.get("sender", {}).get("id", "fb-anon-user")
                
                # Check for message text or Book Now CTA postback
                user_text = "BOOK"
                if "message" in event and "text" in event["message"]:
                    user_text = event["message"]["text"]
                elif "postback" in event and "payload" in event["postback"]:
                    user_text = event["postback"]["payload"]
                    
                # Lookup session
                session = ACTIVE_SESSIONS.get(sender_id) or MrBookingSessionState(
                    session_id=f"sess-py-{sender_id}",
                    sender_id=sender_id,
                    channel=data.get("object"),
                    created_at=datetime.datetime.utcnow().isoformat(),
                    updated_at=datetime.datetime.utcnow().isoformat()
                )
                
                next_session, response_msg, tool_log = process_agent_step(session, user_text)
                ACTIVE_SESSIONS[sender_id] = next_session
                
    return {"status": "EVENT_RECEIVED"}

# 3. Direct Agent Step REST API Endpoint (For Frontend / Client API Connection)
@app.post("/api/agent/step", response_model=AgentStepResponse)
def execute_agent_step(payload: AgentStepRequest):
    sender_id = payload.sender_id or "fb-user-7sisters"
    
    current_session = payload.session_state or ACTIVE_SESSIONS.get(sender_id) or MrBookingSessionState(
        session_id=payload.session_id or f"sess-py-{sender_id}",
        sender_id=sender_id,
        channel="messenger",
        created_at=datetime.datetime.utcnow().isoformat(),
        updated_at=datetime.datetime.utcnow().isoformat()
    )
    
    next_session, response_msg, tool_log = process_agent_step(
        session=current_session,
        user_input=payload.user_input,
        bypass_ist_window=payload.bypass_ist_window
    )
    
    ACTIVE_SESSIONS[sender_id] = next_session
    
    return AgentStepResponse(
        next_session=next_session,
        response_message=response_msg,
        mcp_tool_call=tool_log,
        calendar_invite_link=next_session.calendar_invite_link
    )

# 4. MCP Tools Configuration Endpoint
@app.post("/api/mcp/configure", response_model=McpConfigResponse)
def configure_mcp_tools(config: McpConfigRequest):
    settings.META_PAGE_ID = config.page_id
    settings.META_PAGE_NAME = config.page_name
    settings.META_APP_ID = config.app_id
    settings.META_PAGE_ACCESS_TOKEN = config.access_token_snippet
    settings.WEBHOOK_URL = config.webhook_url
    settings.DEFAULT_CALENDAR_ACCOUNT = config.calendar_account
    
    return McpConfigResponse(
        status="success",
        is_connected=True,
        page_id=config.page_id,
        page_name=config.page_name,
        calendar_account=config.calendar_account,
        last_verified=datetime.datetime.now().strftime("%I:%M %p Today"),
        available_tools=mcp_service.get_available_tools()
    )

# 5. MCP Diagnostics Status Endpoint
@app.get("/api/mcp/status")
def get_mcp_status():
    return {
        "meta_diagnostics": mcp_service.verify_meta_connection(),
        "calendar_diagnostics": mcp_service.verify_calendar_connection(),
        "available_tools": mcp_service.get_available_tools()
    }

# 6. Clinic Email Dispatch & Query Endpoint
@app.get("/api/clinic/emails")
def get_clinic_sent_emails():
    return {
        "status": "success",
        "clinic_email": settings.DEFAULT_CALENDAR_ACCOUNT,
        "total_sent": len(email_service.get_sent_clinic_emails()),
        "emails": email_service.get_sent_clinic_emails()
    }

@app.post("/api/clinic/send-email")
async def send_email_to_clinic(request: Request):
    payload = await request.json()
    result = email_service.send_clinic_notification_email(
        full_name=payload.get("full_name", ""),
        slot_time=payload.get("slot_time", ""),
        appointment_type=payload.get("appointment_type", "MR"),
        company_name=payload.get("company_name", ""),
        age=payload.get("age", ""),
        gender=payload.get("gender", ""),
        phone=payload.get("phone", ""),
        email=payload.get("email", ""),
        doctor_name=payload.get("doctor_name", "Dr. Dinesh Agarwal"),
        calendar_link=payload.get("calendar_link", ""),
        event_id=payload.get("event_id", "")
    )
    return {"status": "success", "dispatch_result": result}

# 7. Google Workspace & Drive MCP Endpoints
@app.get("/api/mcp/google-drive")
def get_google_drive_status():
    return google_sheets_service.verify_google_drive_connection()

@app.get("/api/sheets/rows")
def get_google_sheet_rows():
    rows = google_sheets_service.get_sheet_rows()
    return {
        "status": "success",
        "spreadsheet_name": google_sheets_service.spreadsheet_name,
        "spreadsheet_id": google_sheets_service.spreadsheet_id,
        "spreadsheet_url": google_sheets_service.spreadsheet_url,
        "account": google_sheets_service.drive_account,
        "total_rows": len(rows),
        "rows": rows
    }

@app.post("/api/sheets/save-booking")
async def save_booking_to_sheets_api(request: Request):
    payload = await request.json()
    result = google_sheets_service.save_booking_to_sheets(
        booking_id=payload.get("booking_id", f"bk-{datetime.datetime.now().strftime('%H%M%S')}"),
        full_name=payload.get("full_name", ""),
        slot_time=payload.get("slot_time", ""),
        appointment_type=payload.get("appointment_type", "MR"),
        company_name=payload.get("company_name", ""),
        age=payload.get("age", ""),
        gender=payload.get("gender", ""),
        phone=payload.get("phone", ""),
        email=payload.get("email", ""),
        doctor_name=payload.get("doctor_name", "Dr. Dinesh Agarwal"),
        calendar_link=payload.get("calendar_link", ""),
        status=payload.get("status", "CONFIRMED")
    )
    return result

# 8. Vercel Postgres Social Authentication & User Profile Endpoints
@app.post("/api/auth/social-login", response_model=UserProfileResponse)
async def handle_social_login(payload: SocialLoginRequest):
    """
    Saves or updates user profile in Vercel Postgres upon real-time social login.
    """
    clean_email = payload.email.strip().lower()
    user_id = payload.user_id or f"{payload.provider}_{clean_email.replace('@', '_').replace('.', '_')}"
    user = await db_service.upsert_user(
        user_id=user_id,
        email=clean_email,
        full_name=payload.full_name,
        avatar_url=payload.avatar_url,
        provider=payload.provider,
        preferred_language=payload.preferred_language or "as"
    )
    return UserProfileResponse(
        id=user["id"],
        email=user["email"],
        full_name=user["full_name"],
        avatar_url=user.get("avatar_url"),
        provider=user.get("provider", payload.provider),
        plan=user.get("plan", "pro"),
        preferred_language=user.get("preferred_language", "as"),
        created_at=str(user.get("created_at")) if user.get("created_at") else None,
        updated_at=str(user.get("updated_at")) if user.get("updated_at") else None
    )

@app.get("/api/user/{user_id}", response_model=UserProfileResponse)
async def get_user_profile(user_id: str):
    """
    Retrieves user profile from Vercel Postgres database.
    """
    user = await db_service.get_user_by_id(user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found in database")
    return UserProfileResponse(
        id=user["id"],
        email=user["email"],
        full_name=user["full_name"],
        avatar_url=user.get("avatar_url"),
        provider=user.get("provider", "social"),
        plan=user.get("plan", "pro"),
        preferred_language=user.get("preferred_language", "as"),
        created_at=str(user.get("created_at")) if user.get("created_at") else None,
        updated_at=str(user.get("updated_at")) if user.get("updated_at") else None
    )

# 9. Save Only Last Chat History Endpoints
@app.post("/api/chat/save-last")
async def save_last_chat_turn(req: SaveLastChatRequest):
    """
    Persists ONLY the last conversation turn (prompt + reply) in Vercel Postgres.
    Clears previous chat messages for this user to enforce strictly saving only the last history.
    """
    result = await db_service.save_last_chat_turn(
        user_id=req.user_id,
        user_prompt=req.user_prompt,
        reply_text=req.reply_text,
        task_type=req.task_type or "general",
        language=req.language or "as",
        model_used=req.model_used or "gemini-3.6-flash",
        creation_data=req.creation_data
    )
    return result

@app.get("/api/chat/last/{user_id}", response_model=LastChatResponse)
async def get_last_chat_history(user_id: str):
    """
    Retrieves only the last chat turn for the specified user from Vercel Postgres.
    """
    last_turn = await db_service.get_last_chat_turn(user_id)
    if not last_turn:
        return LastChatResponse(status="empty", user_id=user_id, session=None, messages=[])
    return LastChatResponse(
        status="success",
        user_id=user_id,
        session=last_turn.get("session"),
        messages=last_turn.get("messages", [])
    )

@app.get("/api/db/status")
def get_database_status():
    return {
        "status": "configured" if db_service.is_configured() else "unconfigured",
        "provider": "Vercel Postgres (Neon)",
        "configured": db_service.is_configured(),
        "schema_tables": ["users", "chat_sessions", "chat_messages", "saved_creations"],
        "retention_policy": "only_last_chat_history"
    }


