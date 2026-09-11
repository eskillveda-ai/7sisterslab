import datetime
from typing import Dict, Any, Tuple, Optional
from app.config import settings
from app.models import MrBookingSessionState, McpToolLog
from app.services.google_calendar import calendar_service
from app.services.email_service import email_service
from app.services.google_sheets import google_sheets_service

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
        session.step = "CONFIRM_MR_ELIGIBILITY"
        tool_log = McpToolLog(
            tool_name="get_clinic_agent_config",
            timestamp=datetime.datetime.now().strftime("%H:%M:%S"),
            args={"page_id": session.sender_id, "timezone": settings.TIMEZONE, "mr_window_open": is_within_window},
            result={
                "status": "active",
                "clinic": "Dr. Dinesh Agarwal Clinic",
                "calendar_account": settings.DEFAULT_CALENDAR_ACCOUNT,
                "mr_window_open": is_within_window,
                "current_ist_time": ist_time_str
            }
        )

        mr_notice = (
            "\n\n> MR appointments are currently unavailable outside **10:00 AM - 12:00 PM IST**. Patient appointments remain available at any time."
            if not is_within_window else ""
        )
        msg = (
            f"Namaste! I am **Anam Cara**, your dedicated appointment booking assistant for "
            f"**Dr. Dinesh Agarwal Clinic**.\n\n"
            "Please select your appointment category:\n\n"
            "• **1. Medical Representative (MR) Consultation**"
            f"{ ' *(currently unavailable)*' if not is_within_window else '' }\n"
            "• **2. Patient Consultation / General Visit**\n\n"
            "*Reply with 1 or 2 to continue.*"
            f"{mr_notice}"
        )
        return session, msg, tool_log

    # 2. Confirm Appointment Category
    if session.step == "CONFIRM_MR_ELIGIBILITY":
        app_type = session.appointment_type or "MR"
        if "PATIENT" in input_upper or input_trimmed == "2" or "CONSULTATION" in input_upper or "DOCTOR" in input_upper or "GENERAL" in input_upper:
            app_type = "Patient"
        elif "MR" in input_upper or input_trimmed == "1" or "REPRESENTATIVE" in input_upper or "MEETING" in input_upper:
            app_type = "MR"

        if app_type == "MR":
            is_within_window, ist_time_str = check_ist_window(bypass_ist_window)
            if not is_within_window:
                session.step = "CONFIRM_MR_ELIGIBILITY"
                return session, (
                    f"MR appointment bookings are only available between **10:00 AM and 12:00 PM IST** (Current time: {ist_time_str}).\n\n"
                    "Patient consultation bookings remain available at any time. Please choose **2. Patient Consultation / General Visit** to continue."
                ), McpToolLog(
                    tool_name="verify_booking_window",
                    timestamp=datetime.datetime.now().strftime("%H:%M:%S"),
                    args={"timezone": "Asia/Kolkata", "allowed_window": "10:00-12:00 IST", "category": "MR"},
                    result={"allowed": False, "reason": "Outside 10:00-12:00 IST window"}
                )

        category = "Patient Consultation" if app_type == "Patient" else "Medical Representative (MR)"
        session.appointment_type = app_type
        session.step = "SELECT_LANGUAGE"
        tool_log = McpToolLog(
            tool_name="validate_appointment_eligibility",
            timestamp=datetime.datetime.now().strftime("%H:%M:%S"),
            args={"input": user_input, "category": category},
            result={"eligible": True, "category": category}
        )
        msg = (
            f"Noted: **{category}**.\n\n"
            "Please select your preferred language for consultation and notifications:\n\n"
            "1. English\n2. Assamese (অসমীয়া)\n3. Hindi (हिंदी)\n4. Bengali (বাংলা)\n5. Other"
        )
        return session, msg, tool_log

    # 3. Select Language
    if session.step == "SELECT_LANGUAGE":
        chosen_lang = "English"
        if input_trimmed == "2" or "2." in input_trimmed or "ASSAMESE" in input_upper:
            chosen_lang = "Assamese"
        elif input_trimmed == "3" or "3." in input_trimmed or "HINDI" in input_upper:
            chosen_lang = "Hindi"
        elif input_trimmed == "4" or "4." in input_trimmed or "BENGALI" in input_upper:
            chosen_lang = "Bengali"
        elif input_trimmed == "1" or "1." in input_trimmed or "ENGLISH" in input_upper:
            chosen_lang = "English"
        elif len(input_trimmed) > 2:
            import re
            chosen_lang = re.sub(r'^\d+[\.\s]*', '', input_trimmed).strip().capitalize()

        session.language = chosen_lang
        session.step = "COLLECT_NAME"
        tool_log = McpToolLog(
            tool_name="update_booking_session",
            timestamp=datetime.datetime.now().strftime("%H:%M:%S"),
            args={"session_id": session.session_id, "field": "language", "value": chosen_lang},
            result={"status": "updated"}
        )
        
        if session.appointment_type == "Patient":
            msg = f"Selected language: **{chosen_lang}**.\n\nPlease enter the **patient's full name** (e.g., *Ramesh Sharma*):"
        else:
            msg = f"Selected language: **{chosen_lang}**.\n\nPlease enter your **full name** (e.g., *Dr. Rajesh Dutta* or *Vikram Sharma*):"
        return session, msg, tool_log

    # 4. Collect Name
    if session.step == "COLLECT_NAME":
        import re
        name_val = re.sub(r'^(MY NAME IS|NAME IS|NAME:)\s*', '', input_trimmed, flags=re.IGNORECASE).strip()
        if len(name_val) < 2:
            return session, "Please enter a valid full name to continue.", None

        session.full_name = name_val
        tool_log = McpToolLog(
            tool_name="update_booking_session",
            timestamp=datetime.datetime.now().strftime("%H:%M:%S"),
            args={"session_id": session.session_id, "field": "full_name", "value": name_val},
            result={"status": "updated"}
        )

        if session.appointment_type == "Patient":
            session.step = "COLLECT_AGE"
            msg = f"Thank you, **{name_val}**.\n\nPlease enter the patient's **age in years** (e.g., *35*):"
        else:
            session.step = "COLLECT_COMPANY"
            msg = f"Thank you, **{name_val}**.\n\nPlease enter your **company name** (e.g., *Sun Pharma*, *Cipla*, or *COMPANY: Sun Pharma*):"
        return session, msg, tool_log

    # 4a. Collect Age (Patient Flow)
    if session.step == "COLLECT_AGE":
        import re
        digits = re.findall(r'\d+', input_trimmed)
        if not digits or int(digits[0]) <= 0 or int(digits[0]) > 120:
            return session, "Please enter a valid patient age in years (e.g., *35*).", None

        age_val = digits[0]
        session.age = age_val
        session.step = "COLLECT_GENDER"
        tool_log = McpToolLog(
            tool_name="update_booking_session",
            timestamp=datetime.datetime.now().strftime("%H:%M:%S"),
            args={"session_id": session.session_id, "field": "age", "value": age_val},
            result={"status": "updated"}
        )
        msg = (
            f"Patient age recorded: **{age_val} years**.\n\n"
            "Please select or enter the patient's **gender**:\n\n"
            "1. Male\n2. Female\n3. Transgender\n4. Other"
        )
        return session, msg, tool_log

    # 4b. Collect Gender (Patient Flow)
    if session.step == "COLLECT_GENDER":
        gender_val = "Other"
        if input_trimmed == "1" or "MALE" in input_upper:
            gender_val = "Male"
        elif input_trimmed == "2" or "FEMALE" in input_upper:
            gender_val = "Female"
        elif input_trimmed == "3" or "TRANS" in input_upper:
            gender_val = "Transgender"
        elif input_trimmed == "4" or "OTHER" in input_upper:
            gender_val = "Other"
        elif len(input_trimmed) >= 3:
            gender_val = input_trimmed.capitalize()

        session.gender = gender_val
        session.step = "COLLECT_PHONE"
        tool_log = McpToolLog(
            tool_name="update_booking_session",
            timestamp=datetime.datetime.now().strftime("%H:%M:%S"),
            args={"session_id": session.session_id, "field": "gender", "value": gender_val},
            result={"status": "updated"}
        )
        msg = f"Gender recorded: **{gender_val}**.\n\nPlease enter the patient's **contact number** (e.g., *9876543210*):"
        return session, msg, tool_log

    # 4c. Collect Contact Phone (Patient & MR Flow)
    if session.step == "COLLECT_PHONE":
        import re
        phone_digits = re.sub(r'\D', '', input_trimmed)
        if len(phone_digits) < 7:
            return session, "Please enter a valid 10-digit contact phone number (e.g., *9876543210*).", None

        session.phone = phone_digits
        session.step = "COLLECT_EMAIL"
        tool_log = McpToolLog(
            tool_name="update_booking_session",
            timestamp=datetime.datetime.now().strftime("%H:%M:%S"),
            args={"session_id": session.session_id, "field": "phone", "value": phone_digits},
            result={"status": "updated"}
        )
        if session.appointment_type == "Patient":
            msg = f"Contact number recorded: **{phone_digits}**.\n\nPlease enter the patient's **email ID** to send the Google Calendar invite (e.g., *patient@example.com*):"
        else:
            msg = f"Contact number recorded: **{phone_digits}**.\n\nPlease enter your **email address** to receive the Google Calendar invite (e.g., *rep@company.com*):"
        return session, msg, tool_log

    # 4d. Collect Email (Patient & MR Flow)
    if session.step == "COLLECT_EMAIL":
        import re
        email_match = re.search(r'[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}', input_trimmed)
        if not email_match:
            return session, "Please enter a valid email address (e.g., *name@example.com*) to receive your calendar invite.", None

        email_val = email_match.group(0)
        session.email = email_val
        if session.appointment_type == "Patient":
            session.company_name = ""
        session.step = "SELECT_SLOT"

        if session.appointment_type == "Patient":
            patient_slots = [
                "1. 1:00 PM IST",
                "2. 1:30 PM IST",
                "3. 2:00 PM IST",
                "4. 2:30 PM IST",
                "5. 3:00 PM IST",
                "6. 3:30 PM IST",
                "7. 4:00 PM IST",
                "8. 4:30 PM IST"
            ]
            slots_text = "\n".join(patient_slots)
            tool_log = McpToolLog(
                tool_name="get_available_slots",
                timestamp=datetime.datetime.now().strftime("%H:%M:%S"),
                args={"calendar_id": settings.DEFAULT_CALENDAR_ACCOUNT, "category": "Patient", "timezone": settings.TIMEZONE},
                result={"slots": patient_slots}
            )
            msg = (
                f"Email registered: **{email_val}**.\n\n"
                f"Querying available patient consultation slots today (1:00 PM – 5:00 PM IST)...\n\n"
                f"Please select an available 30-minute slot:\n\n{slots_text}\n\n"
                "Reply with slot number (1-8) or slot time."
            )
        else:
            candidate_slots = calendar_service.get_available_slots()
            slots_text = "\n".join([f"{idx+1}. {s}" for idx, s in enumerate(candidate_slots)])
            tool_log = McpToolLog(
                tool_name="get_available_slots",
                timestamp=datetime.datetime.now().strftime("%H:%M:%S"),
                args={"calendar_id": settings.DEFAULT_CALENDAR_ACCOUNT, "category": "MR", "timezone": settings.TIMEZONE},
                result={"slots": candidate_slots}
            )
            msg = (
                f"Email registered: **{email_val}**.\n\n"
                f"Querying Google Calendar for available MR slots today (10:00 AM – 12:00 PM IST)...\n\n"
                f"Please select an available 30-minute slot:\n\n{slots_text}\n\n"
                "Reply with slot number (1-4) or slot time."
            )
        return session, msg, tool_log

    # 5. Collect Company (MR Flow)
    if session.step == "COLLECT_COMPANY":
        import re
        company_val = re.sub(r'^(COMPANY IS|COMPANY:)\s*', '', input_trimmed, flags=re.IGNORECASE).strip()
        if len(company_val) < 2:
            return session, "Please enter a valid company name.", None

        session.company_name = company_val
        session.step = "COLLECT_PHONE"
        tool_log = McpToolLog(
            tool_name="update_booking_session",
            timestamp=datetime.datetime.now().strftime("%H:%M:%S"),
            args={"session_id": session.session_id, "field": "company_name", "value": company_val},
            result={"status": "updated"}
        )
        msg = (
            f"Company registered: **{company_val}**.\n\n"
            "Please enter your **contact phone number** (e.g., *9876543210*):"
        )
        return session, msg, tool_log

    # 6. Select Slot & Check Duplicate
    if session.step == "SELECT_SLOT":
        selected_slot = ""

        if session.appointment_type == "Patient":
            patient_slots = [
                "1:00 PM IST", "1:30 PM IST", "2:00 PM IST", "2:30 PM IST",
                "3:00 PM IST", "3:30 PM IST", "4:00 PM IST", "4:30 PM IST"
            ]
            if input_trimmed == "1" or "1:00" in input_upper:
                selected_slot = patient_slots[0]
            elif input_trimmed == "2" or "1:30" in input_upper:
                selected_slot = patient_slots[1]
            elif input_trimmed == "3" or "2:00" in input_upper:
                selected_slot = patient_slots[2]
            elif input_trimmed == "4" or "2:30" in input_upper:
                selected_slot = patient_slots[3]
            elif input_trimmed == "5" or "3:00" in input_upper:
                selected_slot = patient_slots[4]
            elif input_trimmed == "6" or "3:30" in input_upper:
                selected_slot = patient_slots[5]
            elif input_trimmed == "7" or "4:00" in input_upper:
                selected_slot = patient_slots[6]
            elif input_trimmed == "8" or "4:30" in input_upper:
                selected_slot = patient_slots[7]
            else:
                return session, "Invalid patient slot selection. Please choose a slot from 1 to 8 (between 1:00 PM and 5:00 PM IST).", None

            session.selected_slot = selected_slot

            # Check patient duplicate (by email, phone, or name)
            is_duplicate = any(
                b.get("appointment_type") == "Patient" and (
                    (b.get("email") and b.get("email").strip().lower() == (session.email or "").strip().lower()) or
                    (b.get("phone") and b.get("phone").strip() == (session.phone or "").strip())
                ) for b in STORED_BOOKINGS
            )

            if is_duplicate:
                session.step = "DUPLICATE_REJECTED"
                tool_log = McpToolLog(
                    tool_name="check_patient_duplicate",
                    timestamp=datetime.datetime.now().strftime("%H:%M:%S"),
                    args={"email": session.email, "phone": session.phone},
                    result={"is_duplicate_found": True}
                )
                msg = f"Notice: An appointment already exists for patient **{session.full_name}** with email `{session.email}` or phone `{session.phone}`. A duplicate patient booking cannot be created."
                return session, msg, tool_log

            session.step = "REVIEW_CONFIRMATION"
            tool_log = McpToolLog(
                tool_name="check_patient_duplicate",
                timestamp=datetime.datetime.now().strftime("%H:%M:%S"),
                args={"email": session.email, "phone": session.phone},
                result={"is_duplicate_found": False}
            )
            msg = (
                f"Please review and confirm your patient appointment details:\n\n"
                f"• **Doctor / Clinic:** Dr. Dinesh Agarwal Clinic\n"
                f"• **Category:** Patient Consultation\n"
                f"• **Language:** {session.language}\n"
                f"• **Patient Name:** {session.full_name}\n"
                f"• **Age:** {session.age} years\n"
                f"• **Gender:** {session.gender}\n"
                f"• **Contact Number:** {session.phone}\n"
                f"• **Email ID:** {session.email}\n"
                f"• **Time Slot:** {selected_slot}\n"
                f"• **Target Calendar:** Google Calendar (Dr. Dinesh Agarwal Clinic)\n\n"
                "Reply **CONFIRM** to create the Google Calendar event or **EDIT** to change details."
            )
            return session, msg, tool_log

        else:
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
                    f"Notice: An appointment already exists for **{session.full_name}** during the current month "
                    f"on Dr. Dinesh Agarwal Clinic Google Calendar. A duplicate booking cannot be confirmed at this time per policy."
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
                f"• **Doctor / Clinic:** Dr. Dinesh Agarwal Clinic\n"
                f"• **Category:** Medical Representative (MR)\n"
                f"• **Language:** {session.language}\n"
                f"• **Attendee Name:** {session.full_name}\n"
                f"• **Company / Affiliation:** {session.company_name}\n"
                f"• **Contact Number:** {session.phone}\n"
                f"• **Email ID:** {session.email}\n"
                f"• **Time Slot:** {selected_slot}\n"
                f"• **Target Calendar:** Google Calendar (Dr. Dinesh Agarwal Clinic)\n\n"
                "Reply **CONFIRM** to create the Google Calendar event or **EDIT** to change details."
            )
            return session, msg, tool_log

    # 7. Review & Confirmation
    if session.step == "REVIEW_CONFIRMATION":
        if "EDIT" in input_upper:
            session.step = "COLLECT_NAME"
            return session, "Let's edit your details. Please enter the **full name** to start over.", None

        if "CONFIRM" in input_upper or input_trimmed in ["YES", "1", "OK"]:
            event_id, calendar_link = calendar_service.create_calendar_event(
                full_name=session.full_name,
                company_name=session.company_name,
                slot_time=session.selected_slot,
                language=session.language,
                patient_email=session.email,
                patient_phone=session.phone,
                age=session.age,
                gender=session.gender,
                appointment_type=session.appointment_type
            )

            session.calendar_event_id = event_id
            session.calendar_invite_link = calendar_link
            session.step = "CONFIRMED"

            # Send confirmation email notification to Dr. Dinesh Agarwal Clinic
            clinic_email_result = email_service.send_clinic_notification_email(
                full_name=session.full_name,
                slot_time=session.selected_slot,
                appointment_type=session.appointment_type,
                company_name=session.company_name,
                age=session.age,
                gender=session.gender,
                phone=session.phone,
                email=session.email,
                doctor_name=session.doctor_name,
                calendar_link=calendar_link,
                event_id=event_id
            )

            # Save to Google Sheets via Google Drive / Workspace MCP Tool
            sheets_result = google_sheets_service.save_booking_to_sheets(
                booking_id=event_id,
                full_name=session.full_name,
                slot_time=session.selected_slot,
                appointment_type=session.appointment_type,
                company_name=session.company_name or "",
                age=session.age or "",
                gender=session.gender or "",
                phone=session.phone or "",
                email=session.email or "",
                doctor_name=session.doctor_name or "Dr. Dinesh Agarwal",
                calendar_link=calendar_link,
                status="CONFIRMED"
            )

            # Store in database
            STORED_BOOKINGS.append({
                "booking_id": event_id,
                "sender_id": session.sender_id,
                "full_name": session.full_name,
                "company_name": session.company_name,
                "age": session.age,
                "gender": session.gender,
                "phone": session.phone,
                "email": session.email,
                "doctor_name": session.doctor_name,
                "appointment_type": session.appointment_type,
                "month_year": datetime.datetime.now().strftime("%Y-%m"),
                "slot_time": session.selected_slot,
                "calendar_link": calendar_link,
                "clinic_email_recipient": settings.DEFAULT_CALENDAR_ACCOUNT,
                "clinic_email_status": clinic_email_result.get("status"),
                "google_sheets_row": sheets_result.get("row_number")
            })

            tool_log = McpToolLog(
                tool_name="save_booking_to_google_sheets",
                timestamp=datetime.datetime.now().strftime("%H:%M:%S"),
                args={
                    "booking_id": event_id,
                    "full_name": session.full_name,
                    "appointment_type": session.appointment_type,
                    "slot_time": session.selected_slot,
                    "phone": session.phone,
                    "email": session.email,
                    "target_sheet": google_sheets_service.spreadsheet_name
                },
                result={
                    "success": True,
                    "row_number": sheets_result.get("row_number"),
                    "spreadsheet_name": sheets_result.get("spreadsheet_name"),
                    "spreadsheet_url": sheets_result.get("spreadsheet_url"),
                    "google_drive_account": sheets_result.get("google_account")
                }
            )

            msg = (
                "Your appointment is confirmed! 🎉\n\n"
                f"📅 **Google Calendar:** [Add to Google Calendar]({calendar_link})\n"
                f"📊 **Google Workspace:** Booking details saved to clinic Google Sheet (Row #{sheets_result.get('row_number', 2)})\n\n"
                "An email confirmation has also been sent to the clinic."
            )
            return session, msg, tool_log

        return session, "Please reply with **CONFIRM** to complete your booking or **EDIT** to change details.", None

    return session, "Your booking session is complete. Send **BOOK** or **RESTART** to start a new appointment booking request.", None
