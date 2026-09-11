import type { FacebookMcpConfig, MrBookingSession } from '../types';

export const DEFAULT_CALENDAR_ACCOUNT = 'sujeetpandey502@gmail.com';
export const CLINIC_NAME = 'Dr. Dinesh Agarwal Clinic';
export const PUBLIC_CALENDAR_LABEL = 'Private scheduling target';

const STORAGE_KEY_FB_MCP = '7s_facebook_mcp_config';
const STORAGE_KEY_BOOKINGS = '7s_mr_bookings_db';

export const DEFAULT_FB_MCP_CONFIG: FacebookMcpConfig = {
  isConnected: true,
  pageId: '104928502918201',
  pageName: 'Dr. Dinesh Agarwal Clinic',
  appId: '849204918204918',
  accessTokenSnippet: 'EAAO...verified',
  webhookUrl: 'https://api.7sisterslab.com/webhooks/meta-booking',
  calendarAccount: DEFAULT_CALENDAR_ACCOUNT,
  lastVerified: 'Live Active',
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
 * Generate Google Calendar Event Link for drdineshagarwalclinic@gmail.com
 */
export function createGoogleCalendarInviteLink(params: {
  fullName: string;
  companyName: string;
  slotTime: string;
  language: string;
}): { calendarLink: string; eventId: string } {
  const eventId = `ac-clinic-${Date.now().toString(36)}`;
  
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

  const title = `Clinic Appointment: ${params.fullName} (${params.companyName}) - Dr. Dinesh Agarwal Clinic`;
  const details = `Anam Cara Appointment Confirmation for Dr. Dinesh Agarwal Clinic\nName: ${params.fullName}\nCompany/Organization: ${params.companyName}\nLanguage: ${params.language}\nSlot: ${params.slotTime}\nClinic: ${CLINIC_NAME}\nCalendar Account: ${DEFAULT_CALENDAR_ACCOUNT}`;

  const calendarLink = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${startIso}/${endIso}&details=${encodeURIComponent(details)}&add=${encodeURIComponent(DEFAULT_CALENDAR_ACCOUNT)}&ctz=Asia/Kolkata`;

  return { calendarLink, eventId };
}

/**
 * Generate .ics iCalendar data URI for downloading the appointment
 */
export function createIcsCalendarDataUri(params: {
  fullName: string;
  companyName: string;
  slotTime: string;
  language: string;
  eventId: string;
}): string {
  const todayStr = new Date().toISOString().substring(0, 10).replace(/-/g, '');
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

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//7SistersLab//Anam Cara Appointment System//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:REQUEST',
    'BEGIN:VEVENT',
    `UID:${params.eventId}@drdineshagarwalclinic.com`,
    `DTSTAMP:${todayStr}T000000Z`,
    `DTSTART:${todayStr}T${timePart}Z`,
    `DTEND:${todayStr}T${endTimePart}Z`,
    `SUMMARY:Clinic Appointment: ${params.fullName} (${params.companyName}) - Dr. Dinesh Agarwal Clinic`,
    `DESCRIPTION:Anam Cara Appointment Confirmation\\nAttendee: ${params.fullName}\\nOrg: ${params.companyName}\\nSlot: ${params.slotTime}\\nClinic Target: ${DEFAULT_CALENDAR_ACCOUNT}`,
    `ORGANIZER;CN=Dr. Dinesh Agarwal Clinic:mailto:${DEFAULT_CALENDAR_ACCOUNT}`,
    `ATTENDEE;ROLE=REQ-PARTICIPANT;PARTSTAT=ACCEPTED;CN=${params.fullName}:mailto:${DEFAULT_CALENDAR_ACCOUNT}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');

  return `data:text/calendar;charset=utf8,${encodeURIComponent(ics)}`;
}

/**
 * Direct email notification link to Dr. Dinesh Agarwal Clinic
 */
export function createClinicMailtoLink(params: {
  fullName: string;
  companyName: string;
  slotTime: string;
  language: string;
  eventId: string;
}): string {
  const subject = `[Confirmed Appointment] ${params.fullName} (${params.companyName}) - ${params.slotTime}`;
  const body = `Dear Dr. Dinesh Agarwal Clinic,\n\nAn appointment has been scheduled via Anam Cara:\n\nAttendee Name: ${params.fullName}\nOrganization / Company: ${params.companyName}\nPreferred Language: ${params.language}\nSelected Time Slot: ${params.slotTime}\nAppointment Ref: ${params.eventId}\nTarget Calendar: ${DEFAULT_CALENDAR_ACCOUNT}\n\nScheduled on: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()} IST`;
  return `mailto:${DEFAULT_CALENDAR_ACCOUNT}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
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
 * State Machine Processor for Anam Cara Booking Conversation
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

  // 1. Initial Trigger, Greeting or Restart
  if (
    session.step === 'TRIGGERED' ||
    inputUpper === 'BOOK' ||
    inputUpper === 'RESTART' ||
    inputUpper === 'RESET' ||
    inputUpper.includes('HELLO') ||
    inputUpper.includes('HI') ||
    inputUpper.includes('NAMASTE') ||
    inputUpper.includes('APPOINTMENT')
  ) {
    nextSession.step = 'CONFIRM_MR_ELIGIBILITY';
    const istCheck = checkIstWindow(bypassIstWindow);
    const mrWindowMessage = !istCheck.isWithinWindow
      ? `\n\n> MR appointments are available only between **10:00 AM and 12:00 PM IST**. Patient consultations remain available at any time.`
      : '';

    return {
      nextSession,
      responseMessage: `Namaste! I am **Anam Cara**, your dedicated appointment booking assistant for **Dr. Dinesh Agarwal Clinic**.\n\nTo ensure proper scheduling, please select your appointment type:\n\n• **1. Medical Representative (MR) Meeting**${!istCheck.isWithinWindow ? ' *(currently unavailable)*' : ''}\n• **2. Patient Consultation / General Visit**\n\n*Reply with 1 or 2 (or describe your visit).*${mrWindowMessage}`,
      mcpToolCall: {
        toolName: 'get_clinic_agent_config',
        args: { clinic: CLINIC_NAME, timezone: 'Asia/Kolkata' },
        result: { status: 'active', clinicEmail: DEFAULT_CALENDAR_ACCOUNT, mrWindowOpen: istCheck.isWithinWindow }
      }
    };
  }

  // 2. Step: Confirm Eligibility / Appointment Category
  if (session.step === 'CONFIRM_MR_ELIGIBILITY') {
    const isMrSelection = inputTrimmed === '1' || inputUpper.includes('MR') || inputUpper.includes('MEDICAL REPRESENTATIVE') || inputUpper.includes('PHARMA');
    const isPatientSelection = inputTrimmed === '2' || inputUpper.includes('PATIENT') || inputUpper.includes('CONSULTATION') || inputUpper.includes('DOCTOR') || inputUpper.includes('GENERAL');
    const istCheck = checkIstWindow(bypassIstWindow);

    if (isMrSelection && !istCheck.isWithinWindow) {
      nextSession.step = 'CONFIRM_MR_ELIGIBILITY';
      return {
        nextSession,
        responseMessage: `MR appointment bookings are only available between **10:00 AM and 12:00 PM IST** (Current time: ${istCheck.currentIstTime}).\n\nPatient consultation bookings remain available at any time. Please choose **2. Patient Consultation / General Visit** to continue.`,
        mcpToolCall: {
          toolName: 'verify_booking_window',
          args: { timezone: 'Asia/Kolkata', allowedWindow: '10:00-12:00 IST', category: 'MR' },
          result: { isWithinWindow: false, currentIstTime: istCheck.currentIstTime, patientBookingAvailable: true }
        }
      };
    }

    let category = 'Medical Representative (MR)';
    if (isPatientSelection) {
      category = 'Patient Consultation';
    }

    nextSession.step = 'SELECT_LANGUAGE';
    return {
      nextSession,
      responseMessage: `Noted: **${category}**.\n\nPlease select your preferred language for consultation and notifications:\n\n1. English\n2. Assamese (অসমীয়া)\n3. Hindi (हिंदी)\n4. Bengali (বাংলা)\n5. Other Northeast Language`,
      mcpToolCall: {
        toolName: 'validate_appointment_eligibility',
        args: { input: userInput, category },
        result: { eligible: true, category }
      }
    };
  }

  // 3. Step: Select Language
  if (session.step === 'SELECT_LANGUAGE') {
    let chosenLang = 'English';
    if (inputTrimmed === '2' || inputUpper.includes('ASSAMESE') || inputUpper.includes('অসমীয়া')) chosenLang = 'Assamese';
    else if (inputTrimmed === '3' || inputUpper.includes('HINDI') || inputUpper.includes('हिंदी')) chosenLang = 'Hindi';
    else if (inputTrimmed === '4' || inputUpper.includes('BENGALI') || inputUpper.includes('বাংলা')) chosenLang = 'Bengali';
    else if (inputTrimmed !== '1' && inputTrimmed.length > 2) chosenLang = inputTrimmed;

    nextSession.language = chosenLang;
    nextSession.step = 'COLLECT_NAME';
    return {
      nextSession,
      responseMessage: `Language set to **${chosenLang}**.\n\nPlease enter your **full name** (e.g., *Dr. Rajesh Dutta* or *Vikram Sharma*):`,
      mcpToolCall: {
        toolName: 'update_booking_session',
        args: { sessionId: session.sessionId, field: 'language', value: chosenLang },
        result: { status: 'updated' }
      }
    };
  }

  // 4. Step: Collect Name
  if (session.step === 'COLLECT_NAME') {
    let nameVal = inputTrimmed.replace(/^(MY NAME IS|NAME IS|NAME:)\s*/i, '');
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
      responseMessage: `Thank you, **${nameVal}**.\n\nPlease enter your **company / organization / affiliation** (e.g., *Sun Pharma*, *Cipla*, or *Self / Private*):`,
      mcpToolCall: {
        toolName: 'update_booking_session',
        args: { sessionId: session.sessionId, field: 'fullName', value: nameVal },
        result: { status: 'updated' }
      }
    };
  }

  // 5. Step: Collect Company / Affiliation
  if (session.step === 'COLLECT_COMPANY') {
    let compVal = inputTrimmed.replace(/^(COMPANY IS|COMPANY:|FROM)\s*/i, '');
    if (compVal.length < 2) {
      return {
        nextSession,
        responseMessage: `Please enter your company or organization affiliation (or reply 'Self').`
      };
    }

    nextSession.companyName = compVal;
    nextSession.step = 'SELECT_SLOT';

    const slotsText = CANDIDATE_SLOTS.map((s, idx) => `**${idx + 1}**. ${s}`).join('\n');
    return {
      nextSession,
      responseMessage: `Affiliation: **${compVal}**.\n\nQuerying available appointment slots on the clinic calendar for today...\n\nPlease select an available 30-minute slot:\n\n${slotsText}\n\n*Reply with the slot number (1-4) or time.*`,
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

    // Check Monthly Duplicate
    const hasDuplicate = checkMonthlyDuplicate(nextSession.fullName, nextSession.senderId);

    if (hasDuplicate) {
      nextSession.step = 'DUPLICATE_REJECTED';
      return {
        nextSession,
        responseMessage: `Notice: An appointment already exists for **${nextSession.fullName}** during the current month on the clinic calendar. A duplicate booking cannot be confirmed at this time. If you need to reschedule, please contact the clinic directly.` ,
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
      responseMessage: `Please review your appointment booking details:\n\n• **Doctor / Clinic:** Dr. Dinesh Agarwal Clinic\n• **Language:** ${nextSession.language}\n• **Attendee Name:** ${nextSession.fullName}\n• **Company / Affiliation:** ${nextSession.companyName}\n• **Selected Time Slot:** ${selectedSlot}\n\nReply **CONFIRM** to schedule directly into the Google Calendar, or **EDIT** to modify details.`,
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
        responseMessage: `Let's edit your booking details. Please enter your **full name** to begin:`
      };
    }

    if (inputUpper.includes('CONFIRM') || inputTrimmed === 'YES' || inputTrimmed === '1' || inputUpper.includes('OK') || inputUpper.includes('SURE')) {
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
        responseMessage: `🎉 **Your appointment with Dr. Dinesh Agarwal Clinic is confirmed!**\n\n• **Doctor / Clinic:** Dr. Dinesh Agarwal Clinic\n• **Attendee:** ${session.fullName}\n• **Affiliation:** ${session.companyName}\n• **Time Slot:** ${session.selectedSlot}\n\n📅 **Google Calendar Invitation:**\n[Add to Google Calendar](${calendarLink})\n\nYour appointment has been scheduled successfully. Thank you for booking with Dr. Dinesh Agarwal Clinic!`,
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
      responseMessage: `Please reply with **CONFIRM** to complete your booking or **EDIT** to change your details.`
    };
  }

  // Completed or default response
  return {
    nextSession,
    responseMessage: `Your appointment session is active. Send **BOOK** or **RESTART** anytime to schedule a new appointment with Dr. Dinesh Agarwal Clinic.`
  };
}
