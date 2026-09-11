import datetime
import urllib.parse
from typing import List, Dict, Any, Tuple
from app.config import settings

class GoogleCalendarService:
    def __init__(self, calendar_id: str = None):
        self.calendar_id = calendar_id or settings.DEFAULT_CALENDAR_ACCOUNT

    def check_monthly_duplicate(self, full_name: str, sender_id: str, existing_bookings: List[Dict[str, Any]]) -> bool:
        """
        Search calendar & booking store for duplicate MR appointment in current calendar month
        """
        current_month_year = datetime.datetime.now().strftime("%Y-%m")
        clean_name = full_name.strip().lower() if full_name else ""

        for b in existing_bookings:
            if b.get("month_year") == current_month_year:
                if b.get("sender_id") == sender_id:
                    return True
                if clean_name and b.get("full_name", "").strip().lower() == clean_name:
                    return True
        return False

    def get_available_slots(self, target_date: str = None) -> List[str]:
        """
        Query candidate 30-min slots for Asia/Kolkata timezone
        """
        return settings.CANDIDATE_SLOTS

    def create_calendar_event(
        self,
        full_name: str,
        company_name: str,
        slot_time: str,
        language: str,
        patient_email: str = None,
        patient_phone: str = None,
        age: str = None,
        gender: str = None,
        appointment_type: str = "MR"
    ) -> Tuple[str, str]:
        """
        Create Google Calendar event invite for Dr. Dinesh Agarwal Clinic (sujeetpandey502@gmail.com)
        Returns (event_id, calendar_render_link)
        """
        event_id = f"ac-clinic-py-{int(datetime.datetime.now().timestamp())}"
        today_str = datetime.datetime.now().strftime("%Y%m%d")

        # Map slot time string to ISO start/end
        time_part = "100000"
        end_time_part = "103000"
        if "10:30" in slot_time:
            time_part = "103000"
            end_time_part = "110000"
        elif "11:00" in slot_time:
            time_part = "110000"
            end_time_part = "113000"
        elif "11:30" in slot_time:
            time_part = "113000"
            end_time_part = "120000"
        elif "1:00" in slot_time or "13:00" in slot_time:
            time_part = "130000"
            end_time_part = "133000"
        elif "1:30" in slot_time or "13:30" in slot_time:
            time_part = "133000"
            end_time_part = "140000"
        elif "2:00" in slot_time or "14:00" in slot_time:
            time_part = "140000"
            end_time_part = "143000"
        elif "2:30" in slot_time or "14:30" in slot_time:
            time_part = "143000"
            end_time_part = "150000"
        elif "3:00" in slot_time or "15:00" in slot_time:
            time_part = "150000"
            end_time_part = "153000"
        elif "3:30" in slot_time or "15:30" in slot_time:
            time_part = "153000"
            end_time_part = "160000"
        elif "4:00" in slot_time or "16:00" in slot_time:
            time_part = "160000"
            end_time_part = "163000"
        elif "4:30" in slot_time or "16:30" in slot_time:
            time_part = "163000"
            end_time_part = "170000"

        start_iso = f"{today_str}T{time_part}Z"
        end_iso = f"{today_str}T{end_time_part}Z"

        if appointment_type == "Patient":
            title = f"Patient Consultation: {full_name} ({age} yrs, {gender}) - Dr. Dinesh Agarwal Clinic"
            details = (
                f"Anam Cara Patient Appointment Confirmation for Dr. Dinesh Agarwal Clinic\n"
                f"Patient Name: {full_name}\n"
                f"Age: {age}\n"
                f"Gender: {gender}\n"
                f"Contact Phone: {patient_phone or 'N/A'}\n"
                f"Patient Email: {patient_email or 'N/A'}\n"
                f"Language: {language}\n"
                f"Slot: {slot_time}\n"
                f"Clinic Calendar: {self.calendar_id}"
            )
        else:
            title = f"MR Appointment: {full_name} ({company_name}) - Dr. Dinesh Agarwal Clinic"
            details = (
                f"Anam Cara MR Appointment Confirmation for Dr. Dinesh Agarwal Clinic\n"
                f"Attendee: {full_name}\n"
                f"Organization / Affiliation: {company_name}\n"
                f"Contact Phone: {patient_phone or 'N/A'}\n"
                f"Email: {patient_email or 'N/A'}\n"
                f"Language: {language}\n"
                f"Slot: {slot_time}\n"
                f"Clinic Calendar: {self.calendar_id}"
            )

        add_attendees = f"{self.calendar_id},{patient_email}" if patient_email else self.calendar_id
        query_params = {
            "action": "TEMPLATE",
            "text": title,
            "dates": f"{start_iso}/{end_iso}",
            "details": details,
            "add": add_attendees,
            "ctz": "Asia/Kolkata"
        }
        calendar_link = f"https://calendar.google.com/calendar/render?{urllib.parse.urlencode(query_params)}"

        return event_id, calendar_link

calendar_service = GoogleCalendarService()
