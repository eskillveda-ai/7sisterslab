import type { FacebookMcpConfig, MrBookingSession } from '../types';

const PYTHON_BACKEND_URL = 'http://localhost:8000';

export interface PythonAgentStepResult {
  isSuccess: boolean;
  nextSession: MrBookingSession;
  responseMessage: string;
  mcpToolCall?: {
    toolName: string;
    timestamp: string;
    args: Record<string, any>;
    result: Record<string, any>;
  };
  calendarInviteLink?: string;
  error?: string;
}

/**
 * Check if local Python FastAPI backend server is online
 */
export async function checkPythonBackendHealth(): Promise<{ isOnline: boolean; details?: any }> {
  try {
    const res = await fetch(`${PYTHON_BACKEND_URL}/api/health`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    });
    if (res.ok) {
      const data = await res.json();
      return { isOnline: true, details: data };
    }
  } catch (err) {
    // Python backend not running or offline
  }
  return { isOnline: false };
}

/**
 * Send agent step request to Python backend endpoint POST /api/agent/step
 */
export async function sendAgentStepToPythonBackend(
  sessionId: string,
  userInput: string,
  bypassIstWindow: boolean = true,
  currentSessionState?: MrBookingSession
): Promise<PythonAgentStepResult> {
  try {
    const payload = {
      session_id: sessionId,
      sender_id: currentSessionState?.senderId || 'fb-user-7sisters',
      user_input: userInput,
      bypass_ist_window: bypassIstWindow,
      session_state: currentSessionState ? {
        session_id: currentSessionState.sessionId,
        sender_id: currentSessionState.senderId,
        channel: currentSessionState.channel,
        step: currentSessionState.step,
        appointment_type: currentSessionState.appointmentType || 'MR',
        language: currentSessionState.language,
        full_name: currentSessionState.fullName,
        company_name: currentSessionState.companyName,
        age: currentSessionState.age || '',
        gender: currentSessionState.gender || '',
        phone: currentSessionState.phone || '',
        email: currentSessionState.email || '',
        doctor_name: currentSessionState.doctorName || 'Dr. Dinesh Agarwal',
        selected_slot: currentSessionState.selectedSlot,
        selected_date: currentSessionState.selectedDate,
        calendar_event_id: currentSessionState.calendarEventId,
        calendar_invite_link: currentSessionState.calendarInviteLink,
        created_at: currentSessionState.createdAt,
        updated_at: currentSessionState.updatedAt
      } : null
    };

    const res = await fetch(`${PYTHON_BACKEND_URL}/api/agent/step`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      throw new Error(`Python API returned error code ${res.status}`);
    }

    const data = await res.json();
    const rawNext = data.next_session;

    const mappedSession: MrBookingSession = {
      sessionId: rawNext.session_id,
      senderId: rawNext.sender_id,
      channel: rawNext.channel || 'messenger',
      step: rawNext.step,
      appointmentType: rawNext.appointment_type,
      language: rawNext.language,
      fullName: rawNext.full_name,
      companyName: rawNext.company_name,
      age: rawNext.age,
      gender: rawNext.gender,
      phone: rawNext.phone,
      email: rawNext.email,
      doctorName: rawNext.doctor_name,
      selectedSlot: rawNext.selected_slot,
      selectedDate: rawNext.selected_date,
      calendarEventId: rawNext.calendar_event_id,
      calendarInviteLink: rawNext.calendar_invite_link,
      createdAt: rawNext.created_at,
      updatedAt: rawNext.updated_at
    };

    let mappedToolLog;
    if (data.mcp_tool_call) {
      mappedToolLog = {
        toolName: data.mcp_tool_call.tool_name,
        timestamp: data.mcp_tool_call.timestamp,
        args: data.mcp_tool_call.args,
        result: data.mcp_tool_call.result
      };
    }

    return {
      isSuccess: true,
      nextSession: mappedSession,
      responseMessage: data.response_message,
      mcpToolCall: mappedToolLog,
      calendarInviteLink: data.calendar_invite_link
    };
  } catch (err: any) {
    console.warn('Python backend API call failed, falling back to local TypeScript execution:', err.message);
    return {
      isSuccess: false,
      nextSession: currentSessionState!,
      responseMessage: '',
      error: err.message
    };
  }
}

/**
 * Configure MCP tools in Python backend endpoint POST /api/mcp/configure
 */
export async function configureMcpInPythonBackend(config: FacebookMcpConfig): Promise<boolean> {
  try {
    const payload = {
      is_connected: config.isConnected,
      page_id: config.pageId,
      page_name: config.pageName,
      app_id: config.appId,
      access_token_snippet: config.accessTokenSnippet,
      webhook_url: config.webhookUrl,
      calendar_account: config.calendarAccount
    };

    const res = await fetch(`${PYTHON_BACKEND_URL}/api/mcp/configure`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    return res.ok;
  } catch (err) {
    return false;
  }
}

export interface PythonChatRequest {
  prompt: string;
  task_type?: string;
  language?: string;
  file_name?: string;
  file_size_bytes?: number;
  file_type?: string;
  file_content?: string;
  max_tokens?: number;
}

export interface PythonChatResponse {
  status: string;
  task_type: string;
  language: string;
  model_used: string;
  provider: string;
  reply_text: string;
  tokens_used: number;
  creation_data?: any;
  file_info?: any;
}

/**
 * Send chat message to Python FastAPI backend endpoint POST /chat
 */
export async function sendChatMessageToPythonBackend(
  request: PythonChatRequest
): Promise<PythonChatResponse | null> {
  try {
    const res = await fetch(`${PYTHON_BACKEND_URL}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request)
    });
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.warn('Could not connect to Python backend /chat endpoint:', err);
  }
  return null;
}

/**
 * Persist social login user data directly to Vercel Postgres via Python backend
 */
export async function syncSocialLoginWithBackend(userData: {
  provider: string;
  email: string;
  fullName: string;
  avatarUrl?: string;
  userId?: string;
  preferredLanguage?: string;
  token?: string;
}): Promise<any> {
  try {
    const res = await fetch(`${PYTHON_BACKEND_URL}/api/auth/social-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        provider: userData.provider,
        email: userData.email,
        full_name: userData.fullName,
        avatar_url: userData.avatarUrl,
        user_id: userData.userId,
        preferred_language: userData.preferredLanguage || 'as',
        token: userData.token
      })
    });
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.warn('Failed to sync social user with Python Vercel DB backend:', err);
  }
  return null;
}

/**
 * Save ONLY the last chat turn (prompt + reply) in Vercel Postgres via Python backend
 */
export async function saveLastChatTurnToBackend(payload: {
  userId: string;
  userPrompt: string;
  replyText: string;
  taskType?: string;
  language?: string;
  modelUsed?: string;
  creationData?: any;
}): Promise<any> {
  try {
    const res = await fetch(`${PYTHON_BACKEND_URL}/api/chat/save-last`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: payload.userId,
        user_prompt: payload.userPrompt,
        reply_text: payload.replyText,
        task_type: payload.taskType || 'general',
        language: payload.language || 'as',
        model_used: payload.modelUsed || 'gemini-3.6-flash',
        creation_data: payload.creationData
      })
    });
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.warn('Could not persist last chat turn to Vercel DB backend:', err);
  }
  return null;
}

/**
 * Retrieve ONLY the last chat history from Vercel Postgres for the authenticated user
 */
export async function getLastChatTurnFromBackend(userId: string): Promise<any> {
  try {
    const res = await fetch(`${PYTHON_BACKEND_URL}/api/chat/last/${encodeURIComponent(userId)}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    });
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.warn('Could not retrieve last chat turn from Vercel DB backend:', err);
  }
  return null;
}


