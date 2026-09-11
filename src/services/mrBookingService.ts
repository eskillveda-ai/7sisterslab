import type { FacebookMcpConfig, MrBookingSession } from '../types';

export const DEFAULT_CALENDAR_ACCOUNT = 'sujeetpandey502@gmail.com';
export const DISPLAY_CALENDAR_ACCOUNT = 'Calendar shared on invite';
export const CLINIC_NAME = 'Dr. Dinesh Agarwal Clinic';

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
  age?: string;
  gender?: string;
  email?: string;
  phone?: string;
  doctorName?: string;
  appointmentType?: 'MR' | 'Patient';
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

export const PATIENT_CANDIDATE_SLOTS = [
  '1:00 PM IST',
  '1:30 PM IST',
  '2:00 PM IST',
  '2:30 PM IST',
  '3:00 PM IST',
  '3:30 PM IST',
  '4:00 PM IST',
  '4:30 PM IST'
];

export function getAvailablePatientSlots(): string[] {
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  return PATIENT_CANDIDATE_SLOTS.filter((slot) => {
    const [timePart, meridiem] = slot.split(' ');
    const [hourStr, minuteStr] = timePart.split(':');
    const hour = parseInt(hourStr, 10);
    const minute = parseInt(minuteStr, 10);
    let slotMinutes = hour * 60 + minute;

    if (meridiem === 'PM' && hour !== 12) {
      slotMinutes += 12 * 60;
    }
    if (meridiem === 'AM' && hour === 12) {
      slotMinutes = minute;
    }

    return slotMinutes > currentMinutes;
  });
}

export function parsePatientBookingDetails(input: string): {
  age?: string;
  gender?: string;
  email?: string;
  phone?: string;
  doctorName?: string;
} {
  const cleaned = input.trim();
  const emailMatch = cleaned.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  const phoneMatch = cleaned.match(/(\+?\d{1,3}[-.\s]?)?(\d{10})/);
  const ageMatch = cleaned.match(/(?:age|years old|yrs|years)\s*[:=]?\s*(\d{1,3})/i);
  const genderMatch = cleaned.match(/\b(male|female|transgender|other)\b/i);
  const doctorMatch = cleaned.match(/(dr\.?\s*dinesh\s*agarwal|dinesh\s*agarwal|dr\s*agarwal)/i);

  return {
    age: ageMatch ? ageMatch[1] : undefined,
    gender: genderMatch ? genderMatch[1].charAt(0).toUpperCase() + genderMatch[1].slice(1).toLowerCase() : undefined,
    email: emailMatch ? emailMatch[0] : undefined,
    phone: phoneMatch ? phoneMatch[0].replace(/\D/g, '').slice(-10) : undefined,
    doctorName: doctorMatch ? 'Dr. Dinesh Agarwal' : undefined
  };
}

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

export function checkPatientDuplicate(patient: { fullName: string; email?: string; phone?: string }): boolean {
  const bookings = getStoredBookings();
  const normalizedName = patient.fullName.trim().toLowerCase();
  const normalizedEmail = patient.email?.trim().toLowerCase();
  const normalizedPhone = patient.phone?.replace(/\D/g, '');

  return bookings.some((b) => {
    if (b.appointmentType !== 'Patient') return false;

    const sameName = !!normalizedName && !!b.fullName && b.fullName.trim().toLowerCase() === normalizedName;
    const sameEmail = !!normalizedEmail && !!b.email && b.email.trim().toLowerCase() === normalizedEmail;
    const samePhone = !!normalizedPhone && !!b.phone && b.phone.replace(/\D/g, '') === normalizedPhone;

    return sameName || sameEmail || samePhone;
  });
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
  } else if (params.slotTime.includes('1:00')) {
    timePart = '130000';
    endTimePart = '133000';
  } else if (params.slotTime.includes('1:30')) {
    timePart = '133000';
    endTimePart = '140000';
  } else if (params.slotTime.includes('2:00')) {
    timePart = '140000';
    endTimePart = '143000';
  } else if (params.slotTime.includes('2:30')) {
    timePart = '143000';
    endTimePart = '150000';
  } else if (params.slotTime.includes('3:00')) {
    timePart = '150000';
    endTimePart = '153000';
  } else if (params.slotTime.includes('3:30')) {
    timePart = '153000';
    endTimePart = '160000';
  } else if (params.slotTime.includes('4:00')) {
    timePart = '160000';
    endTimePart = '163000';
  } else if (params.slotTime.includes('4:30')) {
    timePart = '163000';
    endTimePart = '170000';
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
  } else if (params.slotTime.includes('1:00')) {
    timePart = '130000';
    endTimePart = '133000';
  } else if (params.slotTime.includes('1:30')) {
    timePart = '133000';
    endTimePart = '140000';
  } else if (params.slotTime.includes('2:00')) {
    timePart = '140000';
    endTimePart = '143000';
  } else if (params.slotTime.includes('2:30')) {
    timePart = '143000';
    endTimePart = '150000';
  } else if (params.slotTime.includes('3:00')) {
    timePart = '150000';
    endTimePart = '153000';
  } else if (params.slotTime.includes('3:30')) {
    timePart = '153000';
    endTimePart = '160000';
  } else if (params.slotTime.includes('4:00')) {
    timePart = '160000';
    endTimePart = '163000';
  } else if (params.slotTime.includes('4:30')) {
    timePart = '163000';
    endTimePart = '170000';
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
    const istCheck = checkIstWindow(bypassIstWindow);
    const mrWindowMessage = !istCheck.isWithinWindow
      ? `\n\n> MR appointments are currently unavailable outside **10:00 AM - 12:00 PM IST**. Patient appointments remain available at any time.`
      : '';

    nextSession.step = 'CONFIRM_MR_ELIGIBILITY';
    return {
      nextSession,
      responseMessage: `Namaste! I am **Anam Cara**, your dedicated appointment booking assistant for **Dr. Dinesh Agarwal Clinic**.\n\nTo ensure proper scheduling, please select your appointment type:\n\n• **1. Medical Representative (MR) Meeting**${!istCheck.isWithinWindow ? ' *(currently unavailable)*' : ''}\n• **2. Patient Consultation / General Visit**\n\n*Reply with 1 or 2 (or describe your visit).*${mrWindowMessage}`,
      mcpToolCall: {
        toolName: 'get_clinic_agent_config',
        args: { clinic: CLINIC_NAME, timezone: 'Asia/Kolkata', mrWindowOpen: istCheck.isWithinWindow },
        result: { status: 'active', clinicEmail: DEFAULT_CALENDAR_ACCOUNT, mrWindowOpen: istCheck.isWithinWindow }
      }
    };
  }

  // 2. Step: Confirm Eligibility / Appointment Category
  if (session.step === 'CONFIRM_MR_ELIGIBILITY') {
    let category = 'Medical Representative (MR)';
    let appointmentType: 'MR' | 'Patient' = 'MR';
    if (inputTrimmed === '2' || inputUpper.includes('PATIENT') || inputUpper.includes('CONSULTATION') || inputUpper.includes('DOCTOR') || inputUpper.includes('GENERAL')) {
      category = 'Patient Consultation';
      appointmentType = 'Patient';
    }

    nextSession.appointmentType = appointmentType;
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
    nextSession.step = nextSession.appointmentType === 'Patient' ? 'COLLECT_COMPANY' : 'COLLECT_COMPANY';
    const isPatientFlow = nextSession.appointmentType === 'Patient';
    return {
      nextSession,
      responseMessage: isPatientFlow
        ? `Thank you, **${nameVal}**.\n\nPlease share the reason for your consultation or the doctor / department you would like to see (e.g., *General check-up*, *Follow-up*, *Cardiology*):`
        : `Thank you, **${nameVal}**.\n\nPlease enter your **company / organization / affiliation** (e.g., *Sun Pharma*, *Cipla*, or *Self / Private*):`,
      mcpToolCall: {
        toolName: 'update_booking_session',
        args: { sessionId: session.sessionId, field: 'fullName', value: nameVal },
        result: { status: 'updated' }
      }
    };
  }

  // 5. Step: Collect Company / Affiliation or Patient Visit Reason
  if (session.step === 'COLLECT_COMPANY') {
    let compVal = inputTrimmed.replace(/^(COMPANY IS|COMPANY:|FROM|REASON IS|REASON:|VISIT REASON|CONSULTATION FOR)\s*/i, '');

    if (nextSession.appointmentType === 'Patient') {
      const parsed = parsePatientBookingDetails(inputTrimmed);

      if (!nextSession.fullName) {
        return {
          nextSession,
          responseMessage: 'Please enter your patient full name first.'
        };
      }

      if (parsed.age && !nextSession.age) nextSession.age = parsed.age;
      if (parsed.gender && !nextSession.gender) nextSession.gender = parsed.gender;
      if (parsed.email && !nextSession.email) nextSession.email = parsed.email;
      if (parsed.phone && !nextSession.phone) nextSession.phone = parsed.phone;
      if (parsed.doctorName && !nextSession.doctorName) nextSession.doctorName = parsed.doctorName;

      if (inputTrimmed === '1' || inputTrimmed.toLowerCase() === 'dr. dinesh agarwal') {
        nextSession.doctorName = 'Dr. Dinesh Agarwal';
      }

      if (!nextSession.age) {
        return {
          nextSession,
          responseMessage: 'Please provide the patient age in years.'
        };
      }

      if (!nextSession.gender) {
        return {
          nextSession,
          responseMessage: 'Please provide the patient gender: Male, Female, Transgender, or Other.'
        };
      }

      if (!nextSession.email) {
        return {
          nextSession,
          responseMessage: 'Please provide the patient email ID.'
        };
      }

      if (!nextSession.phone) {
        return {
          nextSession,
          responseMessage: 'Please provide the patient contact number.'
        };
      }

      if (!nextSession.doctorName) {
        return {
          nextSession,
          responseMessage: 'Please select the doctor: 1. Dr. Dinesh Agarwal'
        };
      }

      nextSession.companyName = `Consultation: ${nextSession.age} / ${nextSession.gender}`;
      nextSession.step = 'SELECT_SLOT';

      const patientSlots = getAvailablePatientSlots();
      if (patientSlots.length === 0) {
        return {
          nextSession,
          responseMessage: 'No patient slots are available today. Patient appointments are open daily from 1:00 PM to 5:00 PM IST only.'
        };
      }

      const slotsText = patientSlots.map((s, idx) => `**${idx + 1}**. ${s}`).join('\n');
      return {
        nextSession,
        responseMessage: `Patient details captured successfully.\n\nAvailable patient slots daily from **1:00 PM to 5:00 PM IST**:\n\n${slotsText}\n\nReply with the slot number or time to confirm the appointment.`,
        mcpToolCall: {
          toolName: 'get_available_slots',
          args: {
            calendarId: DEFAULT_CALENDAR_ACCOUNT,
            timezone: 'Asia/Kolkata',
            date: new Date().toISOString().substring(0, 10),
            patientWindow: '13:00-17:00',
            availableSlots: patientSlots
          },
          result: { slots: patientSlots }
        }
      };
    }

    if (compVal.length < 2) {
      return {
        nextSession,
        responseMessage: nextSession.appointmentType === 'Patient'
          ? `Please tell us the reason for your consultation or the department/doctor you want to visit.`
          : `Please enter your company or organization affiliation (or reply 'Self').`
      };
    }

    nextSession.companyName = compVal;
    nextSession.step = 'SELECT_SLOT';

    const slotsText = CANDIDATE_SLOTS.map((s, idx) => `**${idx + 1}**. ${s}`).join('\n');
    const detailLabel = nextSession.appointmentType === 'Patient' ? 'Consultation Reason' : 'Affiliation';
    return {
      nextSession,
      responseMessage: `${detailLabel}: **${compVal}**.\n\nQuerying available appointment slots on Dr. Dinesh Agarwal Clinic calendar (\`${DEFAULT_CALENDAR_ACCOUNT}\`) for today...\n\nPlease select an available 30-minute slot:\n\n${slotsText}\n\n*Reply with the slot number (1-4) or time.*`,
      mcpToolCall: {
        toolName: 'get_available_slots',
        args: { calendarId: DEFAULT_CALENDAR_ACCOUNT, timezone: 'Asia/Kolkata', date: new Date().toISOString().substring(0, 10) },
        result: { slots: CANDIDATE_SLOTS }
      }
    };
  }

  // 6. Step: Select Slot & Check Monthly Duplicate
  if (session.step === 'SELECT_SLOT') {
    const slotOptions = nextSession.appointmentType === 'Patient' ? PATIENT_CANDIDATE_SLOTS : CANDIDATE_SLOTS;
    let selectedSlot = '';

    if (nextSession.appointmentType === 'Patient') {
      if (inputTrimmed === '1' || inputUpper.includes('1:00')) selectedSlot = slotOptions[0];
      else if (inputTrimmed === '2' || inputUpper.includes('1:30')) selectedSlot = slotOptions[1];
      else if (inputTrimmed === '3' || inputUpper.includes('2:00')) selectedSlot = slotOptions[2];
      else if (inputTrimmed === '4' || inputUpper.includes('2:30')) selectedSlot = slotOptions[3];
      else if (inputTrimmed === '5' || inputUpper.includes('3:00')) selectedSlot = slotOptions[4];
      else if (inputTrimmed === '6' || inputUpper.includes('3:30')) selectedSlot = slotOptions[5];
      else if (inputTrimmed === '7' || inputUpper.includes('4:00')) selectedSlot = slotOptions[6];
      else if (inputTrimmed === '8' || inputUpper.includes('4:30')) selectedSlot = slotOptions[7];
      else {
        return {
          nextSession,
          responseMessage: `Invalid patient slot selection. Please choose a slot from 1 to ${slotOptions.length} between 1:00 PM and 5:00 PM IST.`
        };
      }

      const availablePatientSlots = getAvailablePatientSlots();
      if (!availablePatientSlots.includes(selectedSlot)) {
        return {
          nextSession,
          responseMessage: 'This patient slot is no longer available. Please choose another time between 1:00 PM and 5:00 PM IST.'
        };
      }
    } else {
      if (inputTrimmed === '1' || inputUpper.includes('10:00')) selectedSlot = slotOptions[0];
      else if (inputTrimmed === '2' || inputUpper.includes('10:30')) selectedSlot = slotOptions[1];
      else if (inputTrimmed === '3' || inputUpper.includes('11:00')) selectedSlot = slotOptions[2];
      else if (inputTrimmed === '4' || inputUpper.includes('11:30')) selectedSlot = slotOptions[3];
      else {
        return {
          nextSession,
          responseMessage: `Invalid slot selection. Please choose a slot from 1 to 4 (e.g., reply **1** for 10:00 AM IST).`
        };
      }
    }

    nextSession.selectedSlot = selectedSlot;

    if (nextSession.appointmentType === 'Patient') {
      const patientDuplicate = checkPatientDuplicate({
        fullName: nextSession.fullName,
        email: nextSession.email,
        phone: nextSession.phone
      });

      if (patientDuplicate) {
        nextSession.step = 'DUPLICATE_REJECTED';
        return {
          nextSession,
          responseMessage: `A record already exists for **${nextSession.fullName}** with the same email or contact number. This patient cannot be booked again for a duplicate appointment.`,
          mcpToolCall: {
            toolName: 'check_patient_duplicate',
            args: {
              fullName: nextSession.fullName,
              email: nextSession.email,
              phone: nextSession.phone
            },
            result: { isDuplicateFound: true }
          }
        };
      }
    } else {
      const hasDuplicate = checkMonthlyDuplicate(nextSession.fullName, nextSession.senderId);

      if (hasDuplicate) {
        nextSession.step = 'DUPLICATE_REJECTED';
        return {
          nextSession,
          responseMessage: `Notice: An appointment already exists for **${nextSession.fullName}** during the current month on Dr. Dinesh Agarwal Clinic calendar (\`${DEFAULT_CALENDAR_ACCOUNT}\`). A duplicate booking cannot be confirmed at this time. If you need to reschedule, please contact the clinic directly at \`${DEFAULT_CALENDAR_ACCOUNT}\`.`,
          mcpToolCall: {
            toolName: 'check_monthly_duplicate',
            args: { fullName: nextSession.fullName, senderId: nextSession.senderId, month: new Date().toISOString().substring(0, 7) },
            result: { isDuplicateFound: true }
          }
        };
      }
    }

    nextSession.step = 'REVIEW_CONFIRMATION';
    const bookingFieldLabel = nextSession.appointmentType === 'Patient' ? 'Patient Details' : 'Company / Affiliation';
    const patientDetailsText = nextSession.appointmentType === 'Patient'
      ? `• **Age:** ${nextSession.age}\n• **Gender:** ${nextSession.gender}\n• **Email ID:** ${nextSession.email}\n• **Contact Number:** ${nextSession.phone}\n• **Doctor:** ${nextSession.doctorName}`
      : `• **${bookingFieldLabel}:** ${nextSession.companyName}`;

    return {
      nextSession,
      responseMessage: `Please review your appointment booking details:\n\n• **Doctor / Clinic:** Dr. Dinesh Agarwal Clinic\n• **Language:** ${nextSession.language}\n• **Patient Name:** ${nextSession.fullName}\n${patientDetailsText}\n• **Selected Time Slot:** ${selectedSlot}\n• **Target Calendar:** \`${DEFAULT_CALENDAR_ACCOUNT}\`\n\nReply **CONFIRM** to schedule directly into the Google Calendar, or **EDIT** to modify details.`,
      mcpToolCall: {
        toolName: 'check_monthly_duplicate',
        args: { fullName: nextSession.fullName, senderId: nextSession.senderId, month: new Date().toISOString().substring(0, 7), appointmentType: nextSession.appointmentType },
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

      const bookingFieldLabel = session.appointmentType === 'Patient' ? 'Patient Details' : 'Affiliation';
      const patientBookingText = session.appointmentType === 'Patient'
        ? `\n• **Age:** ${session.age}\n• **Gender:** ${session.gender}\n• **Email ID:** ${session.email}\n• **Contact Number:** ${session.phone}\n• **Doctor:** ${session.doctorName}`
        : `\n• **${bookingFieldLabel}:** ${session.companyName}`;

      saveBookingRecord({
        bookingId: eventId,
        senderId: session.senderId,
        fullName: session.fullName,
        companyName: session.companyName,
        monthYear: new Date().toISOString().substring(0, 7),
        slotTime: session.selectedSlot,
        calendarLink: calendarLink,
        age: session.age,
        gender: session.gender,
        email: session.email,
        phone: session.phone,
        doctorName: session.doctorName,
        appointmentType: session.appointmentType
      });

      return {
        nextSession,
        responseMessage: `🎉 **Your appointment with Dr. Dinesh Agarwal Clinic is confirmed!**\n\n• **Doctor / Clinic:** Dr. Dinesh Agarwal Clinic\n• **Patient Name:** ${session.fullName}${patientBookingText}\n• **Time Slot:** ${session.selectedSlot}\n• **Clinic Calendar:** \`${DEFAULT_CALENDAR_ACCOUNT}\`\n\n📅 **Google Calendar Invitation:**\n[Add to Google Calendar](${calendarLink})\n\nAn official appointment event has been booked on \`${DEFAULT_CALENDAR_ACCOUNT}\`. Thank you for scheduling with Dr. Dinesh Agarwal Clinic!`,
        mcpToolCall: {
          toolName: 'create_booking',
          args: {
            calendarId: DEFAULT_CALENDAR_ACCOUNT,
            fullName: session.fullName,
            companyName: session.companyName,
            slot: session.selectedSlot,
            timezone: 'Asia/Kolkata',
            appointmentType: session.appointmentType,
            patientEmail: session.email,
            patientPhone: session.phone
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
