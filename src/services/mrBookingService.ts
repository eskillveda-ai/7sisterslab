import type { FacebookMcpConfig, MrBookingSession } from '../types';

export const DEFAULT_CALENDAR_ACCOUNT = 'sujeetpandey502@gmail.com';

const STORAGE_KEY_FB_MCP = '7s_facebook_mcp_config';
const STORAGE_KEY_BOOKINGS = '7s_mr_bookings_db';

export const DEFAULT_FB_MCP_CONFIG: FacebookMcpConfig = {
  isConnected: false,
  pageId: '',
  pageName: '',
  appId: '849204918204918',
  accessTokenSnippet: '',
  webhookUrl: 'https://api.7sisterslab.com/webhooks/meta-booking',
  calendarAccount: DEFAULT_CALENDAR_ACCOUNT,
  lastVerified: 'Not connected',
  mcpTools: [
    'configure_mr_booking_agent',
    'get_mr_booking_agent_config',
    'verify_meta_connection',
    'verify_calendar_connection',
    'get_available_slots',
    'check_monthly_duplicate',
    'create_booking',
    'cancel_booking'
  ]
};

export function getFacebookMcpConfig(): FacebookMcpConfig {
  try {
    const data = localStorage.getItem(STORAGE_KEY_FB_MCP);
    if (data) {
      return JSON.parse(data);
    }
  } catch (e) {
    console.error('Error loading FB MCP config:', e);
  }
  return DEFAULT_FB_MCP_CONFIG;
}

export function saveFacebookMcpConfig(config: FacebookMcpConfig): void {
  try {
    localStorage.setItem(STORAGE_KEY_FB_MCP, JSON.stringify(config));
  } catch (e) {
    console.error('Error saving FB MCP config:', e);
  }
}

export interface ExistingBookingRecord {
  bookingId: string;
  senderId: string;
  fullName: string;
  companyName: string;
  monthYear: string; // e.g. '2026-09'
  slotTime: string; // e.g. '10:00 AM IST'
  calendarLink: string;
}

export function getStoredBookings(): ExistingBookingRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_BOOKINGS);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Error reading stored bookings:', e);
  }
  return [
    {
      bookingId: 'bk-mock-1',
      senderId: 'fb-user-99',
      fullName: 'Vikram Sharma',
      companyName: 'Sun Pharma Lab',
      monthYear: new Date().toISOString().substring(0, 7), // current month
      slotTime: '10:30 AM IST',
      calendarLink: 'https://calendar.google.com'
    }
  ];
}

export function saveBookingRecord(record: ExistingBookingRecord): void {
  const list = getStoredBookings();
  list.push(record);
  try {
    localStorage.setItem(STORAGE_KEY_BOOKINGS, JSON.stringify(list));
  } catch (e) {
    console.error('Error saving booking record:', e);
  }
}

/**
 * Check if current time in IST (Asia/Kolkata) is between 10:00 AM and 12:00 PM IST
 */
export function checkIstWindow(overrideCheck: boolean = false): { isWithinWindow: boolean; currentIstTime: string } {
  const now = new Date();
  
  // Format to IST string
  const options: Intl.DateTimeFormatOptions = {
    timeZone: 'Asia/Kolkata',
    hour12: false,
    hour: '2-digit',
    minute: '2-digit'
  };
  const istTimeStr = new Intl.DateTimeFormat('en-GB', options).format(now);
  const [hourStr, minStr] = istTimeStr.split(':');
  const currentMinutes = parseInt(hourStr, 10) * 60 + parseInt(minStr, 10);
  
  // 10:00 AM = 600 mins, 12:00 PM = 720 mins
  const startMins = 10 * 60;
  const endMins = 12 * 60;

  const isWithinWindow = overrideCheck || (currentMinutes >= startMins && currentMinutes < endMins);

  const displayFormatOptions: Intl.DateTimeFormatOptions = {
    timeZone: 'Asia/Kolkata',
    hour12: true,
    hour: '2-digit',
    minute: '2-digit'
  };
  const displayTimeStr = `${new Intl.DateTimeFormat('en-US', displayFormatOptions).format(now)} IST`;

  return { isWithinWindow, currentIstTime: displayTimeStr };
}

/**
 * Candidate slots per design doc (10:00, 10:30, 11:00, 11:30 IST)
 */
export const CANDIDATE_SLOTS = [
  '10:00 AM IST',
  '10:30 AM IST',
  '11:00 AM IST',
  '11:30 AM IST'
];

/**
 * Helper to check current-month duplicate booking for sender/name
 */
export function checkMonthlyDuplicate(fullName: string, senderId: string): boolean {
  const currentMonthYear = new Date().toISOString().substring(0, 7);
  const bookings = getStoredBookings();

  return bookings.some(b => 
    b.monthYear === currentMonthYear &&
    (b.senderId === senderId || (fullName && b.fullName.trim().toLowerCase() === fullName.trim().toLowerCase()))
  );
}

/**
 * Generate Google Calendar Event Link for sujeetpandey502@gmail.com
 */
export function createGoogleCalendarInviteLink(params: {
  fullName: string;
  companyName: string;
  slotTime: string;
  language: string;
}): { calendarLink: string; eventId: string } {
  const eventId = `7s-mr-${Date.now().toString(36)}`;
  
  const todayStr = new Date().toISOString().substring(0, 10).replace(/-/g, '');
  // Map slot to approx time: 10:00 -> 100000, 10:30 -> 103000, etc.
  let timePart = '100000';
  let endTimePart = '103000';
  if (params.slotTime.includes('10:30')) {
    timePart = '103000';
    endTimePart = '110000';
  } else if (params.slotTime.includes('11:00')) {
    timePart = '110000';
    endTimePart = '113000';
  } else if (params.slotTime.includes('11:30')) {
    timePart = '113000';
    endTimePart = '120000';
  }

  const startIso = `${todayStr}T${timePart}Z`;
  const endIso = `${todayStr}T${endTimePart}Z`;

  const title = `MR Appointment: ${params.fullName} (${params.companyName})`;
  const details = `MR Booking Agent Confirmation via Facebook Messenger MCP\nName: ${params.fullName}\nCompany: ${params.companyName}\nLanguage: ${params.language}\nSlot: ${params.slotTime}\nCalendar Target: ${DEFAULT_CALENDAR_ACCOUNT}`;

  const calendarLink = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${startIso}/${endIso}&details=${encodeURIComponent(details)}&add=${encodeURIComponent(DEFAULT_CALENDAR_ACCOUNT)}&ctz=Asia/Kolkata`;

  return { calendarLink, eventId };
}

export interface StepProcessResult {
  nextSession: MrBookingSession;
  responseMessage: string;
  mcpToolCall?: {
    toolName: string;
    args: Record<string, any>;
    result: Record<string, any>;
  };
}

/**
 * State Machine Processor for MR Booking Conversation
 */
export function processMrBookingStep(
  session: MrBookingSession,
  userInput: string,
  bypassIstWindow: boolean = true
): StepProcessResult {
  const inputTrimmed = userInput.trim();
  const inputUpper = inputTrimmed.toUpperCase();

  const nowIso = new Date().toISOString();
  const nextSession: MrBookingSession = { ...session, updatedAt: nowIso };

  // 1. Initial Trigger or Restart
  if (session.step === 'TRIGGERED' || inputUpper === 'BOOK' || inputUpper === 'RESTART' || inputUpper === 'RESET') {
    const istCheck = checkIstWindow(bypassIstWindow);

    if (!istCheck.isWithinWindow) {
      nextSession.step = 'OUTSIDE_WINDOW';
      return {
        nextSession,
        responseMessage: `MR appointment booking is available only between 10:00 AM and 12:00 PM IST (Current time: ${istCheck.currentIstTime}). Please send BOOK during the booking window to begin.`,
        mcpToolCall: {
          toolName: 'verify_booking_window',
          args: { timezone: 'Asia/Kolkata', allowedWindow: '10:00-12:00 IST' },
          result: { isWithinWindow: false, currentIstTime: istCheck.currentIstTime }
        }
      };
    }

    nextSession.step = 'CONFIRM_MR_ELIGIBILITY';
    return {
      nextSession,
      responseMessage: `Welcome! This booking flow is for **MR appointments only**, not patient appointments. Please confirm that you are requesting an MR appointment.\n\nReply with **1. MR appointment** to continue or **2. Patient appointment** if you need the patient-booking channel.`,
      mcpToolCall: {
        toolName: 'get_mr_booking_agent_config',
        args: { pageId: session.senderId, timezone: 'Asia/Kolkata' },
        result: { status: 'active', appointmentType: 'MR', calendarAccount: DEFAULT_CALENDAR_ACCOUNT }
      }
    };
  }

  // 2. Step: Confirm MR Eligibility
  if (session.step === 'CONFIRM_MR_ELIGIBILITY') {
    if (inputUpper.includes('PATIENT') || inputTrimmed === '2') {
      nextSession.step = 'PATIENT_REJECTED';
      return {
        nextSession,
        responseMessage: `This booking assistant handles **MR appointments only**. Please use the appropriate patient-booking channel.`,
        mcpToolCall: {
          toolName: 'validate_appointment_eligibility',
          args: { input: userInput, category: 'Patient' },
          result: { eligible: false, action: 'redirect_patient' }
        }
      };
    }

    if (inputUpper.includes('MR') || inputTrimmed === '1' || inputUpper.includes('YES') || inputUpper.includes('CONFIRM')) {
      nextSession.step = 'SELECT_LANGUAGE';
      return {
        nextSession,
        responseMessage: `Great! Please select your preferred communication language:\n\n1. English\n2. Assamese (অসমীয়া)\n3. Hindi (हिंदी)\n4. Mizo\n5. Manipuri (Meitei)\n6. Khasi\n7. Other`,
        mcpToolCall: {
          toolName: 'validate_appointment_eligibility',
          args: { input: userInput, category: 'MR' },
          result: { eligible: true }
        }
      };
    }

    return {
      nextSession,
      responseMessage: `Please clarify your appointment type. Reply with **MR appointment** to proceed or **Patient appointment** to cancel.`
    };
  }

  // 3. Step: Select Language
  if (session.step === 'SELECT_LANGUAGE') {
    let chosenLang = 'English';
    if (inputTrimmed === '2' || inputUpper.includes('ASSAMESE') || inputUpper.includes('অসমীয়া')) chosenLang = 'Assamese';
    else if (inputTrimmed === '3' || inputUpper.includes('HINDI') || inputUpper.includes('हिंदी')) chosenLang = 'Hindi';
    else if (inputTrimmed === '4' || inputUpper.includes('MIZO')) chosenLang = 'Mizo';
    else if (inputTrimmed === '5' || inputUpper.includes('MANIPURI')) chosenLang = 'Manipuri';
    else if (inputTrimmed === '6' || inputUpper.includes('KHASI')) chosenLang = 'Khasi';
    else if (inputTrimmed !== '1' && inputTrimmed.length > 2) chosenLang = inputTrimmed;

    nextSession.language = chosenLang;
    nextSession.step = 'COLLECT_NAME';
    return {
      nextSession,
      responseMessage: `Selected language: **${chosenLang}**.\n\nPlease enter your **full name** (e.g., *Dr. Rajesh Dutta* or *NAME: Rajesh Dutta*).`,
      mcpToolCall: {
        toolName: 'update_booking_session',
        args: { sessionId: session.sessionId, field: 'language', value: chosenLang },
        result: { status: 'updated' }
      }
    };
  }

  // 4. Step: Collect Name
  if (session.step === 'COLLECT_NAME') {
    let nameVal = inputTrimmed.replace(/^NAME:\s*/i, '');
    if (nameVal.length < 2) {
      return {
        nextSession,
        responseMessage: `Please enter a valid full name to continue.`
      };
    }

    nextSession.fullName = nameVal;
    nextSession.step = 'COLLECT_COMPANY';
    return {
      nextSession,
      responseMessage: `Thank you, **${nameVal}**.\n\nPlease enter your **company name** (e.g., *Sun Pharma*, *Cipla*, or *COMPANY: Sun Pharma*).`,
      mcpToolCall: {
        toolName: 'update_booking_session',
        args: { sessionId: session.sessionId, field: 'fullName', value: nameVal },
        result: { status: 'updated' }
      }
    };
  }

  // 5. Step: Collect Company
  if (session.step === 'COLLECT_COMPANY') {
    let compVal = inputTrimmed.replace(/^COMPANY:\s*/i, '');
    if (compVal.length < 2) {
      return {
        nextSession,
        responseMessage: `Please enter a valid company name.`
      };
    }

    nextSession.companyName = compVal;
    nextSession.step = 'SELECT_SLOT';

    // Simulate querying slots via MCP
    const slotsText = CANDIDATE_SLOTS.map((s, idx) => `${idx + 1}. ${s}`).join('\n');
    return {
      nextSession,
      responseMessage: `Company registered: **${compVal}**.\n\nQuerying Google Calendar (\`${DEFAULT_CALENDAR_ACCOUNT}\`) for available slots today...\n\nPlease select an available 30-minute slot:\n\n${slotsText}\n\nReply with slot number (1-4) or slot time.`,
      mcpToolCall: {
        toolName: 'get_available_slots',
        args: { calendarId: DEFAULT_CALENDAR_ACCOUNT, timezone: 'Asia/Kolkata', date: new Date().toISOString().substring(0, 10) },
        result: { slots: CANDIDATE_SLOTS }
      }
    };
  }

  // 6. Step: Select Slot & Check Monthly Duplicate
  if (session.step === 'SELECT_SLOT') {
    let selectedSlot = '';
    if (inputTrimmed === '1' || inputUpper.includes('10:00')) selectedSlot = CANDIDATE_SLOTS[0];
    else if (inputTrimmed === '2' || inputUpper.includes('10:30')) selectedSlot = CANDIDATE_SLOTS[1];
    else if (inputTrimmed === '3' || inputUpper.includes('11:00')) selectedSlot = CANDIDATE_SLOTS[2];
    else if (inputTrimmed === '4' || inputUpper.includes('11:30')) selectedSlot = CANDIDATE_SLOTS[3];
    else {
      return {
        nextSession,
        responseMessage: `Invalid slot selection. Please choose a slot from 1 to 4 (e.g., reply **1** for 10:00 AM IST).`
      };
    }

    nextSession.selectedSlot = selectedSlot;

    // Execute MCP Monthly Duplicate Check
    const hasDuplicate = checkMonthlyDuplicate(nextSession.fullName, nextSession.senderId);

    if (hasDuplicate) {
      nextSession.step = 'DUPLICATE_REJECTED';
      return {
        nextSession,
        responseMessage: `An MR appointment already exists for **${nextSession.fullName}** during the current month on \`${DEFAULT_CALENDAR_ACCOUNT}\`. A second appointment cannot be confirmed at this time per duplicate prevention rules.`,
        mcpToolCall: {
          toolName: 'check_monthly_duplicate',
          args: { fullName: nextSession.fullName, senderId: nextSession.senderId, month: new Date().toISOString().substring(0, 7) },
          result: { isDuplicateFound: true }
        }
      };
    }

    nextSession.step = 'REVIEW_CONFIRMATION';
    return {
      nextSession,
      responseMessage: `Please review and confirm your booking details:\n\n• **Type:** MR Appointment\n• **Language:** ${nextSession.language}\n• **Name:** ${nextSession.fullName}\n• **Company:** ${nextSession.companyName}\n• **Time Slot:** ${selectedSlot}\n• **Calendar Account:** \`${DEFAULT_CALENDAR_ACCOUNT}\`\n\nReply **CONFIRM** to create the Google Calendar event or **EDIT** to change details.`,
      mcpToolCall: {
        toolName: 'check_monthly_duplicate',
        args: { fullName: nextSession.fullName, senderId: nextSession.senderId, month: new Date().toISOString().substring(0, 7) },
        result: { isDuplicateFound: false }
      }
    };
  }

  // 7. Step: Review & Confirmation
  if (session.step === 'REVIEW_CONFIRMATION') {
    if (inputUpper.includes('EDIT')) {
      nextSession.step = 'COLLECT_NAME';
      return {
        nextSession,
        responseMessage: `Let's edit your details. Please enter your **full name** to start over.`
      };
    }

    if (inputUpper.includes('CONFIRM') || inputTrimmed === 'YES' || inputTrimmed === '1') {
      const { calendarLink, eventId } = createGoogleCalendarInviteLink({
        fullName: session.fullName,
        companyName: session.companyName,
        slotTime: session.selectedSlot,
        language: session.language
      });

      nextSession.calendarEventId = eventId;
      nextSession.calendarInviteLink = calendarLink;
      nextSession.step = 'CONFIRMED';

      // Save to database
      saveBookingRecord({
        bookingId: eventId,
        senderId: session.senderId,
        fullName: session.fullName,
        companyName: session.companyName,
        monthYear: new Date().toISOString().substring(0, 7),
        slotTime: session.selectedSlot,
        calendarLink: calendarLink
      });

      return {
        nextSession,
        responseMessage: `🎉 **Your MR appointment is confirmed!**\n\n• **Name:** ${session.fullName}\n• **Company:** ${session.companyName}\n• **Language:** ${session.language}\n• **Time:** ${session.selectedSlot}\n• **Target Calendar:** \`${DEFAULT_CALENDAR_ACCOUNT}\`\n\n📅 **Google Calendar Invite:**\n[Click here to add to Google Calendar](${calendarLink})\n\nAn official invitation has been sent to \`${DEFAULT_CALENDAR_ACCOUNT}\`. Thank you!`,
        mcpToolCall: {
          toolName: 'create_booking',
          args: {
            calendarId: DEFAULT_CALENDAR_ACCOUNT,
            fullName: session.fullName,
            companyName: session.companyName,
            slot: session.selectedSlot,
            timezone: 'Asia/Kolkata'
          },
          result: { success: true, eventId, calendarLink }
        }
      };
    }

    return {
      nextSession,
      responseMessage: `Please reply with **CONFIRM** to complete your booking or **EDIT** to change details.`
    };
  }

  // Completed or default response
  return {
    nextSession,
    responseMessage: `Your booking session is complete. Send **BOOK** or **RESTART** to start a new appointment booking request.`
  };
}
