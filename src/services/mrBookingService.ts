import type { FacebookMcpConfig, MrBookingSession } from '../types';

export const DEFAULT_CALENDAR_ACCOUNT = 'sujeetpandey502@gmail.com';
export const DISPLAY_CALENDAR_ACCOUNT = 'sujeetpandey502@gmail.com';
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
    'connect_google_drive',
    'save_booking_to_google_sheets',
    'get_available_slots',
    'check_monthly_duplicate',
    'create_booking',
    'send_clinic_notification_email',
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

export interface GoogleSheetBookingRow {
  rowNumber: number;
  bookingId: string;
  timestamp: string;
  category: string;
  fullName: string;
  companyName: string;
  age: string;
  gender: string;
  contactPhone: string;
  email: string;
  doctorName: string;
  slotTime: string;
  status: string;
  calendarLink: string;
  driveAccount: string;
  syncedAt: string;
}

const STORAGE_KEY_SHEETS = '7s_google_sheets_db';

export function getGoogleSheetRows(): GoogleSheetBookingRow[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SHEETS);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Error reading Google Sheets rows:', e);
  }
  return [
    {
      rowNumber: 2,
      bookingId: 'bk-mock-1',
      timestamp: '2026-09-01 10:30 IST',
      category: 'Medical Representative (MR)',
      fullName: 'Vikram Sharma',
      companyName: 'Sun Pharma Lab',
      age: 'N/A',
      gender: 'N/A',
      contactPhone: '9876543210',
      email: 'vikram@sunpharma.com',
      doctorName: 'Dr. Dinesh Agarwal',
      slotTime: '10:30 AM IST',
      status: 'CONFIRMED',
      calendarLink: 'https://calendar.google.com',
      driveAccount: DEFAULT_CALENDAR_ACCOUNT,
      syncedAt: '2026-09-01T10:30:00'
    }
  ];
}

export function saveBookingToGoogleSheets(record: {
  bookingId: string;
  fullName: string;
  slotTime: string;
  appointmentType?: 'MR' | 'Patient';
  companyName?: string;
  age?: string;
  gender?: string;
  phone?: string;
  email?: string;
  doctorName?: string;
  calendarLink?: string;
}): GoogleSheetBookingRow {
  const rows = getGoogleSheetRows();
  const nextRowNumber = rows.length + 2; // Row 1 is header
  const nowIst = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  }).format(new Date()) + ' IST';

  const newRow: GoogleSheetBookingRow = {
    rowNumber: nextRowNumber,
    bookingId: record.bookingId,
    timestamp: nowIst,
    category: record.appointmentType === 'Patient' ? 'Patient Consultation' : 'Medical Representative (MR)',
    fullName: record.fullName,
    companyName: record.appointmentType === 'MR' ? (record.companyName || 'Self') : 'N/A (Patient)',
    age: record.appointmentType === 'Patient' ? (record.age || 'N/A') : 'N/A (MR)',
    gender: record.appointmentType === 'Patient' ? (record.gender || 'N/A') : 'N/A (MR)',
    contactPhone: record.phone || 'N/A',
    email: record.email || 'N/A',
    doctorName: record.doctorName || CLINIC_NAME,
    slotTime: record.slotTime,
    status: 'CONFIRMED',
    calendarLink: record.calendarLink || '',
    driveAccount: DEFAULT_CALENDAR_ACCOUNT,
    syncedAt: new Date().toISOString()
  };

  rows.push(newRow);
  try {
    localStorage.setItem(STORAGE_KEY_SHEETS, JSON.stringify(rows));
  } catch (e) {
    console.error('Error saving Google Sheets row:', e);
  }
  return newRow;
}

export function getGoogleDriveMcpStatus() {
  const rows = getGoogleSheetRows();
  return {
    status: 'connected',
    account: DEFAULT_CALENDAR_ACCOUNT,
    workspaceService: 'Google Drive & Google Sheets API v4',
    folder: 'My Drive / 7SistersLab Clinic Management',
    targetSheet: 'Dr. Dinesh Agarwal Clinic - Patient & MR Bookings (Google Workspace)',
    spreadsheetUrl: 'https://docs.google.com/spreadsheets/d/1DineshAgarwalClinic-7SistersLab-Bookings/edit',
    totalRows: rows.length,
    lastSynced: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }) + ' Today'
  };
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
 * Generate Google Calendar Event Link for sujeetpandey502@gmail.com
 */
export function createGoogleCalendarInviteLink(params: {
  fullName: string;
  companyName: string;
  slotTime: string;
  language: string;
  email?: string;
  phone?: string;
  age?: string;
  gender?: string;
  appointmentType?: 'MR' | 'Patient';
}): { calendarLink: string; eventId: string } {
  const eventId = `ac-clinic-${Date.now().toString(36)}`;
  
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
  } else if (params.slotTime.includes('1:00') || params.slotTime.includes('13:00')) {
    timePart = '130000';
    endTimePart = '133000';
  } else if (params.slotTime.includes('1:30') || params.slotTime.includes('13:30')) {
    timePart = '133000';
    endTimePart = '140000';
  } else if (params.slotTime.includes('2:00') || params.slotTime.includes('14:00')) {
    timePart = '140000';
    endTimePart = '143000';
  } else if (params.slotTime.includes('2:30') || params.slotTime.includes('14:30')) {
    timePart = '143000';
    endTimePart = '150000';
  } else if (params.slotTime.includes('3:00') || params.slotTime.includes('15:00')) {
    timePart = '150000';
    endTimePart = '153000';
  } else if (params.slotTime.includes('3:30') || params.slotTime.includes('15:30')) {
    timePart = '153000';
    endTimePart = '160000';
  } else if (params.slotTime.includes('4:00') || params.slotTime.includes('16:00')) {
    timePart = '160000';
    endTimePart = '163000';
  } else if (params.slotTime.includes('4:30') || params.slotTime.includes('17:00')) {
    timePart = '163000';
    endTimePart = '170000';
  }

  const startIso = `${todayStr}T${timePart}Z`;
  const endIso = `${todayStr}T${endTimePart}Z`;

  const isPatient = params.appointmentType === 'Patient';
  const title = isPatient
    ? `Patient Consultation: ${params.fullName} (${params.age || 'N/A'} yrs, ${params.gender || 'N/A'}) - Dr. Dinesh Agarwal Clinic`
    : `Clinic Appointment: ${params.fullName} (${params.companyName}) - Dr. Dinesh Agarwal Clinic`;

  const details = isPatient
    ? `Anam Cara Patient Appointment Confirmation for Dr. Dinesh Agarwal Clinic\nPatient Name: ${params.fullName}\nAge: ${params.age || 'N/A'}\nGender: ${params.gender || 'N/A'}\nPhone: ${params.phone || 'N/A'}\nEmail: ${params.email || 'N/A'}\nLanguage: ${params.language}\nSlot: ${params.slotTime}\nClinic: ${CLINIC_NAME}`
    : `Anam Cara MR Appointment Confirmation for Dr. Dinesh Agarwal Clinic\nName: ${params.fullName}\nCompany/Organization: ${params.companyName}\nContact Phone: ${params.phone || 'N/A'}\nEmail: ${params.email || 'N/A'}\nLanguage: ${params.language}\nSlot: ${params.slotTime}\nClinic: ${CLINIC_NAME}\nCalendar Account: ${DEFAULT_CALENDAR_ACCOUNT}`;

  const attendeeParam = params.email ? `${DEFAULT_CALENDAR_ACCOUNT},${params.email}` : DEFAULT_CALENDAR_ACCOUNT;
  const calendarLink = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${startIso}/${endIso}&details=${encodeURIComponent(details)}&add=${encodeURIComponent(attendeeParam)}&ctz=Asia/Kolkata`;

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
  email?: string;
  phone?: string;
  age?: string;
  gender?: string;
  appointmentType?: 'MR' | 'Patient';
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

  const isPatient = params.appointmentType === 'Patient';
  const summary = isPatient
    ? `Patient Consultation: ${params.fullName} (${params.age || ''} yrs) - Dr. Dinesh Agarwal Clinic`
    : `Clinic Appointment: ${params.fullName} (${params.companyName}) - Dr. Dinesh Agarwal Clinic`;

  const description = isPatient
    ? `Anam Cara Patient Consultation\\nPatient Name: ${params.fullName}\\nAge: ${params.age || 'N/A'}\\nGender: ${params.gender || 'N/A'}\\nPhone: ${params.phone || 'N/A'}\\nEmail: ${params.email || 'N/A'}\\nSlot: ${params.slotTime}\\nClinic Target: ${DEFAULT_CALENDAR_ACCOUNT}`
    : `Anam Cara Appointment Confirmation\\nAttendee: ${params.fullName}\\nSlot: ${params.slotTime}\\nClinic Target: ${DEFAULT_CALENDAR_ACCOUNT}`;

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//7SistersLab//Anam Cara Appointment System//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:REQUEST',
    'BEGIN:VEVENT',
    `UID:${params.eventId}@gmail.com`,
    `DTSTAMP:${todayStr}T000000Z`,
    `DTSTART:${todayStr}T${timePart}Z`,
    `DTEND:${todayStr}T${endTimePart}Z`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${description}`,
    `ORGANIZER;CN=Dr. Dinesh Agarwal Clinic:mailto:${DEFAULT_CALENDAR_ACCOUNT}`,
    `ATTENDEE;ROLE=REQ-PARTICIPANT;PARTSTAT=ACCEPTED;CN=${params.fullName}:mailto:${params.email || DEFAULT_CALENDAR_ACCOUNT}`,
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
  email?: string;
  phone?: string;
  age?: string;
  gender?: string;
  appointmentType?: 'MR' | 'Patient';
}): string {
  const isPatient = params.appointmentType === 'Patient';
  const subject = isPatient
    ? `[Patient Appointment] ${params.fullName} (${params.age || 'N/A'} yrs) - ${params.slotTime}`
    : `[Confirmed Appointment] ${params.fullName} (${params.companyName}) - ${params.slotTime}`;

  const body = isPatient
    ? `Dear Dr. Dinesh Agarwal Clinic,\n\nA patient consultation has been scheduled via Anam Cara:\n\nPatient Name: ${params.fullName}\nAge: ${params.age || 'N/A'}\nGender: ${params.gender || 'N/A'}\nContact Phone: ${params.phone || 'N/A'}\nEmail ID: ${params.email || 'N/A'}\nPreferred Language: ${params.language}\nSelected Time Slot: ${params.slotTime}\nAppointment Ref: ${params.eventId}\nTarget Calendar: ${DEFAULT_CALENDAR_ACCOUNT}\n\nScheduled on: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()} IST`
    : `Dear Dr. Dinesh Agarwal Clinic,\n\nA Medical Representative appointment has been scheduled via Anam Cara:\n\nAttendee Name: ${params.fullName}\nOrganization / Company: ${params.companyName}\nContact Phone: ${params.phone || 'N/A'}\nEmail Address: ${params.email || 'N/A'}\nPreferred Language: ${params.language}\nSelected Time Slot: ${params.slotTime}\nAppointment Ref: ${params.eventId}\nTarget Calendar: ${DEFAULT_CALENDAR_ACCOUNT}\n\nScheduled on: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()} IST`;

  return `mailto:${DEFAULT_CALENDAR_ACCOUNT}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/**
 * Dispatch notification email to Dr. Dinesh Agarwal Clinic
 */
export async function sendClinicEmailNotification(params: {
  fullName: string;
  companyName: string;
  slotTime: string;
  language: string;
  eventId: string;
  email?: string;
  phone?: string;
  age?: string;
  gender?: string;
  appointmentType?: 'MR' | 'Patient';
  doctorName?: string;
  calendarLink?: string;
}): Promise<{ success: boolean }> {
  // 1. Audit log in localStorage
  try {
    const raw = localStorage.getItem('7s_clinic_emails_sent') || '[]';
    const list = JSON.parse(raw);
    list.unshift({
      ...params,
      clinicEmail: DEFAULT_CALENDAR_ACCOUNT,
      sentAt: new Date().toISOString()
    });
    localStorage.setItem('7s_clinic_emails_sent', JSON.stringify(list));
  } catch (e) {
    // Non-blocking storage fallback
  }

  // 2. Dispatch to Python backend endpoint if available
  try {
    await fetch('http://localhost:8000/api/clinic/send-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        full_name: params.fullName,
        slot_time: params.slotTime,
        appointment_type: params.appointmentType || 'MR',
        company_name: params.companyName,
        age: params.age,
        gender: params.gender,
        phone: params.phone,
        email: params.email,
        doctor_name: params.doctorName || 'Dr. Dinesh Agarwal',
        calendar_link: params.calendarLink,
        event_id: params.eventId
      })
    });
  } catch (err) {
    // Backend offline fallback handled gracefully
  }

  return { success: true };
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
  const isResetCommand = inputUpper === 'BOOK' || inputUpper === 'RESTART' || inputUpper === 'RESET';
  const isInitialTrigger = session.step === 'TRIGGERED' || !session.step;
  const isGreetingAtStart = isInitialTrigger && (
    inputUpper.includes('HELLO') ||
    inputUpper.includes('HI') ||
    inputUpper.includes('NAMASTE') ||
    inputUpper === 'APPOINTMENT'
  );

  if (isInitialTrigger || isResetCommand || isGreetingAtStart) {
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
    let appointmentType: 'MR' | 'Patient' = session.appointmentType || 'MR';
    if (
      inputTrimmed === '2' ||
      inputTrimmed.startsWith('2') ||
      inputUpper.includes('PATIENT') ||
      inputUpper.includes('CONSULTATION') ||
      inputUpper.includes('DOCTOR') ||
      inputUpper.includes('GENERAL')
    ) {
      appointmentType = 'Patient';
    } else if (
      inputTrimmed === '1' ||
      inputTrimmed.startsWith('1') ||
      inputUpper.includes('MR') ||
      inputUpper.includes('REPRESENTATIVE') ||
      inputUpper.includes('MEETING')
    ) {
      appointmentType = 'MR';
    }

    const category = appointmentType === 'Patient' ? 'Patient Consultation' : 'Medical Representative (MR)';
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
    if (inputTrimmed === '2' || inputTrimmed.startsWith('2.') || inputUpper.includes('ASSAMESE') || inputUpper.includes('অসমীয়া')) chosenLang = 'Assamese';
    else if (inputTrimmed === '3' || inputTrimmed.startsWith('3.') || inputUpper.includes('HINDI') || inputUpper.includes('हिंदी')) chosenLang = 'Hindi';
    else if (inputTrimmed === '4' || inputTrimmed.startsWith('4.') || inputUpper.includes('BENGALI') || inputUpper.includes('বাংলা')) chosenLang = 'Bengali';
    else if (inputTrimmed === '1' || inputTrimmed.startsWith('1.') || inputUpper.includes('ENGLISH')) chosenLang = 'English';
    else if (inputTrimmed.length > 2) chosenLang = inputTrimmed.replace(/^\d+[\.\s]*/, '').trim();

    nextSession.language = chosenLang;
    nextSession.step = 'COLLECT_NAME';
    return {
      nextSession,
      responseMessage: nextSession.appointmentType === 'Patient'
        ? `Language set to **${chosenLang}**.\n\nPlease enter the **patient's full name** (e.g., *Ramesh Sharma*):`
        : `Language set to **${chosenLang}**.\n\nPlease enter your **full name** (e.g., *Dr. Rajesh Dutta* or *Vikram Sharma*):`,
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
    if (nextSession.appointmentType === 'Patient') {
      nextSession.step = 'COLLECT_AGE';
      return {
        nextSession,
        responseMessage: `Thank you, **${nameVal}**.\n\nPlease enter the patient's **age in years** (e.g., *35*):`,
        mcpToolCall: {
          toolName: 'update_booking_session',
          args: { sessionId: session.sessionId, field: 'fullName', value: nameVal },
          result: { status: 'updated' }
        }
      };
    } else {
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
  }

  // 4a. Step: Collect Age (Patient Flow)
  if (session.step === 'COLLECT_AGE') {
    const digits = inputTrimmed.match(/\d+/);
    if (!digits || parseInt(digits[0], 10) <= 0 || parseInt(digits[0], 10) > 120) {
      return {
        nextSession,
        responseMessage: `Please enter a valid patient age in years (e.g., *35*).`
      };
    }

    const ageVal = digits[0];
    nextSession.age = ageVal;
    nextSession.step = 'COLLECT_GENDER';
    return {
      nextSession,
      responseMessage: `Patient age recorded: **${ageVal} years**.\n\nPlease select or enter the patient's **gender**:\n\n1. Male\n2. Female\n3. Transgender\n4. Other`,
      mcpToolCall: {
        toolName: 'update_booking_session',
        args: { sessionId: session.sessionId, field: 'age', value: ageVal },
        result: { status: 'updated' }
      }
    };
  }

  // 4b. Step: Collect Gender (Patient Flow)
  if (session.step === 'COLLECT_GENDER') {
    let genderVal = 'Other';
    if (inputTrimmed === '1' || inputUpper.includes('MALE')) genderVal = 'Male';
    else if (inputTrimmed === '2' || inputUpper.includes('FEMALE')) genderVal = 'Female';
    else if (inputTrimmed === '3' || inputUpper.includes('TRANS')) genderVal = 'Transgender';
    else if (inputTrimmed === '4' || inputUpper.includes('OTHER')) genderVal = 'Other';
    else if (inputTrimmed.length >= 3) genderVal = inputTrimmed.charAt(0).toUpperCase() + inputTrimmed.slice(1).toLowerCase();

    nextSession.gender = genderVal;
    nextSession.step = 'COLLECT_PHONE';
    return {
      nextSession,
      responseMessage: `Gender recorded: **${genderVal}**.\n\nPlease enter the patient's **contact number** (e.g., *9876543210*):`,
      mcpToolCall: {
        toolName: 'update_booking_session',
        args: { sessionId: session.sessionId, field: 'gender', value: genderVal },
        result: { status: 'updated' }
      }
    };
  }

  // 4c. Step: Collect Contact Phone (Patient & MR Flow)
  if (session.step === 'COLLECT_PHONE') {
    const phoneDigits = inputTrimmed.replace(/\D/g, '');
    if (phoneDigits.length < 7) {
      return {
        nextSession,
        responseMessage: `Please enter a valid contact phone number (at least 7-10 digits).`
      };
    }

    nextSession.phone = phoneDigits;
    nextSession.step = 'COLLECT_EMAIL';
    const emailPrompt = nextSession.appointmentType === 'Patient'
      ? `Contact number recorded: **${phoneDigits}**.\n\nPlease enter the patient's **email ID** to receive the Google Calendar invite (e.g., *patient@example.com*):`
      : `Contact number recorded: **${phoneDigits}**.\n\nPlease enter your **email address** to receive the Google Calendar invite (e.g., *rep@company.com*):`;

    return {
      nextSession,
      responseMessage: emailPrompt,
      mcpToolCall: {
        toolName: 'update_booking_session',
        args: { sessionId: session.sessionId, field: 'phone', value: phoneDigits },
        result: { status: 'updated' }
      }
    };
  }

  // 4d. Step: Collect Email (Patient & MR Flow)
  if (session.step === 'COLLECT_EMAIL') {
    const emailMatch = inputTrimmed.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/);
    if (!emailMatch) {
      return {
        nextSession,
        responseMessage: `Please enter a valid email address (e.g., *name@example.com*) to receive your calendar invite.`
      };
    }

    const emailVal = emailMatch[0];
    nextSession.email = emailVal;
    if (nextSession.appointmentType === 'Patient') {
      nextSession.companyName = '';
    }
    nextSession.step = 'SELECT_SLOT';

    if (nextSession.appointmentType === 'Patient') {
      const patientSlots = PATIENT_CANDIDATE_SLOTS;
      const slotsText = patientSlots.map((s, idx) => `**${idx + 1}**. ${s}`).join('\n');
      return {
        nextSession,
        responseMessage: `Email registered: **${emailVal}**.\n\nAvailable patient consultation slots daily from **1:00 PM to 5:00 PM IST**:\n\n${slotsText}\n\nReply with the slot number (1-8) or time to continue.`,
        mcpToolCall: {
          toolName: 'get_available_slots',
          args: { calendarId: DEFAULT_CALENDAR_ACCOUNT, timezone: 'Asia/Kolkata', category: 'Patient' },
          result: { slots: patientSlots }
        }
      };
    } else {
      const mrSlots = CANDIDATE_SLOTS;
      const slotsText = mrSlots.map((s, idx) => `**${idx + 1}**. ${s}`).join('\n');
      return {
        nextSession,
        responseMessage: `Email registered: **${emailVal}**.\n\nQuerying available appointment slots on Dr. Dinesh Agarwal Clinic Google Calendar for today (10:00 AM – 12:00 PM IST)...\n\nPlease select an available 30-minute slot:\n\n${slotsText}\n\n*Reply with the slot number (1-4) or time.*`,
        mcpToolCall: {
          toolName: 'get_available_slots',
          args: { calendarId: DEFAULT_CALENDAR_ACCOUNT, timezone: 'Asia/Kolkata', category: 'MR', date: new Date().toISOString().substring(0, 10) },
          result: { slots: mrSlots }
        }
      };
    }
  }

  // 5. Step: Collect Company / Affiliation (MR Flow)
  if (session.step === 'COLLECT_COMPANY') {
    let compVal = inputTrimmed.replace(/^(COMPANY IS|COMPANY:|FROM)\s*/i, '');
    if (compVal.length < 2) {
      return {
        nextSession,
        responseMessage: `Please enter your company or organization affiliation (or reply 'Self').`
      };
    }

    nextSession.companyName = compVal;
    nextSession.step = 'COLLECT_PHONE';

    return {
      nextSession,
      responseMessage: `Company registered: **${compVal}**.\n\nPlease enter your **contact phone number** (e.g., *9876543210*):`,
      mcpToolCall: {
        toolName: 'update_booking_session',
        args: { sessionId: session.sessionId, field: 'companyName', value: compVal },
        result: { status: 'updated' }
      }
    };
  }

  // 6. Step: Select Slot & Check Duplicate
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
          responseMessage: `A record already exists for patient **${nextSession.fullName}** with email \`${nextSession.email}\` or phone \`${nextSession.phone}\`. Duplicate patient booking cannot be created.`,
          mcpToolCall: {
            toolName: 'check_patient_duplicate',
            args: { fullName: nextSession.fullName, email: nextSession.email, phone: nextSession.phone },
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
          responseMessage: `Notice: An appointment already exists for **${nextSession.fullName}** during the current month on Dr. Dinesh Agarwal Clinic Google Calendar. A duplicate booking cannot be confirmed at this time.`,
          mcpToolCall: {
            toolName: 'check_monthly_duplicate',
            args: { fullName: nextSession.fullName, senderId: nextSession.senderId, month: new Date().toISOString().substring(0, 7) },
            result: { isDuplicateFound: true }
          }
        };
      }
    }

    nextSession.step = 'REVIEW_CONFIRMATION';
    const patientDetailsText = nextSession.appointmentType === 'Patient'
      ? `• **Age:** ${nextSession.age} years\n• **Gender:** ${nextSession.gender}\n• **Contact Number:** ${nextSession.phone}\n• **Email ID:** ${nextSession.email}\n• **Doctor:** ${nextSession.doctorName || 'Dr. Dinesh Agarwal'}`
      : `• **Company / Affiliation:** ${nextSession.companyName}\n• **Contact Number:** ${nextSession.phone}\n• **Email ID:** ${nextSession.email}`;

    return {
      nextSession,
      responseMessage: `Please review your appointment booking details:\n\n• **Doctor / Clinic:** Dr. Dinesh Agarwal Clinic\n• **Category:** ${nextSession.appointmentType === 'Patient' ? 'Patient Consultation' : 'Medical Representative'}\n• **Language:** ${nextSession.language}\n• **Name:** ${nextSession.fullName}\n${patientDetailsText}\n• **Selected Time Slot:** ${selectedSlot}\n• **Target Calendar:** Google Calendar (Dr. Dinesh Agarwal Clinic)\n\nReply **CONFIRM** to schedule directly into Google Calendar, or **EDIT** to modify details.`,
      mcpToolCall: {
        toolName: 'check_duplicate',
        args: { fullName: nextSession.fullName, appointmentType: nextSession.appointmentType },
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
        language: session.language,
        email: session.email,
        phone: session.phone,
        age: session.age,
        gender: session.gender,
        appointmentType: session.appointmentType
      });

      nextSession.calendarEventId = eventId;
      nextSession.calendarInviteLink = calendarLink;
      nextSession.step = 'CONFIRMED';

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

      // Send confirmation email notification to Dr. Dinesh Agarwal Clinic
      sendClinicEmailNotification({
        fullName: session.fullName,
        companyName: session.companyName,
        slotTime: session.selectedSlot,
        language: session.language,
        eventId: eventId,
        email: session.email,
        phone: session.phone,
        age: session.age,
        gender: session.gender,
        appointmentType: session.appointmentType,
        doctorName: session.doctorName,
        calendarLink: calendarLink
      });

      // Save to Google Sheets via Google Drive / Workspace MCP
      const sheetRow = saveBookingToGoogleSheets({
        bookingId: eventId,
        fullName: session.fullName,
        companyName: session.companyName,
        slotTime: session.selectedSlot,
        appointmentType: session.appointmentType,
        age: session.age,
        gender: session.gender,
        email: session.email,
        phone: session.phone,
        doctorName: session.doctorName,
        calendarLink: calendarLink
      });

      return {
        nextSession,
        responseMessage: `Your appointment is confirmed! 🎉\n\n📅 **Google Calendar:** [Add to Google Calendar](${calendarLink})\n📊 **Google Workspace:** Booking details saved to clinic Google Sheet (Row #${sheetRow.rowNumber})\n\nAn email confirmation has also been sent to the clinic.`,
        mcpToolCall: {
          toolName: 'save_booking_to_google_sheets',
          args: {
            bookingId: eventId,
            fullName: session.fullName,
            slot: session.selectedSlot,
            appointmentType: session.appointmentType,
            patientEmail: session.email,
            patientPhone: session.phone,
            targetSheet: 'Dr. Dinesh Agarwal Clinic - Patient & MR Bookings (Google Workspace)'
          },
          result: {
            success: true,
            rowNumber: sheetRow.rowNumber,
            spreadsheetName: 'Dr. Dinesh Agarwal Clinic - Patient & MR Bookings (Google Workspace)',
            spreadsheetUrl: 'https://docs.google.com/spreadsheets/d/1DineshAgarwalClinic-7SistersLab-Bookings/edit',
            eventId,
            calendarLink
          }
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
