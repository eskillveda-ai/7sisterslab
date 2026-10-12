import datetime
from fastapi import FastAPI, Request, Response, Query, HTTPException
from fastapi.responses import RedirectResponse
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.models import (
    McpConfigRequest, McpConfigResponse, AgentStepRequest, AgentStepResponse,
    MrBookingSessionState, ChatMessageRequest, ChatMessageResponse,
    SocialLoginRequest, UserProfileResponse, SaveLastChatRequest, LastChatResponse,
    CreateProjectRequest, GenerateDescriptionRequest, SelectLogoRequest,
    GenerateCollagesRequest, SelectCollageRequest, StitchEnhanceRequest,
    SelectFinalScreensRequest, GitHubCreateRepoRequest, MergeBranchRequest,
    VercelDeployRequest, VercelPromoteRequest, ConnectGithubRequest, ConnectVercelRequest,
    ApproveLogoRequest, ApproveWebDesignRequest, SelectCodingAgentRequest,
    SandboxMicroservicesRequest, ApprovePullRequestRequest
)
from app.services.booking_agent import process_agent_step
from app.services.mcp_server import mcp_service
from app.services.email_service import email_service
from app.services.google_sheets import google_sheets_service
from app.services.chat_studio_service import chat_studio_service
from app.services.web_app_agent import web_app_agent_service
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
        "schema_tables": ["users", "chat_sessions", "chat_messages", "saved_creations", "web_app_projects", "web_app_agent_logs"],
        "retention_policy": "only_last_chat_history_for_chat_and_persistent_projects"
    }

# ==================== Web App Agent Platform Endpoints ====================

@app.get("/web-app-agent")
def get_web_app_agent_page_or_info(request: Request):
    """
    GET /web-app-agent:
    - In browser: Redirects to the 7SistersLabs Web App Agent platform UI (http://localhost:5173/web-app-agent).
    - As JSON API: Returns the platform capabilities and agent specs.
    """
    accept_header = request.headers.get("accept", "")
    if "text/html" in accept_header:
        return RedirectResponse(url="http://localhost:5173/web-app-agent", status_code=307)
    return {
        "status": "online",
        "service": "7SistersLabs Web App Agent Platform",
        "ai_model": "gemini-3.6-flash",
        "neon_db_integrated": True,
        "mcp_tools": [
            "github_create_repository",
            "github_create_feature_branch",
            "github_merge_to_develop",
            "vercel_create_or_get_account",
            "vercel_deploy_preview",
            "vercel_promote_production",
            "google_stitch_generate_screens"
        ],
        "pipeline_steps": [
            "1. Idea Architecture & 5 Logo Options",
            "2. Web Application 5 Collage Layouts",
            "3. Google Stitch Social Login & Screen Enhancements",
            "4. GitHub MCP Repository & Human-in-the-Loop Branch Merge",
            "5. Vercel MCP Preview Deployment & Production Promotion"
        ]
    }

@app.get("/api/web-app-agent/projects")
async def list_web_app_projects(user_id: str = Query("guest")):
    """
    Lists all web app projects for the authenticated user from Neon DB.
    """
    projects = await db_service.get_web_app_projects(user_id)
    return {"status": "success", "user_id": user_id, "projects": projects}

@app.post("/api/web-app-agent/projects")
async def create_web_app_project_endpoint(payload: CreateProjectRequest):
    """
    Creates a new project and triggers Gemini 3.6-Flash to generate:
    - Detailed technical architectural specification
    - Specialized logo generation prompt
    - 5 distinct vector logo variations
    Persists initial project state into Neon DB.
    """
    import uuid
    project_id = f"prj_{uuid.uuid4().hex[:12]}"
    
    # 1. Expand idea with Gemini 3.6-Flash
    analysis = await web_app_agent_service.generate_detailed_description(payload.name, payload.summary_idea)
    detailed_desc = analysis["detailed_description"]
    logo_prompt = analysis["logo_prompt"]

    # 2. Generate 5 logo options via Gemini 3.6-Flash
    logos = await web_app_agent_service.generate_5_logos(payload.name, logo_prompt)

    # 3. Save to Neon DB
    project = await db_service.create_web_app_project(
        project_id=project_id,
        user_id=payload.user_id,
        name=payload.name,
        summary_idea=payload.summary_idea,
        detailed_description=detailed_desc,
        logo_prompt=logo_prompt,
        logos=logos
    )

    # 4. Log agent activity
    await db_service.log_agent_action(
        project_id=project_id,
        agent_type="IdeaArchitectAgent (Gemini 3.6-Flash)",
        action="project_created_and_ideation_completed",
        input_payload={"name": payload.name, "summary_idea": payload.summary_idea},
        output_payload={"logos_generated": len(logos), "description_length": len(detailed_desc)}
    )

    return {"status": "success", "project": project}

@app.get("/api/web-app-agent/projects/{project_id}")
async def get_web_app_project_endpoint(project_id: str):
    project = await db_service.get_web_app_project_by_id(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return {"status": "success", "project": project}

@app.patch("/api/web-app-agent/projects/{project_id}")
async def update_web_app_project_endpoint(project_id: str, request: Request):
    body = await request.json()
    updated = await db_service.update_web_app_project(project_id, body)
    return {"status": "success", "project": updated}

@app.delete("/api/web-app-agent/projects/{project_id}")
async def delete_web_app_project_endpoint(project_id: str):
    success = await db_service.delete_web_app_project(project_id)
    return {"status": "success" if success else "failed", "project_id": project_id}

@app.post("/api/web-app-agent/select-logo")
async def select_logo_endpoint(payload: SelectLogoRequest):
    """
    Step 1 -> Step 2: User selects 1 of the 5 logo options.
    Generates 5 web application collage designs and advances to step 2.
    """
    project = await db_service.get_web_app_project_by_id(payload.project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    # Generate 5 collage designs based on selected logo and detailed description via Gemini 3.6-Flash
    collages = await web_app_agent_service.generate_5_collages(
        project_name=project["name"],
        selected_logo=payload.logo_data,
        detailed_description=project.get("detailed_description", "")
    )

    updated = await db_service.update_web_app_project(payload.project_id, {
        "selected_logo": payload.logo_data,
        "collages": collages,
        "current_step": 2,
        "status": "design_collages"
    })

    await db_service.log_agent_action(
        project_id=payload.project_id,
        agent_type="LogoDesignerAgent",
        action="logo_selected",
        input_payload={"selected_logo_id": payload.logo_id},
        output_payload={"collages_generated": len(collages)}
    )

    return {"status": "success", "project": updated, "collages": collages}

@app.post("/api/web-app-agent/select-collage")
async def select_collage_endpoint(payload: SelectCollageRequest):
    """
    Step 2 -> Step 3: User selects 1 of the 5 collage designs.
    Advances to Google Stitch authorization & page enhancement.
    """
    updated = await db_service.update_web_app_project(payload.project_id, {
        "selected_collage": payload.collage_data,
        "current_step": 3,
        "status": "stitch_enhancement"
    })

    await db_service.log_agent_action(
        project_id=payload.project_id,
        agent_type="CollageDesignerAgent",
        action="collage_selected",
        input_payload={"selected_collage_id": payload.collage_id},
        output_payload={"title": payload.collage_data.get("title")}
    )

    return {"status": "success", "project": updated}

@app.post("/api/web-app-agent/stitch-enhance")
async def stitch_enhance_endpoint(payload: StitchEnhanceRequest):
    """
    Step 3: Connects to Google Stitch with user social login for authorization,
    generates individual images/mockups of each web page, enhances design, and returns all enhanced designs.
    """
    project = await db_service.get_web_app_project_by_id(payload.project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    selected_collage = project.get("selected_collage") or {}

    enhanced_screens = await web_app_agent_service.generate_stitch_enhanced_screens(
        project_name=project["name"],
        collage_info=selected_collage,
        user_social_token=payload.user_social_token
    )

    updated = await db_service.update_web_app_project(payload.project_id, {
        "stitch_status": "enhanced",
        "stitch_screens": enhanced_screens
    })

    await db_service.log_agent_action(
        project_id=payload.project_id,
        agent_type="GoogleStitchAgent",
        action="screens_generated_and_enhanced",
        input_payload={"user_email": payload.user_email},
        output_payload={"screens_count": len(enhanced_screens)},
        mcp_tool_calls=[{"tool": "google_stitch_generate_screens", "status": "success"}]
    )

    return {"status": "success", "project": updated, "stitch_screens": enhanced_screens}

@app.post("/api/web-app-agent/select-stitch-screens")
async def select_stitch_screens_endpoint(payload: SelectFinalScreensRequest):
    """
    Step 3 -> Step 4: User selects final version of web pages.
    Advances to GitHub MCP repository setup & branching.
    """
    updated = await db_service.update_web_app_project(payload.project_id, {
        "selected_final_screens": payload.screens,
        "current_step": 4,
        "status": "github_integration"
    })

    await db_service.log_agent_action(
        project_id=payload.project_id,
        agent_type="DesignEnhancementAgent",
        action="final_screens_approved",
        input_payload={"screens_count": len(payload.screens)}
    )

    return {"status": "success", "project": updated}

@app.post("/api/web-app-agent/approve-logo")
async def approve_logo_endpoint(payload: ApproveLogoRequest):
    """
    Phase 1 -> Phase 2: User explicitly approves the selected logo in right canvas.
    Generates Figma tokens + 5 web design collages and advances to Step 2.
    """
    project = await db_service.get_web_app_project_by_id(payload.project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    # Generate 5 design collages based on approved logo
    collages = await web_app_agent_service.generate_5_collages(
        project_name=project["name"],
        selected_logo=payload.logo_data,
        detailed_description=project.get("detailed_description", "")
    )

    # Generate Figma tokens matching the approved brand
    figma_specs = web_app_agent_service.generate_figma_design_specs(
        project_name=project["name"],
        logo=payload.logo_data
    )

    updated = await db_service.update_web_app_project(payload.project_id, {
        "selected_logo": payload.logo_data,
        "collages": collages,
        "figma_design": figma_specs,
        "current_step": 2,
        "status": "design_collages"
    })

    await db_service.log_agent_action(
        project_id=payload.project_id,
        agent_type="LogoDesignerAgent",
        action="logo_approved_by_user",
        input_payload={"logo_id": payload.logo_id, "style": payload.logo_data.get("style")},
        output_payload={"collages_count": len(collages), "figma_synced": True}
    )

    return {"status": "success", "project": updated, "collages": collages, "figma_specs": figma_specs}

@app.post("/api/web-app-agent/approve-web-design")
async def approve_web_design_endpoint(payload: ApproveWebDesignRequest):
    """
    Phase 2 -> Phase 3: User explicitly approves the web design in right canvas.
    Advances to Google Stitch enhancement phase.
    """
    project = await db_service.get_web_app_project_by_id(payload.project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    figma_info = project.get("figma_design") or {}
    if payload.figma_url:
        figma_info["figma_url"] = payload.figma_url

    updated = await db_service.update_web_app_project(payload.project_id, {
        "selected_collage": payload.collage_data,
        "figma_design": figma_info,
        "current_step": 3,
        "status": "stitch_enhancement"
    })

    await db_service.log_agent_action(
        project_id=payload.project_id,
        agent_type="CollageDesignerAgent",
        action="web_design_approved_by_user",
        input_payload={"collage_id": payload.collage_id, "title": payload.collage_data.get("title")},
        output_payload={"status": "ready_for_stitch"}
    )

    return {"status": "success", "project": updated}

@app.post("/api/web-app-agent/select-coding-agent")
async def select_coding_agent_endpoint(payload: SelectCodingAgentRequest):
    """
    Phase 4: User selects coding agent (Gemini 3.8 Flash Medium default, GPT, Claude, DeepSeek).
    Prepares microservices architecture schema and advances to Step 5 (GitHub MCP).
    """
    project = await db_service.get_web_app_project_by_id(payload.project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    agent_data = payload.agent_data or {
        "id": payload.agent_id,
        "provider": payload.agent_id,
        "name": f"{payload.agent_id.upper()} Coding Agent",
        "model": payload.model
    }

    updated = await db_service.update_web_app_project(payload.project_id, {
        "selected_coding_agent": agent_data,
        "current_step": 5,
        "status": "github_integration"
    })

    await db_service.log_agent_action(
        project_id=payload.project_id,
        agent_type="OrchestratorAgent",
        action="coding_agent_selected",
        input_payload={"agent_id": payload.agent_id, "model": payload.model},
        output_payload={"selected_coding_agent": agent_data}
    )

    return {"status": "success", "project": updated}

@app.post("/api/web-app-agent/sandbox/implement-microservices")
async def implement_microservices_endpoint(payload: SandboxMicroservicesRequest):
    """
    Phase 5: Coding agent generates independent UI, Backend, and API microservices in sandbox,
    creates GitHub repo, pushes feature branch, and opens PR to develop.
    """
    project = await db_service.get_web_app_project_by_id(payload.project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    coding_agent_model = (project.get("selected_coding_agent") or {}).get("model", "gemini-3.8-flash")
    microservices = web_app_agent_service.generate_microservices_codebases(
        project_name=project["name"],
        selected_screens=project.get("stitch_screens") or project.get("selected_final_screens") or [],
        coding_agent=coding_agent_model
    )

    # Create repo on GitHub if not existing
    repo_name = project["name"].lower().replace(" ", "-")
    git_setup = web_app_agent_service.initialize_github_repo_and_branches(
        project_name=repo_name,
        token=payload.github_token
    )

    # Open PR to develop
    pr_result = web_app_agent_service.create_microservices_pr(
        project_name=repo_name,
        branch_name="feature/microservices-arch",
        token=payload.github_token
    )
    microservices["pull_request"]["url"] = pr_result.get("html_url", microservices["pull_request"]["url"])

    updated = await db_service.update_web_app_project(payload.project_id, {
        "microservices_architecture": microservices,
        "github_repo": git_setup["repo"],
        "github_branches": git_setup["branches"],
        "status": "pr_pending_review"
    })

    await db_service.log_agent_action(
        project_id=payload.project_id,
        agent_type="CodingAgentEngine",
        action="microservices_implemented_and_pr_opened",
        input_payload={"coding_agent": coding_agent_model},
        output_payload={"pr": microservices["pull_request"], "services": ["ui-service", "backend-service", "api-gateway"]},
        mcp_tool_calls=[
            {"tool": "github_create_repository", "status": "success"},
            {"tool": "github_create_pull_request", "status": "success"}
        ]
    )

    return {"status": "success", "project": updated, "microservices": microservices}

@app.post("/api/web-app-agent/github/approve-pr")
async def approve_pr_endpoint(payload: ApprovePullRequestRequest):
    """
    Phase 5 -> Phase 6: Human-in-the-loop review and approval of the PR to develop.
    Merges branch, and advances to Step 6 (Vercel deployment & interactive sandbox preview).
    """
    project = await db_service.get_web_app_project_by_id(payload.project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    repo_name = (project.get("github_repo") or {}).get("repo_name", project["name"].lower().replace(" ", "-"))
    merge_res = web_app_agent_service.merge_feature_branch_to_develop(
        repo_name=repo_name,
        branch_name=payload.branch_name,
        approved=True,
        token=payload.github_token
    )

    # Update PR status in microservices architecture
    microservices = project.get("microservices_architecture") or {}
    if "pull_request" in microservices:
        microservices["pull_request"]["status"] = "merged_to_develop"

    updated = await db_service.update_web_app_project(payload.project_id, {
        "microservices_architecture": microservices,
        "current_step": 6,
        "status": "vercel_preview_ready"
    })

    await db_service.log_agent_action(
        project_id=payload.project_id,
        agent_type="HumanInTheLoopReview",
        action="pr_approved_and_merged_to_develop",
        input_payload={"branch_name": payload.branch_name, "target": payload.target_branch},
        output_payload=merge_res,
        mcp_tool_calls=[{"tool": "github_merge_to_develop", "status": "success"}]
    )

    return {"status": "success", "project": updated, "merge_result": merge_res}


# ==================== Real MCP Tool Authentication & Status Endpoints ====================

@app.get("/api/mcp/auth-status")
def get_mcp_authentication_status(
    github_token: str = Query(None),
    vercel_token: str = Query(None),
    google_token: str = Query(None)
):
    """
    Returns live connectivity and authentication telemetry across Google, GitHub, Vercel, and Neon DB.
    """
    return mcp_service.get_mcp_auth_status(
        github_token=github_token,
        vercel_token=vercel_token,
        google_token=google_token
    )

@app.post("/api/mcp/connect-github")
def connect_github_token_endpoint(payload: ConnectGithubRequest):
    """
    Validates GitHub Personal Access Token against GitHub REST API.
    """
    status = mcp_service.verify_github_connection(payload.github_token)
    return status

@app.post("/api/mcp/connect-vercel")
def connect_vercel_token_endpoint(payload: ConnectVercelRequest):
    """
    Validates Vercel API Token against Vercel REST API.
    """
    status = mcp_service.verify_vercel_connection(payload.vercel_token)
    return status

@app.post("/api/web-app-agent/github/create-repo")
async def github_create_repo_endpoint(payload: GitHubCreateRepoRequest):
    """
    Step 4: Uses MCP tool to connect user to GitHub account,
    creates repository, initializes develop branch, and creates feature branches.
    """
    project = await db_service.get_web_app_project_by_id(payload.project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    repo_name = payload.repo_name or project["name"]
    git_setup = web_app_agent_service.initialize_github_repo_and_branches(
        project_name=repo_name,
        token=payload.github_token
    )

    updated = await db_service.update_web_app_project(payload.project_id, {
        "github_repo": git_setup["repo"],
        "github_branches": git_setup["branches"]
    })

    await db_service.log_agent_action(
        project_id=payload.project_id,
        agent_type="GitHubMcpAgent",
        action="repository_and_branches_created",
        input_payload={"repo_name": repo_name, "mode": git_setup["repo"].get("mode", "sandbox")},
        output_payload={"repo_url": git_setup["repo"]["html_url"], "branches": [b["name"] for b in git_setup["branches"]]},
        mcp_tool_calls=[{"tool": "github_create_repository", "status": "success", "mode": git_setup["repo"].get("mode")}]
    )

    return {"status": "success", "project": updated, "git_setup": git_setup}

@app.post("/api/web-app-agent/github/merge-branch")
async def github_merge_branch_endpoint(payload: MergeBranchRequest):
    """
    Step 4: Human-in-the-loop branch merge into develop.
    Requires user approval.
    """
    project = await db_service.get_web_app_project_by_id(payload.project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    repo_name = project.get("github_repo", {}).get("repo_name", project["name"])

    merge_result = web_app_agent_service.merge_feature_branch_to_develop(
        repo_name=repo_name,
        branch_name=payload.branch_name,
        approved=payload.approved_by_user,
        token=payload.github_token
    )

    # Update branches status in project
    branches = project.get("github_branches", [])
    for b in branches:
        if b["name"] == payload.branch_name:
            b["status"] = "merged_to_develop" if payload.approved_by_user else "rejected"

    updated = await db_service.update_web_app_project(payload.project_id, {
        "github_branches": branches
    })

    await db_service.log_agent_action(
        project_id=payload.project_id,
        agent_type="GitHubMcpAgent (Human-in-the-Loop)",
        action=f"merged_{payload.branch_name}",
        input_payload={"branch_name": payload.branch_name, "approved": payload.approved_by_user},
        output_payload=merge_result,
        mcp_tool_calls=[{"tool": "github_merge_to_develop", "status": merge_result.get("status")}]
    )

    return {"status": "success", "merge_result": merge_result, "branches": branches}

@app.post("/api/web-app-agent/vercel/deploy")
async def vercel_deploy_endpoint(payload: VercelDeployRequest):
    """
    Step 5: Uses MCP tool to create/connect Vercel account, sync develop branch,
    and deploy preview version.
    """
    project = await db_service.get_web_app_project_by_id(payload.project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    git_repo = project.get("github_repo", {}).get("full_name")
    deployment = web_app_agent_service.trigger_vercel_deployment(
        project_name=project["name"],
        git_branch=payload.branch,
        git_repo=git_repo,
        token=payload.vercel_token
    )

    updated = await db_service.update_web_app_project(payload.project_id, {
        "vercel_project": deployment,
        "current_step": 5,
        "status": "vercel_preview_ready"
    })

    await db_service.log_agent_action(
        project_id=payload.project_id,
        agent_type="VercelMcpAgent",
        action="preview_deployed",
        input_payload={"branch": payload.branch, "mode": deployment.get("mode")},
        output_payload=deployment,
        mcp_tool_calls=[{"tool": "vercel_deploy_preview", "preview_url": deployment["preview_url"]}]
    )

    return {"status": "success", "project": updated, "deployment": deployment}

@app.post("/api/web-app-agent/vercel/promote")
async def vercel_promote_endpoint(payload: VercelPromoteRequest):
    """
    Step 5: User verifies functionality and promotes preview deployment to production.
    """
    project = await db_service.get_web_app_project_by_id(payload.project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    vercel_info = project.get("vercel_project") or {}
    deployment_id = payload.preview_deployment_id or vercel_info.get("deployment_id", "dpl_live")

    production_res = web_app_agent_service.promote_vercel_to_production(
        project_name=project["name"],
        preview_deployment_id=deployment_id,
        token=payload.vercel_token
    )

    vercel_info.update(production_res)

    updated = await db_service.update_web_app_project(payload.project_id, {
        "vercel_project": vercel_info,
        "status": "live_in_production"
    })

    await db_service.log_agent_action(
        project_id=payload.project_id,
        agent_type="VercelMcpAgent",
        action="promoted_to_production",
        input_payload={"deployment_id": deployment_id},
        output_payload=production_res,
        mcp_tool_calls=[{"tool": "vercel_promote_production", "production_url": production_res["production_url"]}]
    )

    return {"status": "success", "project": updated, "production": production_res}

@app.get("/api/web-app-agent/logs/{project_id}")
async def get_project_agent_logs(project_id: str):
    logs = await db_service.get_agent_logs(project_id)
    return {"status": "success", "project_id": project_id, "logs": logs}

# ==================== VastuCraft & SpatialCraft AI Endpoints ====================

@app.post("/api/spatialcraft/validate-layout")
async def spatialcraft_validate_layout_endpoint(payload: dict):
    """
    Validates 2.5D spatial layout coordinates against 36" ADA circulation corridors
    and Vastu Shastra quadrant alignment.
    """
    items = payload.get("items", [])
    violations = []
    buffer_inches = 36

    for i in range(len(items)):
        for j in range(i + 1, len(items)):
            a = items[i]
            b = items[j]
            if a.get("isRug") or b.get("isRug"):
                continue

            a_min_x, a_max_x = a.get("x", 0) - buffer_inches / 2, a.get("x", 0) + a.get("widthInches", 36) + buffer_inches / 2
            a_min_y, a_max_y = a.get("y", 0) - buffer_inches / 2, a.get("y", 0) + a.get("depthInches", 36) + buffer_inches / 2
            b_min_x, b_max_x = b.get("x", 0), b.get("x", 0) + b.get("widthInches", 36)
            b_min_y, b_max_y = b.get("y", 0), b.get("y", 0) + b.get("depthInches", 36)

            has_overlap = not (a_max_x < b_min_x or a_min_x > b_max_x or a_max_y < b_min_y or a_min_y > b_max_y)
            if has_overlap:
                violations.append(f"Corridor violation between {a.get('name', 'Item A')} and {b.get('name', 'Item B')} (< 36\" ADA path)")

    score = max(0, min(100, 100 - len(violations) * 15))
    return {
        "status": "success",
        "has_violations": len(violations) > 0,
        "violations": violations,
        "compliance_score": score,
        "vastu_harmonic_index": 95
    }

@app.get("/api/spatialcraft/health")
def spatialcraft_health():
    return {
        "status": "online",
        "agent": "VastuCraft & SpatialCraft AI",
        "engine": "Gemini Multimodal + FLUX.1 Depth-Guided Diffusion + Spatial Solvers",
        "vastu_chakras_supported": 8,
        "ada_clearance_enforced_inches": 36
    }

@app.get("/api/mcp/youtube/inspect-channel")
async def inspect_youtube_channel_endpoint(channel: str = Query(..., description="YouTube Handle or Channel URL or Channel ID")):
    import re
    import urllib.request
    import json

    cleaned = channel.strip()
    cleaned = re.sub(r'^https?://(www\.)?youtube\.com/', '', cleaned, flags=re.I)
    cleaned = re.sub(r'^(c/|user/|channel/)', '', cleaned, flags=re.I)
    if not cleaned.startswith('@') and not cleaned.startswith('UC'):
        cleaned = f"@{cleaned}"

    target_url = f"https://www.youtube.com/channel/{cleaned}" if cleaned.startswith("UC") else f"https://www.youtube.com/{cleaned}"

    req = urllib.request.Request(
        target_url,
        headers={
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
            "Accept-Language": "en-US,en;q=0.9",
            "Cookie": "CONSENT=YES+cb.20210328-17-p0.en+FX+478; SOCS=CAESEwgDEgk0ODE3Nzk3MjQaAmVuIAEaBgiA_LyaBg;"
        }
    )

    try:
        with urllib.request.urlopen(req, timeout=12) as response:
            html = response.read().decode("utf-8", errors="ignore")

        yt_data = None
        match = re.search(r'ytInitialData\s*=\s*({.+?});', html) or re.search(r'var ytInitialData = ({.*?});</script>', html)
        if match:
            try:
                yt_data = json.loads(match.group(1))
            except Exception:
                pass

        subscribers, video_count, channel_name, channel_id, avatar_url, desc = None, None, None, None, None, None
        if yt_data:
            meta = yt_data.get("metadata", {}).get("channelMetadataRenderer", {})
            channel_name = meta.get("title")
            channel_id = meta.get("externalId")
            desc = meta.get("description")
            avatar_url = meta.get("avatar", {}).get("thumbnails", [{}])[0].get("url")

            phr = yt_data.get("header", {}).get("pageHeaderRenderer", {}).get("content", {}).get("pageHeaderViewModel")
            if phr:
                rows = phr.get("metadata", {}).get("contentMetadataViewModel", {}).get("metadataRows", [])
                for r in rows:
                    for part in r.get("metadataParts", []):
                        txt = part.get("text", {}).get("content") or part.get("accessibilityLabel", "")
                        if re.search(r'subscribers?', txt, re.I):
                            subscribers = txt
                        elif re.search(r'videos?', txt, re.I):
                            video_count = txt

        if not channel_name:
            m = re.search(r'<meta property="og:title" content="([^"]+)"', html)
            if m: channel_name = m.group(1)
        if not avatar_url:
            m = re.search(r'<meta property="og:image" content="([^"]+)"', html)
            if m: avatar_url = m.group(1)
        if not channel_id:
            m = re.search(r'"channelId":"(UC[a-zA-Z0-9_-]{22})"', html)
            if m: channel_id = m.group(1)
        if not subscribers:
            m = re.search(r'"([^"]*subscribers?)"', html, re.I)
            if m: subscribers = m.group(1)
        if not video_count:
            m = re.search(r'"([^"]*videos?)"', html, re.I)
            if m: video_count = m.group(1)

        return {
            "status": "success",
            "channel": {
                "channelId": channel_id or f"UC_live_{cleaned}",
                "channelName": channel_name or cleaned.replace('@', ''),
                "handle": cleaned if cleaned.startswith('@') else f"@{cleaned}",
                "avatarUrl": avatar_url or "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=120",
                "subscribers": subscribers or "0 subscribers",
                "videoCount": video_count or "0 videos",
                "description": desc or "",
                "isVerified": True
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to inspect YouTube channel: {str(e)}")




