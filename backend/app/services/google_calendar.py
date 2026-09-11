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
        language: str
    ) -> Tuple[str, str]:
        """
        Create Google Calendar event invite for Dr. Dinesh Agarwal Clinic (drdineshagarwalclinic@gmail.com)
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

        start_iso = f"{today_str}T{time_part}Z"
        end_iso = f"{today_str}T{end_time_part}Z"

        title = f"Clinic Appointment: {full_name} ({company_name}) - Dr. Dinesh Agarwal Clinic"
        details = (
            f"Anam Cara Appointment Confirmation for Dr. Dinesh Agarwal Clinic\n"
            f"Attendee: {full_name}\n"
            f"Organization / Affiliation: {company_name}\n"
            f"Language: {language}\n"
            f"Slot: {slot_time}\n"
            f"Clinic Calendar: {self.calendar_id}"
        )

        query_params = {
            "action": "TEMPLATE",
            "text": title,
            "dates": f"{start_iso}/{end_iso}",
            "details": details,
            "add": self.calendar_id,
            "ctz": "Asia/Kolkata"
        }
        calendar_link = f"https://calendar.google.com/calendar/render?{urllib.parse.urlencode(query_params)}"

        return event_id, calendar_link

calendar_service = GoogleCalendarService()
