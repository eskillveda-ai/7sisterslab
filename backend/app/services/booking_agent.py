import datetime
from typing import Dict, Any, Tuple, Optional
from app.config import settings
from app.models import MrBookingSessionState, McpToolLog
from app.services.google_calendar import calendar_service

# In-memory booking database store
STORED_BOOKINGS = [
    {
        "booking_id": "bk-py-mock-1",
        "sender_id": "fb-user-99",
        "full_name": "Vikram Sharma",
        "company_name": "Sun Pharma Lab",
        "month_year": datetime.datetime.now().strftime("%Y-%m"),
        "slot_time": "10:30 AM IST",
        "calendar_link": "https://calendar.google.com"
    }
]

def check_ist_window(bypass_check: bool = False) -> Tuple[bool, str]:
    """
    Check if current IST time (Asia/Kolkata) is between 10:00 AM and 12:00 PM
    """
    # UTC offset for IST is +5:30
    utc_now = datetime.datetime.utcnow()
    ist_now = utc_now + datetime.timedelta(hours=5, minutes=30)

    current_hour = ist_now.hour
    current_minutes = ist_now.minute

    in_window = bypass_check or (
        settings.BOOKING_WINDOW_START_HOUR <= current_hour < settings.BOOKING_WINDOW_END_HOUR
    )

    display_time = ist_now.strftime("%I:%M %p IST")
    return in_window, display_time

def process_agent_step(
    session: MrBookingSessionState,
    user_input: str,
    bypass_ist_window: bool = True
) -> Tuple[MrBookingSessionState, str, Optional[McpToolLog]]:
    """
    Python State Machine Processor for MR Appointment Booking Agent
    """
    now_iso = datetime.datetime.utcnow().isoformat()
    session.updated_at = now_iso

    input_trimmed = user_input.strip()
    input_upper = input_trimmed.upper()

    # 1. Trigger or Reset
    if session.step == "TRIGGERED" or input_upper in ["BOOK", "RESTART", "RESET"]:
        is_within_window, ist_time_str = check_ist_window(bypass_ist_window)

        if not is_within_window:
            session.step = "OUTSIDE_WINDOW"
            tool_log = McpToolLog(
                tool_name="verify_booking_window",
                timestamp=datetime.datetime.now().strftime("%H:%M:%S"),
                args={"timezone": settings.TIMEZONE, "allowed_window": "10:00-12:00 IST"},
                result={"is_within_window": False, "current_ist_time": ist_time_str}
            )
            msg = (
                f"MR appointment booking is available only between 10:00 AM and 12:00 PM IST "
                f"(Current time: {ist_time_str}). Please send BOOK during the booking window to begin."
            )
            return session, msg, tool_log

        session.step = "CONFIRM_MR_ELIGIBILITY"
        tool_log = McpToolLog(
            tool_name="get_mr_booking_agent_config",
            timestamp=datetime.datetime.now().strftime("%H:%M:%S"),
            args={"page_id": session.sender_id, "timezone": settings.TIMEZONE},
            result={
                "status": "active",
                "appointment_type": "MR",
                "calendar_account": settings.DEFAULT_CALENDAR_ACCOUNT
            }
        )
        msg = (
            "Welcome! This booking flow is for **MR appointments only**, not patient appointments. "
            "Please confirm that you are requesting an MR appointment.\n\n"
            "Reply with **1. MR appointment** to continue or **2. Patient appointment** if you need the patient-booking channel."
        )
        return session, msg, tool_log

    # 2. Confirm MR Eligibility
    if session.step == "CONFIRM_MR_ELIGIBILITY":
        if "PATIENT" in input_upper or input_trimmed == "2":
            session.step = "PATIENT_REJECTED"
            tool_log = McpToolLog(
                tool_name="validate_appointment_eligibility",
                timestamp=datetime.datetime.now().strftime("%H:%M:%S"),
                args={"input": user_input, "category": "Patient"},
                result={"eligible": False, "action": "redirect_patient"}
            )
            msg = "This booking assistant handles **MR appointments only**. Please use the appropriate patient-booking channel."
            return session, msg, tool_log

        if any(w in input_upper for w in ["MR", "1", "YES", "CONFIRM"]):
            session.step = "SELECT_LANGUAGE"
            tool_log = McpToolLog(
                tool_name="validate_appointment_eligibility",
                timestamp=datetime.datetime.now().strftime("%H:%M:%S"),
                args={"input": user_input, "category": "MR"},
                result={"eligible": True}
            )
            msg = (
                "Great! Please select your preferred communication language:\n\n"
                "1. English\n2. Assamese (অসমীয়া)\n3. Hindi (हिंदी)\n4. Mizo\n"
                "5. Manipuri (Meitei)\n6. Khasi\n7. Other"
            )
            return session, msg, tool_log

        return session, "Please clarify your appointment type. Reply with **MR appointment** to proceed or **Patient appointment** to cancel.", None

    # 3. Select Language
    if session.step == "SELECT_LANGUAGE":
        chosen_lang = "English"
        if input_trimmed == "2" or "ASSAMESE" in input_upper:
            chosen_lang = "Assamese"
        elif input_trimmed == "3" or "HINDI" in input_upper:
            chosen_lang = "Hindi"
        elif input_trimmed == "4" or "MIZO" in input_upper:
            chosen_lang = "Mizo"
        elif input_trimmed == "5" or "MANIPURI" in input_upper:
            chosen_lang = "Manipuri"
        elif input_trimmed == "6" or "KHASI" in input_upper:
            chosen_lang = "Khasi"
        elif input_trimmed != "1" and len(input_trimmed) > 2:
            chosen_lang = input_trimmed

        session.language = chosen_lang
        session.step = "COLLECT_NAME"
        tool_log = McpToolLog(
            tool_name="update_booking_session",
            timestamp=datetime.datetime.now().strftime("%H:%M:%S"),
            args={"session_id": session.session_id, "field": "language", "value": chosen_lang},
            result={"status": "updated"}
        )
        msg = f"Selected language: **{chosen_lang}**.\n\nPlease enter your **full name** (e.g., *Dr. Rajesh Dutta* or *NAME: Rajesh Dutta*)."
        return session, msg, tool_log

    # 4. Collect Name
    if session.step == "COLLECT_NAME":
        name_val = input_trimmed.replace("NAME:", "").strip()
        if len(name_val) < 2:
            return session, "Please enter a valid full name to continue.", None

        session.full_name = name_val
        session.step = "COLLECT_COMPANY"
        tool_log = McpToolLog(
            tool_name="update_booking_session",
            timestamp=datetime.datetime.now().strftime("%H:%M:%S"),
            args={"session_id": session.session_id, "field": "full_name", "value": name_val},
            result={"status": "updated"}
        )
        msg = f"Thank you, **{name_val}**.\n\nPlease enter your **company name** (e.g., *Sun Pharma*, *Cipla*, or *COMPANY: Sun Pharma*)."
        return session, msg, tool_log

    # 5. Collect Company
    if session.step == "COLLECT_COMPANY":
        company_val = input_trimmed.replace("COMPANY:", "").strip()
        if len(company_val) < 2:
            return session, "Please enter a valid company name.", None

        session.company_name = company_val
        session.step = "SELECT_SLOT"

        candidate_slots = calendar_service.get_available_slots()
        slots_text = "\n".join([f"{idx+1}. {s}" for idx, s in enumerate(candidate_slots)])
        tool_log = McpToolLog(
            tool_name="get_available_slots",
            timestamp=datetime.datetime.now().strftime("%H:%M:%S"),
            args={"calendar_id": settings.DEFAULT_CALENDAR_ACCOUNT, "timezone": settings.TIMEZONE},
            result={"slots": candidate_slots}
        )
        msg = (
            f"Company registered: **{company_val}**.\n\n"
            f"Querying Google Calendar (`{settings.DEFAULT_CALENDAR_ACCOUNT}`) for available slots today...\n\n"
            f"Please select an available 30-minute slot:\n\n{slots_text}\n\n"
            "Reply with slot number (1-4) or slot time."
        )
        return session, msg, tool_log

    # 6. Select Slot & Check Monthly Duplicate
    if session.step == "SELECT_SLOT":
        selected_slot = ""
        candidate_slots = settings.CANDIDATE_SLOTS

        if input_trimmed == "1" or "10:00" in input_upper:
            selected_slot = candidate_slots[0]
        elif input_trimmed == "2" or "10:30" in input_upper:
            selected_slot = candidate_slots[1]
        elif input_trimmed == "3" or "11:00" in input_upper:
            selected_slot = candidate_slots[2]
        elif input_trimmed == "4" or "11:30" in input_upper:
            selected_slot = candidate_slots[3]
        else:
            return session, "Invalid slot selection. Please choose a slot from 1 to 4 (e.g., reply **1** for 10:00 AM IST).", None

        session.selected_slot = selected_slot

        # Execute Duplicate Check
        is_duplicate = calendar_service.check_monthly_duplicate(
            full_name=session.full_name,
            sender_id=session.sender_id,
            existing_bookings=STORED_BOOKINGS
        )

        if is_duplicate:
            session.step = "DUPLICATE_REJECTED"
            tool_log = McpToolLog(
                tool_name="check_monthly_duplicate",
                timestamp=datetime.datetime.now().strftime("%H:%M:%S"),
                args={"full_name": session.full_name, "sender_id": session.sender_id},
                result={"is_duplicate_found": True}
            )
            msg = (
                f"An MR appointment already exists for **{session.full_name}** during the current month "
                f"on `{settings.DEFAULT_CALENDAR_ACCOUNT}`. A second appointment cannot be confirmed at this time per duplicate prevention rules."
            )
            return session, msg, tool_log

        session.step = "REVIEW_CONFIRMATION"
        tool_log = McpToolLog(
            tool_name="check_monthly_duplicate",
            timestamp=datetime.datetime.now().strftime("%H:%M:%S"),
            args={"full_name": session.full_name, "sender_id": session.sender_id},
            result={"is_duplicate_found": False}
        )
        msg = (
            f"Please review and confirm your booking details:\n\n"
            f"• **Type:** MR Appointment\n"
            f"• **Language:** {session.language}\n"
            f"• **Name:** {session.full_name}\n"
            f"• **Company:** {session.company_name}\n"
            f"• **Time Slot:** {selected_slot}\n"
            f"• **Calendar Account:** `{settings.DEFAULT_CALENDAR_ACCOUNT}`\n\n"
            "Reply **CONFIRM** to create the Google Calendar event or **EDIT** to change details."
        )
        return session, msg, tool_log

    # 7. Review & Confirmation
    if session.step == "REVIEW_CONFIRMATION":
        if "EDIT" in input_upper:
            session.step = "COLLECT_NAME"
            return session, "Let's edit your details. Please enter your **full name** to start over.", None

        if "CONFIRM" in input_upper or input_trimmed in ["YES", "1"]:
            event_id, calendar_link = calendar_service.create_calendar_event(
                full_name=session.full_name,
                company_name=session.company_name,
                slot_time=session.selected_slot,
                language=session.language
            )

            session.calendar_event_id = event_id
            session.calendar_invite_link = calendar_link
            session.step = "CONFIRMED"

            # Store in database
            STORED_BOOKINGS.append({
                "booking_id": event_id,
                "sender_id": session.sender_id,
                "full_name": session.full_name,
                "company_name": session.company_name,
                "month_year": datetime.datetime.now().strftime("%Y-%m"),
                "slot_time": session.selected_slot,
                "calendar_link": calendar_link
            })

            tool_log = McpToolLog(
                tool_name="create_booking",
                timestamp=datetime.datetime.now().strftime("%H:%M:%S"),
                args={
                    "calendar_id": settings.DEFAULT_CALENDAR_ACCOUNT,
                    "full_name": session.full_name,
                    "company_name": session.company_name,
                    "slot": session.selected_slot
                },
                result={"success": True, "event_id": event_id, "calendar_link": calendar_link}
            )

            msg = (
                f"🎉 **Your MR appointment is confirmed via Python Backend!**\n\n"
                f"• **Name:** {session.full_name}\n"
                f"• **Company:** {session.company_name}\n"
                f"• **Language:** {session.language}\n"
                f"• **Time:** {session.selected_slot}\n"
                f"• **Target Calendar:** `{settings.DEFAULT_CALENDAR_ACCOUNT}`\n\n"
                f"📅 **Google Calendar Invite:**\n"
                f"[Click here to add to Google Calendar]({calendar_link})\n\n"
                f"An official invitation has been sent to `{settings.DEFAULT_CALENDAR_ACCOUNT}`. Thank you!"
            )
            return session, msg, tool_log

        return session, "Please reply with **CONFIRM** to complete your booking or **EDIT** to change details.", None

    return session, "Your booking session is complete. Send **BOOK** or **RESTART** to start a new appointment booking request.", None
